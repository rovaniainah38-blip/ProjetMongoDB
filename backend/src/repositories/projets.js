const { col, executerEnTransaction } = require("../config/db");
const { ErreurHttp } = require("../utils/erreurs");
const { versProjetApi, identifiantsProjet } = require("../utils/presentation");
const { carteUtilisateurs } = require("./utilisateurs");
const regles = require("./regles");

const projetApi = async (projet, utilisateurId) => {
  const carte = await carteUtilisateurs(identifiantsProjet([projet]));
  return versProjetApi(projet, carte, utilisateurId);
};

const creer = async (utilisateurId, { titre, description, statut }) => {
  const document = {
    titre,
    description,
    statut: statut || "Actif",
    membres: [{ utilisateur: utilisateurId, role: regles.ROLE_PROPRIETAIRE }],
    creeLe: new Date(),
  };
  const resultat = await col("projets").insertOne(document);
  return projetApi({ ...document, _id: resultat.insertedId }, utilisateurId);
};

const lister = async (utilisateurId) => {
  const projets = await col("projets")
    .find({ "membres.utilisateur": utilisateurId })
    .sort({ creeLe: -1 })
    .toArray();
  const carte = await carteUtilisateurs(identifiantsProjet(projets));
  return projets.map((p) => versProjetApi(p, carte, utilisateurId));
};

const lireUn = async (projetId, utilisateurId) => {
  const projet = await col("projets").findOne(
    regles.filtreProjetAvecRole(projetId, utilisateurId, regles.TOUS_LES_ROLES)
  );
  if (!projet) {
    await regles.exigerMembre(projetId, utilisateurId);
    throw new ErreurHttp(404, "Projet introuvable");
  }
  return projetApi(projet, utilisateurId);
};

const modifier = async (projetId, utilisateurId, champs) => {
  const resultat = await col("projets").updateOne(
    regles.filtreProjetAvecRole(projetId, utilisateurId, regles.GESTIONNAIRES),
    { $set: champs }
  );
  if (resultat.matchedCount === 0) {
    await regles.exigerMembre(projetId, utilisateurId);
    throw new ErreurHttp(403, "Seuls le propriétaire et les administrateurs peuvent modifier le projet");
  }
  return lireUn(projetId, utilisateurId);
};

const supprimer = async (projetId, utilisateurId) => {
  const supprime = await executerEnTransaction(async (options) => {
    const resultat = await col("projets").deleteOne(
      regles.filtreProjetAvecRole(projetId, utilisateurId, [regles.ROLE_PROPRIETAIRE]),
      options
    );
    if (resultat.deletedCount === 0) return false;
    const tickets = await col("tickets").find({ projet: projetId }, { ...options, projection: { _id: 1 } }).toArray();
    await col("commentaires").deleteMany({ ticket: { $in: tickets.map((t) => t._id) } }, options);
    await col("tickets").deleteMany({ projet: projetId }, options);
    return true;
  });
  if (!supprime) {
    await regles.exigerMembre(projetId, utilisateurId);
    throw new ErreurHttp(403, "Seul le propriétaire peut supprimer le projet");
  }
};

const desassigner = (projetId, cibleId) =>
  col("tickets").updateMany({ projet: projetId, assignes: cibleId }, { $pull: { assignes: cibleId } });

const ajouterAdministrateur = async (projetId, proprietaireId, cibleId) => {
  const filtre = regles.filtreProjetAvecRole(projetId, proprietaireId, [regles.ROLE_PROPRIETAIRE]);

  const promotion = await col("projets").updateOne(
    filtre,
    { $set: { "membres.$[m].role": regles.ROLE_ADMINISTRATEUR } },
    { arrayFilters: [{ "m.utilisateur": cibleId, "m.role": regles.ROLE_MEMBRE }] }
  );
  if (promotion.modifiedCount === 1) return;

  const ajout = await col("projets").updateOne(
    { ...filtre, "membres.utilisateur": { $ne: cibleId } },
    { $push: { membres: { utilisateur: cibleId, role: regles.ROLE_ADMINISTRATEUR } } }
  );
  if (ajout.modifiedCount === 1) return;

  await regles.refuserOuConflit(projetId, proprietaireId, [regles.ROLE_PROPRIETAIRE], "Cet utilisateur est déjà propriétaire ou administrateur");
};

const retirerAdministrateur = async (projetId, proprietaireId, cibleId) => {
  const resultat = await col("projets").updateOne(
    regles.filtreProjetAvecRole(projetId, proprietaireId, [regles.ROLE_PROPRIETAIRE]),
    { $pull: { membres: { utilisateur: cibleId, role: regles.ROLE_ADMINISTRATEUR } } }
  );
  if (resultat.matchedCount === 0) {
    await regles.exigerMembre(projetId, proprietaireId);
    throw new ErreurHttp(403, "Seul le propriétaire peut retirer un administrateur");
  }
  if (resultat.modifiedCount === 0) throw new ErreurHttp(404, "Cet administrateur n'existe pas dans le projet");
  await desassigner(projetId, cibleId);
};

const ajouterMembre = async (projetId, acteurId, cibleId) => {
  const resultat = await col("projets").updateOne(
    { ...regles.filtreProjetAvecRole(projetId, acteurId, regles.GESTIONNAIRES), "membres.utilisateur": { $ne: cibleId } },
    { $push: { membres: { utilisateur: cibleId, role: regles.ROLE_MEMBRE } } }
  );
  if (resultat.modifiedCount === 1) return;
  await regles.refuserOuConflit(projetId, acteurId, regles.GESTIONNAIRES, "Cet utilisateur fait déjà partie du projet");
};

const retirerMembre = async (projetId, acteurId, cibleId) => {
  const resultat = await col("projets").updateOne(
    regles.filtreProjetAvecRole(projetId, acteurId, regles.GESTIONNAIRES),
    { $pull: { membres: { utilisateur: cibleId, role: regles.ROLE_MEMBRE } } }
  );
  if (resultat.matchedCount === 0) {
    await regles.exigerMembre(projetId, acteurId);
    throw new ErreurHttp(403, "Seuls le propriétaire et les administrateurs peuvent retirer un membre");
  }
  if (resultat.modifiedCount === 0) throw new ErreurHttp(404, "Ce membre n'existe pas dans le projet");
  await desassigner(projetId, cibleId);
};

module.exports = {
  creer,
  lister,
  lireUn,
  modifier,
  supprimer,
  ajouterAdministrateur,
  retirerAdministrateur,
  ajouterMembre,
  retirerMembre,
};

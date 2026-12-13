const projets = require("../repositories/projets");
const tableauDeBord = require("../repositories/tableauDeBord");
const utilisateurs = require("../repositories/utilisateurs");
const { ErreurHttp } = require("../utils/erreurs");
const { texteObligatoire, versObjectId, estChaine } = require("../utils/securite");

const projetId = (req) => versObjectId(req.params.id, "Projet");

const cibleParEmail = async (email) => {
  const utilisateur = await utilisateurs.trouverParEmail(texteObligatoire(email, "email").toLowerCase());
  if (!utilisateur) throw new ErreurHttp(404, "Utilisateur introuvable");
  return utilisateur._id;
};

exports.creer = async (req, res) => {
  const { titre, description, statut } = req.body;
  const projet = await projets.creer(req.user._id, {
    titre: texteObligatoire(titre, "titre"),
    description: texteObligatoire(description, "description"),
    statut: estChaine(statut) ? statut : undefined,
  });
  res.status(201).json(projet);
};

exports.lister = async (req, res) => res.json(await projets.lister(req.user._id));

exports.lireUn = async (req, res) => res.json(await projets.lireUn(projetId(req), req.user._id));

exports.modifier = async (req, res) => {
  const { titre, description, statut } = req.body;
  const champs = {};
  if (titre !== undefined) champs.titre = texteObligatoire(titre, "titre");
  if (description !== undefined) champs.description = texteObligatoire(description, "description");
  if (statut !== undefined) champs.statut = statut;
  if (Object.keys(champs).length === 0) throw new ErreurHttp(400, "Aucune modification fournie");
  res.json(await projets.modifier(projetId(req), req.user._id, champs));
};

exports.supprimer = async (req, res) => {
  await projets.supprimer(projetId(req), req.user._id);
  res.json({ message: "Projet supprimé" });
};

exports.ajouterAdministrateur = async (req, res) => {
  await projets.ajouterAdministrateur(projetId(req), req.user._id, await cibleParEmail(req.body.email));
  res.json({ message: "Administrateur ajouté" });
};

exports.retirerAdministrateur = async (req, res) => {
  await projets.retirerAdministrateur(projetId(req), req.user._id, versObjectId(req.params.userId, "Utilisateur"));
  res.json({ message: "Administrateur retiré" });
};

exports.ajouterMembre = async (req, res) => {
  await projets.ajouterMembre(projetId(req), req.user._id, await cibleParEmail(req.body.email));
  res.json({ message: "Membre ajouté" });
};

exports.retirerMembre = async (req, res) => {
  await projets.retirerMembre(projetId(req), req.user._id, versObjectId(req.params.userId, "Utilisateur"));
  res.json({ message: "Membre retiré" });
};

exports.tableauDeBordProjet = async (req, res) =>
  res.json(await tableauDeBord.dUnProjet(projetId(req), req.user._id));

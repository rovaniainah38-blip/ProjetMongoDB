const { col } = require("../config/db");
const { ErreurHttp } = require("../utils/erreurs");

const ROLE_PROPRIETAIRE = "proprietaire";
const ROLE_ADMINISTRATEUR = "administrateur";
const ROLE_MEMBRE = "membre";
const TOUS_LES_ROLES = [ROLE_PROPRIETAIRE, ROLE_ADMINISTRATEUR, ROLE_MEMBRE];
const GESTIONNAIRES = [ROLE_PROPRIETAIRE, ROLE_ADMINISTRATEUR];

const filtreProjetAvecRole = (projetId, utilisateurId, roles) => ({
  _id: projetId,
  membres: { $elemMatch: { utilisateur: utilisateurId, role: { $in: roles } } },
});

const filtreProjetAvecMembres = (projetId, identifiants) => ({
  _id: projetId,
  "membres.utilisateur": { $all: identifiants },
});

const filtreProjetActifAvecMembres = (projetId, identifiants) => ({
  ...filtreProjetAvecMembres(projetId, identifiants),
  statut: "Actif",
});

const estMembre = async (projetId, utilisateurId) =>
  (await col("projets").countDocuments(filtreProjetAvecRole(projetId, utilisateurId, TOUS_LES_ROLES), { limit: 1 })) === 1;

const exigerMembre = async (projetId, utilisateurId) => {
  if (await estMembre(projetId, utilisateurId)) return;
  const existe = await col("projets").countDocuments({ _id: projetId }, { limit: 1 });
  if (!existe) throw new ErreurHttp(404, "Projet introuvable");
  throw new ErreurHttp(403, "Vous n'êtes pas membre de ce projet");
};

const refuserOuConflit = async (projetId, utilisateurId, roles, messageConflit) => {
  const existe = await col("projets").countDocuments({ _id: projetId }, { limit: 1 });
  if (!existe) throw new ErreurHttp(404, "Projet introuvable");
  const autorise = await col("projets").countDocuments(filtreProjetAvecRole(projetId, utilisateurId, roles), { limit: 1 });
  if (autorise) throw new ErreurHttp(409, messageConflit);
  throw new ErreurHttp(403, "Action non autorisée pour votre rôle");
};

module.exports = {
  ROLE_PROPRIETAIRE,
  ROLE_ADMINISTRATEUR,
  ROLE_MEMBRE,
  TOUS_LES_ROLES,
  GESTIONNAIRES,
  filtreProjetAvecRole,
  filtreProjetAvecMembres,
  filtreProjetActifAvecMembres,
  estMembre,
  exigerMembre,
  refuserOuConflit,
};

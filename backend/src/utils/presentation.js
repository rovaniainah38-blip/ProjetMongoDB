const ROLES_API = { proprietaire: "owner", administrateur: "admin", membre: "team" };

const versUtilisateurApi = (id, carte) => {
  const u = carte.get(String(id));
  if (!u) return { _id: id, nom: "Inconnu", prenom: "", email: "" };
  return { _id: u._id, nom: u.nom, prenom: u.prenom, email: u.email };
};

const versProjetApi = (projet, carte, uid) => {
  const parRole = (role) => projet.membres.filter((m) => m.role === role).map((m) => versUtilisateurApi(m.utilisateur, carte));
  const moi = uid ? projet.membres.find((m) => String(m.utilisateur) === String(uid)) : null;
  return {
    _id: projet._id,
    titre: projet.titre,
    description: projet.description,
    statut: projet.statut,
    owner: parRole("proprietaire")[0],
    admins: parRole("administrateur"),
    teams: parRole("membre"),
    myRole: moi ? ROLES_API[moi.role] : null,
    createdAt: projet.creeLe,
  };
};

const versTicketApi = (ticket, carte) => ({
  _id: ticket._id,
  titre: ticket.titre,
  description: ticket.description,
  statut: ticket.statut,
  dateEstimation: ticket.dateEstimation,
  project: ticket.projet,
  creator: versUtilisateurApi(ticket.creePar, carte),
  assignees: ticket.assignes.map((id) => versUtilisateurApi(id, carte)),
  createdAt: ticket.creeLe,
});

const versCommentaireApi = (commentaire, carte) => ({
  _id: commentaire._id,
  contenu: commentaire.contenu,
  ticket: commentaire.ticket,
  author: versUtilisateurApi(commentaire.auteur, carte),
  createdAt: commentaire.creeLe,
  updatedAt: commentaire.modifieLe || commentaire.creeLe,
});

const identifiantsProjet = (projets) => projets.flatMap((p) => p.membres.map((m) => m.utilisateur));
const identifiantsTicket = (tickets) => tickets.flatMap((t) => [t.creePar, ...t.assignes]);

module.exports = {
  versUtilisateurApi,
  versProjetApi,
  versTicketApi,
  versCommentaireApi,
  identifiantsProjet,
  identifiantsTicket,
};

const { col } = require("../config/db");
const { ErreurHttp } = require("../utils/erreurs");
const { versCommentaireApi } = require("../utils/presentation");
const { carteUtilisateurs } = require("./utilisateurs");
const regles = require("./regles");

const exigerAccesTicket = async (ticketId, utilisateurId) => {
  const ticket = await col("tickets").findOne({ _id: ticketId }, { projection: { projet: 1 } });
  if (!ticket) throw new ErreurHttp(404, "Ticket introuvable");
  await regles.exigerMembre(ticket.projet, utilisateurId);
  return ticket;
};

const exigerAccesCommentaire = async (commentaireId, utilisateurId) => {
  const commentaire = await col("commentaires").findOne({ _id: commentaireId });
  if (!commentaire) throw new ErreurHttp(404, "Commentaire introuvable");
  await exigerAccesTicket(commentaire.ticket, utilisateurId);
  return commentaire;
};

const commentaireApi = async (commentaire) => {
  const carte = await carteUtilisateurs([commentaire.auteur]);
  return versCommentaireApi(commentaire, carte);
};

const creer = async (utilisateurId, ticketId, contenu) => {
  await exigerAccesTicket(ticketId, utilisateurId);
  const document = { ticket: ticketId, auteur: utilisateurId, contenu, creeLe: new Date() };
  const resultat = await col("commentaires").insertOne(document);
  return commentaireApi({ ...document, _id: resultat.insertedId });
};

const lister = async (utilisateurId, ticketId) => {
  await exigerAccesTicket(ticketId, utilisateurId);
  const commentaires = await col("commentaires").find({ ticket: ticketId }).sort({ creeLe: 1 }).toArray();
  const carte = await carteUtilisateurs(commentaires.map((c) => c.auteur));
  return commentaires.map((c) => versCommentaireApi(c, carte));
};

const modifier = async (utilisateurId, commentaireId, contenu) => {
  await exigerAccesCommentaire(commentaireId, utilisateurId);
  const resultat = await col("commentaires").updateOne(
    { _id: commentaireId, auteur: utilisateurId },
    { $set: { contenu, modifieLe: new Date() } }
  );
  if (resultat.matchedCount === 0) throw new ErreurHttp(403, "Seul l'auteur peut modifier son commentaire");
  return commentaireApi(await col("commentaires").findOne({ _id: commentaireId }));
};

const supprimer = async (utilisateurId, commentaireId) => {
  await exigerAccesCommentaire(commentaireId, utilisateurId);
  const resultat = await col("commentaires").deleteOne({ _id: commentaireId, auteur: utilisateurId });
  if (resultat.deletedCount === 0) throw new ErreurHttp(403, "Seul l'auteur peut supprimer son commentaire");
};

module.exports = { creer, lister, modifier, supprimer };

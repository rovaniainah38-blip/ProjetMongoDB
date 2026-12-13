const { col, executerEnTransaction } = require("../config/db");
const { ErreurHttp } = require("../utils/erreurs");
const { versObjectId, versDate, debutDuJour } = require("../utils/securite");
const { versTicketApi, versCommentaireApi, identifiantsTicket } = require("../utils/presentation");
const { carteUtilisateurs } = require("./utilisateurs");
const regles = require("./regles");

const STATUTS = ["À faire", "En cours", "En validation", "Terminé"];

const identifiantsUniques = (liste) => {
  if (!Array.isArray(liste)) throw new ErreurHttp(400, "assignees doit être un tableau d'identifiants");
  const ids = liste.map((id) => versObjectId(id, "Personne assignée"));
  return [...new Map(ids.map((id) => [String(id), id])).values()];
};

const exigerStatut = (statut) => {
  if (!STATUTS.includes(statut)) throw new ErreurHttp(400, `Le statut doit être : ${STATUTS.join(", ")}`);
};

const ticketsApi = async (tickets) => {
  const carte = await carteUtilisateurs(identifiantsTicket(tickets));
  return tickets.map((t) => versTicketApi(t, carte));
};

const trouverTicket = async (ticketId) => {
  const ticket = await col("tickets").findOne({ _id: ticketId });
  if (!ticket) throw new ErreurHttp(404, "Ticket introuvable");
  return ticket;
};

const expliquerRefusAssignation = async (projetId, utilisateurId, assignes) => {
  await regles.exigerMembre(projetId, utilisateurId);
  const tous = await col("projets").countDocuments(regles.filtreProjetAvecMembres(projetId, [utilisateurId, ...assignes]), { limit: 1 });
  if (!tous) throw new ErreurHttp(400, "Une personne assignée doit être membre du projet");
};

const creer = async (utilisateurId, donnees) => {
  const projetId = versObjectId(donnees.project, "Projet");
  const assignes = identifiantsUniques(donnees.assignees ?? []);
  const dateEstimation = versDate(donnees.dateEstimation, "Date d'estimation");
  const statut = donnees.statut ?? "À faire";
  exigerStatut(statut);

  const maintenant = new Date();
  if (dateEstimation < debutDuJour(maintenant))
    throw new ErreurHttp(400, "La date d'estimation ne peut pas être antérieure à la date de création");

  const autorise = await col("projets").findOne(
    regles.filtreProjetActifAvecMembres(projetId, [utilisateurId, ...assignes]),
    { projection: { _id: 1 } }
  );
  if (!autorise) {
    await expliquerRefusAssignation(projetId, utilisateurId, assignes);
    throw new ErreurHttp(403, "Ce projet n'est pas Actif : impossible d'y ajouter un ticket");
  }

  const document = {
    projet: projetId,
    titre: donnees.titre,
    description: donnees.description,
    statut,
    dateEstimation,
    creePar: utilisateurId,
    assignes,
    creeLe: maintenant,
  };
  const resultat = await col("tickets").insertOne(document);
  return (await ticketsApi([{ ...document, _id: resultat.insertedId }]))[0];
};

const lister = async (utilisateurId, projetId, statut) => {
  await regles.exigerMembre(projetId, utilisateurId);
  const filtre = { projet: projetId };
  if (statut !== undefined) {
    exigerStatut(statut);
    filtre.statut = statut;
  }
  const tickets = await col("tickets").find(filtre).sort({ creeLe: -1 }).toArray();
  return ticketsApi(tickets);
};

const lireUn = async (utilisateurId, ticketId) => {
  const ticket = await trouverTicket(ticketId);
  await regles.exigerMembre(ticket.projet, utilisateurId);
  const commentaires = await col("commentaires").find({ ticket: ticketId }).sort({ creeLe: 1 }).toArray();
  const carte = await carteUtilisateurs([...identifiantsTicket([ticket]), ...commentaires.map((c) => c.auteur)]);
  return {
    ...versTicketApi(ticket, carte),
    comments: commentaires.map((c) => versCommentaireApi(c, carte)),
  };
};

const modifier = async (utilisateurId, ticketId, donnees) => {
  const ticket = await trouverTicket(ticketId);
  const champs = {};
  const filtre = { _id: ticketId, projet: ticket.projet };

  if (donnees.titre !== undefined) champs.titre = donnees.titre;
  if (donnees.description !== undefined) champs.description = donnees.description;
  if (donnees.statut !== undefined) {
    exigerStatut(donnees.statut);
    champs.statut = donnees.statut;
  }
  if (donnees.dateEstimation !== undefined) {
    const date = versDate(donnees.dateEstimation, "Date d'estimation");
    champs.dateEstimation = date;
    filtre.$expr = { $gte: [date, { $dateTrunc: { date: "$creeLe", unit: "day" } }] };
  }

  const nouveauxAssignes = donnees.assignees !== undefined ? identifiantsUniques(donnees.assignees) : [];
  if (donnees.assignees !== undefined) champs.assignes = nouveauxAssignes;

  const autorise = await col("projets").countDocuments(
    regles.filtreProjetAvecMembres(ticket.projet, [utilisateurId, ...nouveauxAssignes]),
    { limit: 1 }
  );
  if (!autorise) {
    await expliquerRefusAssignation(ticket.projet, utilisateurId, nouveauxAssignes);
    throw new ErreurHttp(403, "Action non autorisée");
  }

  if (Object.keys(champs).length === 0) throw new ErreurHttp(400, "Aucune modification fournie");

  const resultat = await col("tickets").updateOne(filtre, { $set: champs });
  if (resultat.matchedCount === 0)
    throw new ErreurHttp(400, "La date d'estimation ne peut pas être antérieure à la date de création");

  const modifie = await col("tickets").findOne({ _id: ticketId });
  return (await ticketsApi([modifie]))[0];
};

const supprimer = async (utilisateurId, ticketId) => {
  const ticket = await trouverTicket(ticketId);
  await regles.exigerMembre(ticket.projet, utilisateurId);

  const supprime = await executerEnTransaction(async (options) => {
    const resultat = await col("tickets").deleteOne({ _id: ticketId, creePar: utilisateurId }, options);
    if (resultat.deletedCount === 0) return false;
    await col("commentaires").deleteMany({ ticket: ticketId }, options);
    return true;
  });
  if (!supprime) throw new ErreurHttp(403, "Seul le créateur du ticket peut le supprimer");
};

const mesTickets = async (utilisateurId) => {
  const tickets = await col("tickets")
    .aggregate([
      { $match: { assignes: utilisateurId, statut: { $ne: "Terminé" } } },
      { $sort: { dateEstimation: 1 } },
      { $lookup: { from: "projets", localField: "projet", foreignField: "_id", as: "projetDoc" } },
      { $unwind: "$projetDoc" },
      { $addFields: { projetTitre: "$projetDoc.titre" } },
      { $project: { projetDoc: 0 } },
    ])
    .toArray();
  const api = await ticketsApi(tickets);
  return api.map((t, i) => ({ ...t, projetTitre: tickets[i].projetTitre }));
};

const rechercher = async (utilisateurId, texte) => {
  if (typeof texte !== "string" || !texte.trim()) throw new ErreurHttp(400, "Saisissez un mot à rechercher");
  const projets = await col("projets")
    .find({ "membres.utilisateur": utilisateurId }, { projection: { titre: 1 } })
    .toArray();
  const titres = new Map(projets.map((p) => [String(p._id), p.titre]));

  const tickets = await col("tickets")
    .find(
      { $text: { $search: texte.trim() }, projet: { $in: projets.map((p) => p._id) } },
      { projection: { score: { $meta: "textScore" } } }
    )
    .sort({ score: { $meta: "textScore" } })
    .limit(50)
    .toArray();

  const api = await ticketsApi(tickets);
  return api.map((t, i) => ({ ...t, projetTitre: titres.get(String(tickets[i].projet)) }));
};

module.exports = { STATUTS, creer, lister, lireUn, modifier, supprimer, mesTickets, rechercher };

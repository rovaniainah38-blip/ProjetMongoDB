const tickets = require("../repositories/tickets");
const { ErreurHttp } = require("../utils/erreurs");
const { versObjectId, estChaine, texteObligatoire } = require("../utils/securite");

const ticketId = (req) => versObjectId(req.params.id, "Ticket");

exports.creer = async (req, res) => {
  const { titre, description, statut, dateEstimation, project, assignees } = req.body;
  const ticket = await tickets.creer(req.user._id, {
    titre: texteObligatoire(titre, "titre"),
    description: texteObligatoire(description, "description"),
    statut,
    dateEstimation,
    project,
    assignees,
  });
  res.status(201).json(ticket);
};

exports.lister = async (req, res) => {
  const { project, statut } = req.query;
  if (!estChaine(project)) throw new ErreurHttp(400, "Le paramètre ?project= est obligatoire");
  res.json(await tickets.lister(req.user._id, versObjectId(project, "Projet"), statut));
};

exports.lireUn = async (req, res) => res.json(await tickets.lireUn(req.user._id, ticketId(req)));

exports.modifier = async (req, res) => {
  const { titre, description, statut, dateEstimation, assignees } = req.body;
  const donnees = { statut, dateEstimation, assignees };
  if (titre !== undefined) donnees.titre = texteObligatoire(titre, "titre");
  if (description !== undefined) donnees.description = texteObligatoire(description, "description");
  res.json(await tickets.modifier(req.user._id, ticketId(req), donnees));
};

exports.supprimer = async (req, res) => {
  await tickets.supprimer(req.user._id, ticketId(req));
  res.json({ message: "Ticket supprimé" });
};

exports.mesTickets = async (req, res) => res.json(await tickets.mesTickets(req.user._id));

exports.rechercher = async (req, res) => res.json(await tickets.rechercher(req.user._id, req.query.q));

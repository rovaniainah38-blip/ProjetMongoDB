const { col } = require("../config/db");
const regles = require("./regles");

const MILLISECONDES_PAR_JOUR = 24 * 3600 * 1000;

const identifiantsProjets = async (utilisateurId) => {
  const projets = await col("projets")
    .find({ "membres.utilisateur": utilisateurId }, { projection: { _id: 1 } })
    .toArray();
  return projets.map((p) => p._id);
};

const ticketsParStatut = (projets) =>
  col("tickets")
    .aggregate([
      { $match: { projet: { $in: projets } } },
      { $group: { _id: { projet: "$projet", statut: "$statut" }, nombre: { $sum: 1 } } },
      {
        $group: {
          _id: "$_id.projet",
          total: { $sum: "$nombre" },
          repartition: { $push: { statut: "$_id.statut", nombre: "$nombre" } },
        },
      },
      { $lookup: { from: "projets", localField: "_id", foreignField: "_id", as: "projet" } },
      { $unwind: "$projet" },
      { $project: { _id: 1, projet: "$projet.titre", total: 1, repartition: 1 } },
      { $sort: { projet: 1 } },
    ])
    .toArray();

const ticketsEnRetard = (projets, maintenant) =>
  col("tickets")
    .aggregate([
      { $match: { projet: { $in: projets }, statut: { $ne: "Terminé" }, dateEstimation: { $lt: maintenant } } },
      { $lookup: { from: "projets", localField: "projet", foreignField: "_id", as: "projetDoc" } },
      { $unwind: "$projetDoc" },
      {
        $project: {
          titre: 1,
          statut: 1,
          projet: "$projetDoc.titre",
          dateEstimation: 1,
          joursRetard: { $dateDiff: { startDate: "$dateEstimation", endDate: maintenant, unit: "day" } },
        },
      },
      { $sort: { joursRetard: -1 } },
    ])
    .toArray();

const chargeDeTravail = (projets) =>
  col("tickets")
    .aggregate([
      { $match: { projet: { $in: projets }, statut: { $ne: "Terminé" } } },
      { $unwind: "$assignes" },
      { $group: { _id: "$assignes", nombre: { $sum: 1 } } },
      { $lookup: { from: "utilisateurs", localField: "_id", foreignField: "_id", as: "personne" } },
      { $unwind: "$personne" },
      { $project: { _id: 1, prenom: "$personne.prenom", nom: "$personne.nom", nombre: 1 } },
      { $sort: { nombre: -1, nom: 1 } },
    ])
    .toArray();

const ticketsLesPlusCommentes = (projets) =>
  col("commentaires")
    .aggregate([
      { $group: { _id: "$ticket", commentaires: { $sum: 1 } } },
      { $lookup: { from: "tickets", localField: "_id", foreignField: "_id", as: "ticket" } },
      { $unwind: "$ticket" },
      { $match: { "ticket.projet": { $in: projets } } },
      { $sort: { commentaires: -1, _id: 1 } },
      { $limit: 3 },
      { $lookup: { from: "projets", localField: "ticket.projet", foreignField: "_id", as: "projetDoc" } },
      { $unwind: "$projetDoc" },
      { $project: { _id: 1, titre: "$ticket.titre", projet: "$projetDoc.titre", commentaires: 1 } },
    ])
    .toArray();

const avancementParProjet = (utilisateurId) =>
  col("projets")
    .aggregate([
      { $match: { "membres.utilisateur": utilisateurId } },
      {
        $lookup: {
          from: "tickets",
          localField: "_id",
          foreignField: "projet",
          pipeline: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                termines: { $sum: { $cond: [{ $eq: ["$statut", "Terminé"] }, 1, 0] } },
              },
            },
          ],
          as: "bilan",
        },
      },
      { $unwind: { path: "$bilan", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          projet: "$titre",
          total: { $ifNull: ["$bilan.total", 0] },
          termines: { $ifNull: ["$bilan.termines", 0] },
          pourcentage: {
            $cond: [
              { $gt: [{ $ifNull: ["$bilan.total", 0] }, 0] },
              { $round: [{ $multiply: [{ $divide: ["$bilan.termines", "$bilan.total"] }, 100] }, 1] },
              0,
            ],
          },
        },
      },
      { $sort: { projet: 1 } },
    ])
    .toArray();

const general = async (utilisateurId) => {
  const projets = await identifiantsProjets(utilisateurId);
  const maintenant = new Date();
  const [d1, d2, d3, d4, d5] = await Promise.all([
    ticketsParStatut(projets),
    ticketsEnRetard(projets, maintenant),
    chargeDeTravail(projets),
    ticketsLesPlusCommentes(projets),
    avancementParProjet(utilisateurId),
  ]);
  return { d1, d2, d3, d4, d5 };
};

const dUnProjet = async (projetId, utilisateurId) => {
  await regles.exigerMembre(projetId, utilisateurId);
  const maintenant = new Date();
  const [resultat] = await col("tickets")
    .aggregate([
      { $match: { projet: projetId } },
      {
        $facet: {
          repartition: [
            { $group: { _id: "$statut", nombre: { $sum: 1 } } },
            { $project: { _id: 0, statut: "$_id", nombre: 1 } },
          ],
          enRetard: [
            { $match: { statut: { $ne: "Terminé" }, dateEstimation: { $lt: maintenant } } },
            {
              $project: {
                titre: 1,
                joursRetard: { $dateDiff: { startDate: "$dateEstimation", endDate: maintenant, unit: "day" } },
              },
            },
            { $sort: { joursRetard: -1 } },
          ],
          sansAssignes: [{ $match: { assignes: { $size: 0 } } }, { $count: "nombre" }],
        },
      },
      {
        $project: {
          repartition: 1,
          enRetard: 1,
          sansAssignes: { $ifNull: [{ $arrayElemAt: ["$sansAssignes.nombre", 0] }, 0] },
        },
      },
    ])
    .toArray();
  return resultat;
};

module.exports = { general, dUnProjet, MILLISECONDES_PAR_JOUR };

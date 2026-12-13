const base = db.getSiblingDB("uaz_tickets");

if (!base.getCollectionNames().includes("taches")) {
  throw new Error("La collection taches n'existe pas : exécutez d'abord examen_taches.js");
}

const proprietaire = base.utilisateurs.findOne({ email: "alice@uaz.mg" });
if (!proprietaire) {
  throw new Error("Utilisateur alice@uaz.mg introuvable : exécutez d'abord 02_donnees.js");
}

const nombreTaches = base.taches.countDocuments();
const projetId = new ObjectId();
const titreProjet = "Reprise de l'ancienne application";

base.projets.deleteMany({ titre: titreProjet });
base.tickets.deleteMany({ description: titreProjet });

base.projets.insertOne({
  _id: projetId,
  titre: titreProjet,
  description: titreProjet,
  statut: "Actif",
  membres: [{ utilisateur: proprietaire._id, role: "proprietaire" }],
  creeLe: new Date(),
});

base.taches.aggregate([
  {
    $project: {
      _id: 1,
      projet: { $literal: projetId },
      titre: "$titre",
      description: { $literal: titreProjet },
      statut: { $cond: [{ $eq: ["$fait", true] }, "Terminé", "À faire"] },
      dateEstimation: { $add: ["$creeLe", 14 * 24 * 3600 * 1000] },
      creePar: { $literal: proprietaire._id },
      assignes: { $literal: [] },
      creeLe: "$creeLe",
    },
  },
  { $merge: { into: "tickets", on: "_id", whenMatched: "fail", whenNotMatched: "insert" } },
]);

const nombreTickets = base.tickets.countDocuments({ projet: projetId });
print("Tâches à migrer :", nombreTaches);
print("Tickets créés   :", nombreTickets);

if (nombreTickets !== nombreTaches || nombreTaches !== 16) {
  throw new Error("Migration incomplète : taches n'est pas renommée");
}

base.taches.renameCollection("taches_archive", true);
print("Contrôle réussi : taches renommée en taches_archive");
print("Terminés :", base.tickets.countDocuments({ projet: projetId, statut: "Terminé" }),
  "| À faire :", base.tickets.countDocuments({ projet: projetId, statut: "À faire" }));

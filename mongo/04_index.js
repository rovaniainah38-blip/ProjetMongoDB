const base = db.getSiblingDB("uaz_tickets");

const resume = (explication) => {
  const stats = explication.executionStats;
  let etape = explication.queryPlanner.winningPlan;
  const etapes = [];
  while (etape) {
    etapes.push(etape.stage);
    etape = etape.inputStage || (etape.inputStages && etape.inputStages[0]);
  }
  return {
    etapes: etapes.join(" > "),
    documentsLus: stats.totalDocsExamined,
    clesLues: stats.totalKeysExamined,
    documentsRenvoyes: stats.nReturned,
    millisecondes: stats.executionTimeMillis,
  };
};

const utilisateur = base.utilisateurs.findOne({ email: "chloe@uaz.mg" })._id;
const mesTickets = () =>
  base.tickets
    .find({ assignes: utilisateur, statut: { $ne: "Terminé" } })
    .sort({ dateEstimation: 1 })
    .explain("executionStats");

["assignes_echeance_statut", "projet_statut", "statut_echeance", "texte_titre_description"].forEach((nom) => {
  try { base.tickets.dropIndex(nom); } catch (e) {}
});

print("=== Mes tickets : AVANT l'index ===");
printjson(resume(mesTickets()));

base.tickets.createIndex(
  { assignes: 1, dateEstimation: 1, statut: 1 },
  { name: "assignes_echeance_statut" }
);

print("=== Mes tickets : APRÈS l'index {assignes, dateEstimation, statut} ===");
printjson(resume(mesTickets()));

base.tickets.createIndex({ projet: 1, statut: 1 }, { name: "projet_statut" });
base.tickets.createIndex({ statut: 1, dateEstimation: 1 }, { name: "statut_echeance" });
base.tickets.createIndex(
  { titre: "text", description: "text" },
  { name: "texte_titre_description", default_language: "french", weights: { titre: 3, description: 1 } }
);

base.projets.createIndex({ "membres.utilisateur": 1 }, { name: "membres_utilisateur" });
base.commentaires.createIndex({ ticket: 1, creeLe: 1 }, { name: "ticket_date" });
base.jetons_mdp.createIndex({ jeton: 1 }, { name: "jeton" });
base.jetons_mdp.createIndex({ creeLe: 1 }, { name: "expiration_1h", expireAfterSeconds: 3600 });

print("=== Index créés ===");
["utilisateurs", "projets", "tickets", "commentaires", "jetons_mdp"].forEach((nom) => {
  print(nom + " : " + base.getCollection(nom).getIndexes().map((i) => i.name).join(", "));
});

base.jetons_mdp.deleteMany({ jeton: /^verification_ttl_/ });
base.jetons_mdp.insertOne({
  utilisateur: utilisateur,
  jeton: "verification_ttl_" + "0".repeat(32),
  creeLe: new Date(Date.now() - 2 * 3600 * 1000),
});
print("=== Vérification du TTL ===");
print("Jeton de test créé avec une date vieille de 2 heures.");
print("Jetons de test présents maintenant :", base.jetons_mdp.countDocuments({ jeton: /^verification_ttl_/ }));
print("Relancez dans 60 à 120 secondes : db.jetons_mdp.countDocuments({ jeton: /^verification_ttl_/ }) doit donner 0.");

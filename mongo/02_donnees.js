const base = db.getSiblingDB("uaz_tickets");
const maintenant = new Date();
const JOUR = 24 * 3600 * 1000;
const il_y_a = (jours) => new Date(maintenant.getTime() - jours * JOUR);
const dans = (jours) => new Date(maintenant.getTime() + jours * JOUR);
const hash = "$2b$10$hDktRsPR38hjEhh05rHz8uvRD7TC7CXqNbepdc/N91/Xarj3sX.Aq";

["commentaires", "tickets", "projets", "utilisateurs", "jetons_mdp"].forEach((nom) => base.getCollection(nom).deleteMany({}));

const fiches = [
  ["Rakoto", "Alice", "034 11 111 11", "alice@uaz.mg"],
  ["Rabe", "Bob", "034 22 222 22", "bob@uaz.mg"],
  ["Randria", "Chloé", "033 33 333 33", "chloe@uaz.mg"],
  ["Andry", "Dina", "032 44 444 44", "dina@uaz.mg"],
  ["Hery", "Eva", "034 55 555 55", "eva@uaz.mg"],
  ["Faly", "Fano", "038 66 666 66", "fano@uaz.mg"],
  ["Zo", "Gaby", "037 77 777 77", "gaby@uaz.mg"],
];

const utilisateurs = fiches.map(([nom, prenom, telephone, email]) => ({
  _id: new ObjectId(), nom, prenom, telephone, email, motDePasse: hash, creeLe: il_y_a(60),
}));
base.utilisateurs.insertMany(utilisateurs);
const [alice, bob, chloe, dina, eva, fano] = utilisateurs.map((u) => u._id);

const projets = [
  {
    _id: new ObjectId(), titre: "Site web de l'école", description: "Refonte complète du site web de l'école",
    statut: "Actif", creeLe: il_y_a(40),
    membres: [
      { utilisateur: alice, role: "proprietaire" },
      { utilisateur: bob, role: "administrateur" },
      { utilisateur: chloe, role: "membre" },
      { utilisateur: dina, role: "membre" },
    ],
  },
  {
    _id: new ObjectId(), titre: "Réseau du campus", description: "Déploiement du Wi-Fi et du câblage du campus",
    statut: "Actif", creeLe: il_y_a(35),
    membres: [
      { utilisateur: bob, role: "proprietaire" },
      { utilisateur: chloe, role: "administrateur" },
      { utilisateur: eva, role: "membre" },
      { utilisateur: fano, role: "membre" },
    ],
  },
  {
    _id: new ObjectId(), titre: "Archives 2025", description: "Projet terminé de numérisation des archives",
    statut: "Archivé", creeLe: il_y_a(50),
    membres: [
      { utilisateur: alice, role: "proprietaire" },
      { utilisateur: dina, role: "administrateur" },
      { utilisateur: fano, role: "membre" },
    ],
  },
];
base.projets.insertMany(projets);
const [p1, p2, p3] = projets.map((p) => p._id);

const definitions = [
  [p1, "Maquette de la page d'accueil", "Réaliser la maquette graphique", "Terminé", -3, alice, [chloe]],
  [p1, "Charte graphique", "Définir couleurs et typographies", "Terminé", -8, alice, [chloe, dina]],
  [p1, "Page des formations", "Intégrer la liste des formations", "En cours", -10, bob, [dina]],
  [p1, "Formulaire de contact", "Créer le formulaire et l'envoi des messages", "En cours", 6, chloe, [chloe, bob]],
  [p1, "Page des actualités", "Afficher les dernières actualités", "En validation", -5, dina, [alice]],
  [p1, "Version mobile", "Adapter les pages aux téléphones", "À faire", 12, alice, [chloe]],
  [p1, "Référencement", "Optimiser les balises et le sitemap", "À faire", 20, bob, []],
  [p1, "Sauvegarde du site", "Mettre en place la sauvegarde nocturne", "À faire", -2, alice, [bob, dina]],
  [p1, "Tests d'accessibilité", "Vérifier les contrastes et la navigation clavier", "En validation", 4, chloe, [dina]],
  [p1, "Mise en production", "Publier le nouveau site", "À faire", 30, alice, [alice, bob]],
  [p2, "Audit du câblage", "Recenser les prises et les baies", "Terminé", -6, bob, [fano]],
  [p2, "Achat des bornes Wi-Fi", "Comparer et commander 12 bornes", "En validation", 3, chloe, [chloe]],
  [p2, "Installation des bornes", "Poser les bornes dans les bâtiments", "En cours", 9, bob, [eva, fano]],
  [p2, "Configuration du VLAN", "Séparer le réseau étudiant du réseau administratif", "En cours", -4, chloe, [chloe]],
  [p2, "Supervision", "Installer l'outil de supervision réseau", "À faire", 15, eva, []],
  [p2, "Documentation réseau", "Rédiger les schémas et procédures", "À faire", 25, fano, [eva]],
  [p3, "Numérisation des diplômes", "Scanner les diplômes de 2015 à 2020", "Terminé", -20, alice, [fano]],
  [p3, "Classement des fichiers", "Nommer et ranger les fichiers numérisés", "Terminé", -15, dina, [dina]],
  [p3, "Contrôle qualité", "Relire un échantillon de 5 % des scans", "En validation", -1, alice, [dina, fano]],
  [p3, "Archivage final", "Transférer sur le serveur de stockage", "En cours", 5, alice, [fano]],
];

const tickets = definitions.map(([projet, titre, description, statut, jours, creePar, assignes], i) => ({
  _id: new ObjectId(), projet, titre, description, statut,
  dateEstimation: jours < 0 ? il_y_a(-jours) : dans(jours),
  creePar, assignes, creeLe: il_y_a(30 - (i % 10)),
}));
base.tickets.insertMany(tickets);

const auteursParProjet = new Map([
  [p1.toString(), [alice, bob, chloe, dina]],
  [p2.toString(), [bob, chloe, eva, fano]],
  [p3.toString(), [alice, dina, fano]],
]);
const phrases = [
  "Je commence cette tâche aujourd'hui.",
  "Peux-tu préciser le périmètre ?",
  "C'est terminé de mon côté, à valider.",
  "Il manque un accès pour avancer.",
  "J'ai mis à jour la description.",
  "Rendez-vous demain pour faire le point.",
];

const commentaires = [];
for (let i = 0; i < 30; i++) {
  const ticket = tickets[(i * 7) % tickets.length];
  const auteurs = auteursParProjet.get(ticket.projet.toString());
  commentaires.push({
    _id: new ObjectId(),
    ticket: ticket._id,
    auteur: auteurs[i % auteurs.length],
    contenu: phrases[i % phrases.length],
    creeLe: new Date(ticket.creeLe.getTime() + (i + 1) * 3600 * 1000),
  });
}
base.commentaires.insertMany(commentaires);

const enRetard = base.tickets.countDocuments({ statut: { $ne: "Terminé" }, dateEstimation: { $lt: maintenant } });
print("Utilisateurs :", base.utilisateurs.countDocuments());
print("Projets      :", base.projets.countDocuments());
print("Tickets      :", base.tickets.countDocuments(), "dont en retard :", enRetard);
print("Commentaires :", base.commentaires.countDocuments());
print("Tickets sans personne assignée :", base.tickets.countDocuments({ assignes: { $size: 0 } }));

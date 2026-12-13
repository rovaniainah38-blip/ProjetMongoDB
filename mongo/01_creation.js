const base = db.getSiblingDB("uaz_tickets");

["utilisateurs", "projets", "tickets", "commentaires", "jetons_mdp"].forEach((nom) => {
  if (base.getCollectionNames().includes(nom)) base.getCollection(nom).drop();
});

const statutsProjet = ["Actif", "Inactif", "Archivé"];
const statutsTicket = ["À faire", "En cours", "En validation", "Terminé"];
const rolesProjet = ["proprietaire", "administrateur", "membre"];

base.createCollection("utilisateurs", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nom", "prenom", "telephone", "email", "motDePasse", "creeLe"],
      properties: {
        nom: { bsonType: "string", minLength: 1 },
        prenom: { bsonType: "string", minLength: 1 },
        telephone: { bsonType: "string", pattern: "^03[23478] \\d{2} \\d{3} \\d{2}$" },
        email: { bsonType: "string", pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" },
        motDePasse: { bsonType: "string", minLength: 20 },
        creeLe: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});
base.utilisateurs.createIndex({ email: 1 }, { unique: true, name: "email_unique" });

base.createCollection("projets", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["titre", "description", "statut", "membres", "creeLe"],
      properties: {
        titre: { bsonType: "string", minLength: 1 },
        description: { bsonType: "string", minLength: 1 },
        statut: { enum: statutsProjet },
        membres: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["utilisateur", "role"],
            properties: {
              utilisateur: { bsonType: "objectId" },
              role: { enum: rolesProjet },
            },
          },
        },
        creeLe: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

base.createCollection("tickets", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["projet", "titre", "description", "statut", "dateEstimation", "creePar", "assignes", "creeLe"],
      properties: {
        projet: { bsonType: "objectId" },
        titre: { bsonType: "string", minLength: 1 },
        description: { bsonType: "string", minLength: 1 },
        statut: { enum: statutsTicket },
        dateEstimation: { bsonType: "date" },
        creePar: { bsonType: "objectId" },
        assignes: { bsonType: "array", items: { bsonType: "objectId" } },
        creeLe: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

base.createCollection("commentaires", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["ticket", "auteur", "contenu", "creeLe"],
      properties: {
        ticket: { bsonType: "objectId" },
        auteur: { bsonType: "objectId" },
        contenu: { bsonType: "string", minLength: 1 },
        creeLe: { bsonType: "date" },
        modifieLe: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

base.createCollection("jetons_mdp", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["utilisateur", "jeton", "creeLe"],
      properties: {
        utilisateur: { bsonType: "objectId" },
        jeton: { bsonType: "string", minLength: 32 },
        creeLe: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

print("Collections créées :", base.getCollectionNames().filter((n) => n !== "taches").join(", "));

const essais = [
  ["utilisateurs (email invalide, téléphone invalide)", "utilisateurs", {
    nom: "Test", prenom: "Refus", telephone: "12345", email: "pas-un-email",
    motDePasse: "x".repeat(60), creeLe: new Date(),
  }],
  ["projets (statut hors enum, rôle inconnu)", "projets", {
    titre: "Projet refusé", description: "Test", statut: "Terminé",
    membres: [{ utilisateur: new ObjectId(), role: "chef" }], creeLe: new Date(),
  }],
  ["tickets (dateEstimation en chaîne, projet non ObjectId)", "tickets", {
    projet: "pas-un-objectid", titre: "Ticket refusé", description: "Test", statut: "À faire",
    dateEstimation: "2026-12-31", creePar: new ObjectId(), assignes: [], creeLe: new Date(),
  }],
  ["commentaires (contenu vide, auteur absent)", "commentaires", {
    ticket: new ObjectId(), contenu: "", creeLe: new Date(),
  }],
  ["jetons_mdp (date en chaîne, jeton trop court)", "jetons_mdp", {
    utilisateur: new ObjectId(), jeton: "abc", creeLe: "hier",
  }],
];

essais.forEach(([libelle, collection, document]) => {
  try {
    base.getCollection(collection).insertOne(document);
    print("ERREUR : l'insertion aurait dû être refusée -> " + libelle);
  } catch (e) {
    print("Refus attendu : " + libelle);
    print("  code " + e.code + " : " + e.message);
  }
});

const modele = {
  nom: "Doublon", prenom: "Email", telephone: "034 00 000 00",
  email: "doublon@uaz.mg", motDePasse: "x".repeat(60), creeLe: new Date(),
};
base.utilisateurs.insertOne(modele);
try {
  base.utilisateurs.insertOne({ ...modele, _id: new ObjectId() });
  print("ERREUR : le doublon d'email aurait dû être refusé");
} catch (e) {
  print("Refus attendu : email déjà utilisé");
  print("  code " + e.code + " : " + e.message);
}
base.utilisateurs.deleteOne({ email: "doublon@uaz.mg" });

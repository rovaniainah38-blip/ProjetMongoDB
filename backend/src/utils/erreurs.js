class ErreurHttp extends Error {
  constructor(statut, message) {
    super(message);
    this.statut = statut;
  }
}

const LIBELLES = {
  nom: "nom",
  prenom: "prénom",
  telephone: "téléphone",
  email: "email",
  motDePasse: "mot de passe",
  titre: "titre",
  description: "description",
  statut: "statut",
  membres: "membres",
  role: "rôle",
  projet: "projet",
  dateEstimation: "date d'estimation",
  creePar: "créateur",
  assignes: "personnes assignées",
  ticket: "ticket",
  auteur: "auteur",
  contenu: "contenu",
  creeLe: "date de création",
};

const champsRefuses = (err) => {
  const champs = new Set();
  const regles = err.errInfo?.details?.schemaRulesNotSatisfied || [];
  regles.forEach((regle) => {
    (regle.propertiesNotSatisfied || []).forEach((p) => champs.add(p.propertyName));
    (regle.missingProperties || []).forEach((p) => champs.add(p));
  });
  return [...champs].map((c) => LIBELLES[c] || c);
};

const traduireErreur = (err) => {
  if (err instanceof ErreurHttp) return { statut: err.statut, message: err.message };
  if (err.code === 11000) {
    const champ = Object.keys(err.keyPattern || err.keyValue || {})[0];
    return {
      statut: 409,
      message: champ === "email" ? "Cet email est déjà utilisé" : "Cette valeur existe déjà",
    };
  }
  if (err.code === 121) {
    const champs = champsRefuses(err);
    let message = "Données refusées par la base de données";
    if (champs.length > 0) message += " : champ(s) invalide(s) ou manquant(s) → " + champs.join(", ");
    if (champs.includes("téléphone")) message += " (format attendu : 034 12 345 67)";
    return { statut: 400, message };
  }
  if (err.type === "entity.parse.failed") return { statut: 400, message: "Corps de requête invalide" };
  return { statut: 500, message: "Erreur interne du serveur" };
};

module.exports = { ErreurHttp, traduireErreur };

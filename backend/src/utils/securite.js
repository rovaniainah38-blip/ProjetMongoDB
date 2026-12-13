const { ObjectId } = require("mongodb");
const { ErreurHttp } = require("./erreurs");

const estChaine = (valeur) => typeof valeur === "string";

const texteObligatoire = (valeur, nom) => {
  if (!estChaine(valeur) || !valeur.trim()) throw new ErreurHttp(400, `Le champ ${nom} est obligatoire`);
  return valeur.trim();
};

const versObjectId = (valeur, nom = "identifiant") => {
  if (!estChaine(valeur) || !/^[0-9a-fA-F]{24}$/.test(valeur)) throw new ErreurHttp(400, `${nom} invalide`);
  return new ObjectId(valeur);
};

const versDate = (valeur, nom = "date") => {
  if (!estChaine(valeur) || Number.isNaN(new Date(valeur).getTime()))
    throw new ErreurHttp(400, `${nom} invalide (exemple : 2026-12-31)`);
  return new Date(valeur);
};

const debutDuJour = (date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

module.exports = { estChaine, texteObligatoire, versObjectId, versDate, debutDuJour };

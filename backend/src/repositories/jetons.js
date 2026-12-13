const crypto = require("crypto");
const { col } = require("../config/db");

const empreinte = (jeton) => crypto.createHash("sha256").update(jeton).digest("hex");

const creer = async (utilisateurId) => {
  const jeton = crypto.randomBytes(32).toString("hex");
  await col("jetons_mdp").insertOne({
    utilisateur: utilisateurId,
    jeton: empreinte(jeton),
    creeLe: new Date(),
  });
  return jeton;
};

const trouverValide = (jeton) =>
  col("jetons_mdp").findOne({
    jeton: empreinte(jeton),
    creeLe: { $gt: new Date(Date.now() - 3600 * 1000) },
  });

const supprimerDeLUtilisateur = (utilisateurId) => col("jetons_mdp").deleteMany({ utilisateur: utilisateurId });

module.exports = { creer, trouverValide, supprimerDeLUtilisateur };

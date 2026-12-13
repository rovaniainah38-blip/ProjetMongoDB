const jwt = require("jsonwebtoken");
const utilisateurs = require("../repositories/utilisateurs");
const { ErreurHttp } = require("../utils/erreurs");
const { versObjectId } = require("../utils/securite");

module.exports = async function auth(req, res, next) {
  const entete = req.headers.authorization || "";
  const jeton = entete.startsWith("Bearer ") ? entete.slice(7) : null;
  if (!jeton) throw new ErreurHttp(401, "Jeton manquant");

  let charge;
  try {
    charge = jwt.verify(jeton, process.env.JWT_SECRET);
  } catch {
    throw new ErreurHttp(401, "Jeton invalide ou expiré");
  }

  const utilisateur = await utilisateurs.trouverParId(versObjectId(charge.id));
  if (!utilisateur) throw new ErreurHttp(401, "Utilisateur introuvable");
  req.user = utilisateur;
  next();
};

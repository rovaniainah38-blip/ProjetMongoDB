const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const utilisateurs = require("../repositories/utilisateurs");
const jetons = require("../repositories/jetons");
const { ErreurHttp } = require("../utils/erreurs");
const { estChaine, texteObligatoire } = require("../utils/securite");

const signerJeton = (id) => jwt.sign({ id: String(id) }, process.env.JWT_SECRET, { expiresIn: "7d" });

const versUtilisateurPublic = (u) => ({
  id: u._id,
  nom: u.nom,
  prenom: u.prenom,
  telephone: u.telephone,
  email: u.email,
});

const normaliserEmail = (email) => texteObligatoire(email, "email").toLowerCase();

const verifierMotDePasse = (motDePasse) => {
  if (!estChaine(motDePasse) || motDePasse.length < 6)
    throw new ErreurHttp(400, "Le mot de passe doit contenir au moins 6 caractères");
  return motDePasse;
};

exports.inscription = async (req, res) => {
  const { nom, prenom, telephone, email, password } = req.body;
  const utilisateur = await utilisateurs.creer({
    nom: texteObligatoire(nom, "nom"),
    prenom: texteObligatoire(prenom, "prénom"),
    telephone: texteObligatoire(telephone, "téléphone"),
    email: normaliserEmail(email),
    motDePasse: await bcrypt.hash(verifierMotDePasse(password), 10),
  });
  res.status(201).json({ token: signerJeton(utilisateur._id), user: versUtilisateurPublic(utilisateur) });
};

exports.connexion = async (req, res) => {
  const { email, password } = req.body;
  if (!estChaine(email) || !estChaine(password))
    throw new ErreurHttp(400, "L'email et le mot de passe doivent être des chaînes de caractères");

  const utilisateur = await utilisateurs.trouverParEmail(email.trim().toLowerCase());
  const valide = utilisateur && (await bcrypt.compare(password, utilisateur.motDePasse));
  if (!valide) throw new ErreurHttp(401, "Identifiants incorrects");

  res.json({ token: signerJeton(utilisateur._id), user: versUtilisateurPublic(utilisateur) });
};

exports.deconnexion = (req, res) => res.json({ message: "Déconnexion réussie" });

exports.moi = (req, res) => res.json(versUtilisateurPublic(req.user));

exports.modifierProfil = async (req, res) => {
  const { nom, prenom, telephone, email, password } = req.body;
  const champs = {};
  if (nom !== undefined) champs.nom = texteObligatoire(nom, "nom");
  if (prenom !== undefined) champs.prenom = texteObligatoire(prenom, "prénom");
  if (telephone !== undefined) champs.telephone = texteObligatoire(telephone, "téléphone");
  if (email !== undefined) champs.email = normaliserEmail(email);
  if (password) champs.motDePasse = await bcrypt.hash(verifierMotDePasse(password), 10);
  if (Object.keys(champs).length === 0) throw new ErreurHttp(400, "Aucune modification fournie");

  await utilisateurs.modifier(req.user._id, champs);
  res.json(versUtilisateurPublic(await utilisateurs.trouverParId(req.user._id)));
};

exports.motDePasseOublie = async (req, res) => {
  const utilisateur = await utilisateurs.trouverParEmail(normaliserEmail(req.body.email));
  if (!utilisateur) throw new ErreurHttp(404, "Aucun compte ne correspond à cet email");

  const jeton = await jetons.creer(utilisateur._id);
  res.json({
    message: "Lien de réinitialisation créé, valable 1 heure",
    lien: `${process.env.CLIENT_URL}/reset-password/${jeton}`,
  });
};

exports.reinitialiser = async (req, res) => {
  const motDePasse = verifierMotDePasse(req.body.password);
  if (!estChaine(req.params.token)) throw new ErreurHttp(400, "Lien invalide");

  const jeton = await jetons.trouverValide(req.params.token);
  if (!jeton) throw new ErreurHttp(400, "Lien invalide ou expiré");

  await utilisateurs.modifier(jeton.utilisateur, { motDePasse: await bcrypt.hash(motDePasse, 10) });
  await jetons.supprimerDeLUtilisateur(jeton.utilisateur);
  res.json({ message: "Mot de passe modifié" });
};

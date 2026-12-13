const routeur = require("express").Router();
const auth = require("../middleware/auth");
const c = require("../controllers/authController");

routeur.post("/register", c.inscription);
routeur.post("/login", c.connexion);
routeur.post("/logout", auth, c.deconnexion);
routeur.post("/forgot-password", c.motDePasseOublie);
routeur.post("/reset-password/:token", c.reinitialiser);
routeur.get("/me", auth, c.moi);
routeur.put("/profile", auth, c.modifierProfil);

module.exports = routeur;

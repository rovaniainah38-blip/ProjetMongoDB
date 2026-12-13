const routeur = require("express").Router();
const auth = require("../middleware/auth");
const c = require("../controllers/projetController");

routeur.use(auth);

routeur.post("/", c.creer);
routeur.get("/", c.lister);
routeur.get("/:id", c.lireUn);
routeur.put("/:id", c.modifier);
routeur.delete("/:id", c.supprimer);
routeur.get("/:id/dashboard", c.tableauDeBordProjet);

routeur.post("/:id/admins", c.ajouterAdministrateur);
routeur.delete("/:id/admins/:userId", c.retirerAdministrateur);
routeur.post("/:id/teams", c.ajouterMembre);
routeur.delete("/:id/teams/:userId", c.retirerMembre);

module.exports = routeur;

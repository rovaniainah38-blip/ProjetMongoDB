const routeur = require("express").Router();
const auth = require("../middleware/auth");
const c = require("../controllers/ticketController");

routeur.use(auth);

routeur.post("/", c.creer);
routeur.get("/", c.lister);
routeur.get("/mes-tickets", c.mesTickets);
routeur.get("/recherche", c.rechercher);
routeur.get("/:id", c.lireUn);
routeur.put("/:id", c.modifier);
routeur.delete("/:id", c.supprimer);

module.exports = routeur;

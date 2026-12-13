const routeur = require("express").Router();
const auth = require("../middleware/auth");
const c = require("../controllers/commentaireController");

routeur.use(auth);

routeur.post("/", c.creer);
routeur.get("/", c.lister);
routeur.put("/:id", c.modifier);
routeur.delete("/:id", c.supprimer);

module.exports = routeur;

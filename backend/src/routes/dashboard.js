const routeur = require("express").Router();
const auth = require("../middleware/auth");
const c = require("../controllers/tableauDeBordController");

routeur.get("/", auth, c.general);

module.exports = routeur;

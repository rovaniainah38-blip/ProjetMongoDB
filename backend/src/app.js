require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");
const { connecter } = require("./config/db");
const { traduireErreur } = require("./utils/erreurs");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/", (req, res) => res.json({ message: "API TaskFlow opérationnelle" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/tickets", require("./routes/tickets"));
app.use("/api/comments", require("./routes/comments"));
app.use("/api/dashboard", require("./routes/dashboard"));

app.use((req, res) => res.status(404).json({ message: "Route introuvable" }));

app.use((err, req, res, next) => {
  const { statut, message } = traduireErreur(err);
  if (statut === 500) console.error(err);
  res.status(statut).json({ message });
});

connecter()
  .then(() => app.listen(process.env.PORT, () => console.log(`Serveur sur http://localhost:${process.env.PORT}`)))
  .catch((err) => {
    console.error("Connexion à MongoDB impossible :", err.message);
    process.exit(1);
  });

const commentaires = require("../repositories/commentaires");
const { ErreurHttp } = require("../utils/erreurs");
const { versObjectId, estChaine, texteObligatoire } = require("../utils/securite");

exports.creer = async (req, res) => {
  const { ticket, contenu } = req.body;
  res
    .status(201)
    .json(await commentaires.creer(req.user._id, versObjectId(ticket, "Ticket"), texteObligatoire(contenu, "contenu")));
};

exports.lister = async (req, res) => {
  if (!estChaine(req.query.ticket)) throw new ErreurHttp(400, "Le paramètre ?ticket= est obligatoire");
  res.json(await commentaires.lister(req.user._id, versObjectId(req.query.ticket, "Ticket")));
};

exports.modifier = async (req, res) =>
  res.json(
    await commentaires.modifier(
      req.user._id,
      versObjectId(req.params.id, "Commentaire"),
      texteObligatoire(req.body.contenu, "contenu")
    )
  );

exports.supprimer = async (req, res) => {
  await commentaires.supprimer(req.user._id, versObjectId(req.params.id, "Commentaire"));
  res.json({ message: "Commentaire supprimé" });
};

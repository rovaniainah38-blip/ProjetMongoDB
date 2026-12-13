const tableauDeBord = require("../repositories/tableauDeBord");

exports.general = async (req, res) => res.json(await tableauDeBord.general(req.user._id));

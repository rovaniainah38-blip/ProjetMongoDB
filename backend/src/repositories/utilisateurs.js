const { col } = require("../config/db");

const PROJECTION_PUBLIQUE = { nom: 1, prenom: 1, telephone: 1, email: 1 };

const creer = async (donnees) => {
  const document = { ...donnees, creeLe: new Date() };
  const resultat = await col("utilisateurs").insertOne(document);
  return { ...document, _id: resultat.insertedId };
};

const trouverParEmail = (email) => col("utilisateurs").findOne({ email });

const trouverParId = (id) => col("utilisateurs").findOne({ _id: id }, { projection: PROJECTION_PUBLIQUE });

const modifier = (id, champs) => col("utilisateurs").updateOne({ _id: id }, { $set: champs });

const carteUtilisateurs = async (ids) => {
  const uniques = [...new Map(ids.map((id) => [String(id), id])).values()];
  const liste = await col("utilisateurs")
    .find({ _id: { $in: uniques } }, { projection: PROJECTION_PUBLIQUE })
    .toArray();
  return new Map(liste.map((u) => [String(u._id), u]));
};

module.exports = { creer, trouverParEmail, trouverParId, modifier, carteUtilisateurs };

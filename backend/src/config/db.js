const { MongoClient } = require("mongodb");

let client;

const connecter = async () => {
  client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  console.log("MongoDB connecté :", client.db().databaseName);
};

const col = (nom) => client.db().collection(nom);

const executerEnTransaction = async (travail) => {
  const session = client.startSession();
  try {
    let resultat;
    await session.withTransaction(async () => {
      resultat = await travail({ session });
    });
    return resultat;
  } catch (err) {
    if (err.code === 20 || /replica set|Transaction numbers/i.test(err.message || "")) return travail({});
    throw err;
  } finally {
    await session.endSession();
  }
};

module.exports = { connecter, col, executerEnTransaction };

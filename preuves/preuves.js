const URL_API = process.env.API_URL || "http://localhost:5000/api";
const MOT_DE_PASSE = "Passw0rd!";

const appeler = async (methode, chemin, jeton, corps) => {
  const reponse = await fetch(URL_API + chemin, {
    method: methode,
    headers: {
      "Content-Type": "application/json",
      ...(jeton ? { Authorization: "Bearer " + jeton } : {}),
    },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  let donnees = null;
  try {
    donnees = await reponse.json();
  } catch {}
  return { statut: reponse.status, donnees };
};

const afficher = (titre, utilisateur, methode, chemin, corps, reponse) => {
  console.log("\n" + "=".repeat(70));
  console.log(titre);
  console.log("Utilisateur : " + utilisateur);
  console.log("Requête     : " + methode + " " + URL_API + chemin);
  if (corps) console.log("Corps       : " + JSON.stringify(corps));
  console.log("Réponse     : HTTP " + reponse.statut + " " + JSON.stringify(reponse.donnees));
};

const connecter = async (email, password = MOT_DE_PASSE) => {
  const { statut, donnees } = await appeler("POST", "/auth/login", null, { email, password });
  if (statut !== 200) throw new Error("Connexion impossible pour " + email);
  return { jeton: donnees.token, id: donnees.user.id, email };
};

(async () => {
 
const alice = await connecter("alice@uaz.mg", "alice@2026");
  const bob = await connecter("bob@uaz.mg");
  const chloe = await connecter("chloe@uaz.mg");
  const gaby = await connecter("gaby@uaz.mg");

  const projets = (await appeler("GET", "/projects", alice.jeton)).donnees;
  const projetActif = projets.find((p) => p.titre === "Site web de l'école")._id;
  const projetArchive = projets.find((p) => p.statut === "Archivé")._id;

  let reponse;
  const bilan = [];

  const corps1 = { email: gaby.email };
  reponse = await appeler("POST", `/projects/${projetActif}/teams`, chloe.jeton, corps1);
  afficher("REFUS 1 : un simple membre ajoute quelqu'un au projet", chloe.email + " (membre)", "POST", `/projects/${projetActif}/teams`, corps1, reponse);
  bilan.push(reponse.statut === 403);

  const corps2 = {
    titre: "Ticket pour une personne hors projet",
    description: "Test",
    dateEstimation: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    project: projetActif,
    assignees: [gaby.id],
  };
  reponse = await appeler("POST", "/tickets", chloe.jeton, corps2);
  afficher("REFUS 2 : une personne hors projet est assignée à un ticket", chloe.email + " (membre)", "POST", "/tickets", corps2, reponse);
  bilan.push(reponse.statut === 400);

  const corps3 = { ...corps2, titre: "Ticket dans un projet archivé", project: projetArchive, assignees: [] };
  reponse = await appeler("POST", "/tickets", alice.jeton, corps3);
  afficher("REFUS 3 : un ticket est créé dans un projet archivé", alice.email + " (propriétaire)", "POST", "/tickets", corps3, reponse);
  bilan.push(reponse.statut === 403);

  const tickets = (await appeler("GET", `/tickets?project=${projetActif}`, chloe.jeton)).donnees;
  const ticketAutrui = tickets.find((t) => t.creator._id !== chloe.id);
  reponse = await appeler("DELETE", `/tickets/${ticketAutrui._id}`, chloe.jeton);
  afficher("REFUS 4 : un membre supprime le ticket d'un autre", chloe.email + " (membre)", "DELETE", `/tickets/${ticketAutrui._id}`, null, reponse);
  bilan.push(reponse.statut === 403);

  let commentaireAutrui = null;
  for (const t of tickets) {
    const detail = (await appeler("GET", `/tickets/${t._id}`, chloe.jeton)).donnees;
    commentaireAutrui = detail.comments.find((c) => c.author._id !== chloe.id);
    if (commentaireAutrui) break;
  }
  const corps5 = { contenu: "Commentaire modifié par quelqu'un d'autre" };
  reponse = await appeler("PUT", `/comments/${commentaireAutrui._id}`, chloe.jeton, corps5);
  afficher("REFUS 5 : un membre modifie le commentaire d'un autre", chloe.email + " (membre)", "PUT", `/comments/${commentaireAutrui._id}`, corps5, reponse);
  bilan.push(reponse.statut === 403);

  reponse = await appeler("DELETE", `/projects/${projetActif}`, bob.jeton);
  afficher("REFUS 6 : un administrateur supprime le projet", bob.email + " (administrateur)", "DELETE", `/projects/${projetActif}`, null, reponse);
  bilan.push(reponse.statut === 403);

  const injection = { email: alice.email, password: { $ne: "" } };
  reponse = await appeler("POST", "/auth/login", null, injection);
  afficher("INJECTION NoSQL : { \"$ne\": \"\" } à la place du mot de passe", "anonyme", "POST", "/auth/login", injection, reponse);
  bilan.push(reponse.statut === 400);

  const injectionEmail = { email: { $ne: "" }, password: { $ne: "" } };
  reponse = await appeler("POST", "/auth/login", null, injectionEmail);
  afficher("INJECTION NoSQL : { \"$ne\": \"\" } dans l'email et le mot de passe", "anonyme", "POST", "/auth/login", injectionEmail, reponse);
  bilan.push(reponse.statut === 400);

  const verifie = await appeler("GET", `/projects/${projetActif}`, alice.jeton);
  console.log("\n" + "=".repeat(70));
  console.log("Contrôle : le projet existe toujours après les refus -> HTTP " + verifie.statut);
  console.log(bilan.every(Boolean) && verifie.statut === 200 ? "\nTous les refus sont conformes." : "\nAU MOINS UN REFUS N'EST PAS CONFORME.");
  process.exit(bilan.every(Boolean) ? 0 : 1);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
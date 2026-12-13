const base = db.getSiblingDB("uaz_tickets");

if (!base.getCollectionNames().includes("utilisateurs_publics")) {
  base.createView("utilisateurs_publics", "utilisateurs", [{ $project: { motDePasse: 0 } }]);
}

try { base.dropUser("app_tickets"); } catch (e) {}
try { base.dropUser("tableau_de_bord"); } catch (e) {}
try { base.dropRole("lecture_sans_mots_de_passe"); } catch (e) {}

base.createRole({
  role: "lecture_sans_mots_de_passe",
  privileges: ["projets", "tickets", "commentaires", "utilisateurs_publics"].map((collection) => ({
    resource: { db: "uaz_tickets", collection },
    actions: ["find"],
  })),
  roles: [],
});

base.createUser({
  user: "app_tickets",
  pwd: passwordPrompt(),
  roles: [{ role: "readWrite", db: "uaz_tickets" }],
});

base.createUser({
  user: "tableau_de_bord",
  pwd: passwordPrompt(),
  roles: [{ role: "lecture_sans_mots_de_passe", db: "uaz_tickets" }],
});

print("Utilisateurs créés :");
printjson(base.getUsers().users.map((u) => ({ utilisateur: u.user, roles: u.roles })));

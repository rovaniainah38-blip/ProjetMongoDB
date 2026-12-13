#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

URI="${MONGODB_URI_ADMIN:-mongodb://127.0.0.1:27017}"
DOSSIER="sauvegarde"

rm -rf "$DOSSIER/dump"
mkdir -p "$DOSSIER"

echo "=== Sauvegarde de uaz_tickets ==="
mongodump --quiet --uri="$URI" --db=uaz_tickets --out="$DOSSIER/dump"

echo "=== Restauration dans uaz_tickets_verif ==="
mongosh "$URI" --quiet --eval 'db.getSiblingDB("uaz_tickets_verif").dropDatabase()' > /dev/null
mongorestore --quiet --uri="$URI" --nsFrom='uaz_tickets.*' --nsTo='uaz_tickets_verif.*' "$DOSSIER/dump"

echo "=== Comparaison du nombre de documents ==="
mongosh "$URI" --quiet --eval '
const source = db.getSiblingDB("uaz_tickets");
const copie = db.getSiblingDB("uaz_tickets_verif");
let identique = true;
source.getCollectionNames().sort().forEach((nom) => {
  const a = source.getCollection(nom).countDocuments();
  const b = copie.getCollection(nom).countDocuments();
  const ok = a === b;
  if (!ok) identique = false;
  print(nom.padEnd(24) + String(a).padStart(6) + String(b).padStart(6) + "  " + (ok ? "OK" : "DIFFÉRENT"));
});
if (!identique) { print("La restauration est incomplète"); quit(1); }
print("Restauration vérifiée : toutes les collections sont identiques");
'

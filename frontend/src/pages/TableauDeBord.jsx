import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import Entete from "../components/Entete";

const STATUTS = ["À faire", "En cours", "En validation", "Terminé"];

export default function TableauDeBord() {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    api
      .get("/dashboard")
      .then((res) => setDonnees(res.data))
      .catch((err) => setErreur(err.response?.data?.message || "Impossible de charger le tableau de bord"));
  }, []);

  if (!donnees) {
    return (
      <div className="app-fond">
        <Entete />
        <main className="contenu">
          {erreur ? <p className="erreur">{erreur}</p> : <p className="vide">Chargement...</p>}
        </main>
      </div>
    );
  }

  const nombreParStatut = (ligne, statut) => ligne.repartition.find((r) => r.statut === statut)?.nombre || 0;

  return (
    <div className="app-fond">
      <Entete />
      <main className="contenu contenu-large">
        <div className="contenu-tete">
          <h1>Tableau de bord</h1>
        </div>

        <section className="bloc">
          <h2>Tickets par statut et par projet</h2>
          <div className="defilement">
            <table className="tableau-simple">
              <thead>
                <tr>
                  <th>Projet</th>
                  {STATUTS.map((s) => (
                    <th key={s}>{s}</th>
                  ))}
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {donnees.d1.map((ligne) => (
                  <tr key={ligne._id}>
                    <td>
                      <Link to={`/projets/${ligne._id}`}>{ligne.projet}</Link>
                    </td>
                    {STATUTS.map((s) => (
                      <td key={s}>{nombreParStatut(ligne, s)}</td>
                    ))}
                    <td>
                      <strong>{ligne.total}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bloc">
          <h2>Tickets en retard</h2>
          {donnees.d2.length === 0 && <p className="vide">Aucun ticket en retard.</p>}
          <ul className="liste-retard">
            {donnees.d2.map((t) => (
              <li key={t._id}>
                <Link to={`/tickets/${t._id}`}>{t.titre}</Link>
                <span className="ligne-info"> — {t.projet}</span>
                <strong className="date-retard"> {t.joursRetard} jour(s) de retard</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="bloc">
          <h2>Charge de travail</h2>
          <table className="tableau-simple">
            <thead>
              <tr>
                <th>Personne</th>
                <th>Tickets non terminés</th>
              </tr>
            </thead>
            <tbody>
              {donnees.d3.map((p) => (
                <tr key={p._id}>
                  <td>
                    {p.prenom} {p.nom}
                  </td>
                  <td>{p.nombre}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="bloc">
          <h2>Les 3 tickets les plus commentés</h2>
          <ol className="liste-simple">
            {donnees.d4.map((t) => (
              <li key={t._id}>
                <Link to={`/tickets/${t._id}`}>{t.titre}</Link>
                <span className="ligne-info">
                  {" "}
                  — {t.projet} · {t.commentaires} commentaire(s)
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="bloc">
          <h2>Avancement des projets</h2>
          {donnees.d5.map((p) => (
            <div key={p._id} className="avancement">
              <div className="avancement-tete">
                <Link to={`/projets/${p._id}`}>{p.projet}</Link>
                <span>
                  {p.pourcentage} % ({p.termines}/{p.total})
                </span>
              </div>
              <div className="barre">
                <div className="barre-remplie" style={{ width: `${p.pourcentage}%` }} />
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

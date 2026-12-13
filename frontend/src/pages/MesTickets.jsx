import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import Entete from "../components/Entete";

const formaterDate = (valeur) =>
  new Date(valeur).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

export default function MesTickets() {
  const [tickets, setTickets] = useState([]);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    api
      .get("/tickets/mes-tickets")
      .then((res) => setTickets(res.data))
      .catch((err) => setErreur(err.response?.data?.message || "Impossible de charger vos tickets"))
      .finally(() => setChargement(false));
  }, []);

  return (
    <div className="app-fond">
      <Entete />
      <main className="contenu">
        <div className="contenu-tete">
          <h1>Mes tickets</h1>
        </div>
        {erreur && <p className="erreur">{erreur}</p>}
        {chargement && <p className="vide">Chargement...</p>}
        {!chargement && tickets.length === 0 && <p className="vide">Aucun ticket en cours ne vous est assigné.</p>}
        <div className="liste-lignes">
          {tickets.map((t) => {
            const enRetard = new Date(t.dateEstimation) < new Date();
            return (
              <Link key={t._id} to={`/tickets/${t._id}`} className="ligne-ticket">
                <div>
                  <strong>{t.titre}</strong>
                  <p className="ligne-info">{t.projetTitre}</p>
                </div>
                <div className="ligne-droite">
                  <span className={`badge statut-${t.statut.replace(/\s/g, "-")}`}>{t.statut}</span>
                  <span className={enRetard ? "date-retard" : "ligne-info"}>
                    {enRetard ? "En retard · " : "Prévu le "}
                    {formaterDate(t.dateEstimation)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}

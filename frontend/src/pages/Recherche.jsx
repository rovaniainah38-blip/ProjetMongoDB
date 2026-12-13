import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/api";
import Entete from "../components/Entete";

export default function Recherche() {
  const [parametres] = useSearchParams();
  const terme = parametres.get("q") || "";
  const [resultats, setResultats] = useState([]);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    setChargement(true);
    setErreur("");
    api
      .get("/tickets/recherche", { params: { q: terme } })
      .then((res) => setResultats(res.data))
      .catch((err) => {
        setResultats([]);
        setErreur(err.response?.data?.message || "Recherche impossible");
      })
      .finally(() => setChargement(false));
  }, [terme]);

  return (
    <div className="app-fond">
      <Entete />
      <main className="contenu">
        <div className="contenu-tete">
          <h1>Recherche : « {terme} »</h1>
        </div>
        {erreur && <p className="erreur">{erreur}</p>}
        {chargement && <p className="vide">Recherche en cours...</p>}
        {!chargement && !erreur && resultats.length === 0 && <p className="vide">Aucun ticket trouvé.</p>}
        <div className="liste-lignes">
          {resultats.map((t) => (
            <Link key={t._id} to={`/tickets/${t._id}`} className="ligne-ticket">
              <div>
                <strong>{t.titre}</strong>
                <p className="ligne-info">{t.projetTitre}</p>
                <p className="ligne-info">{t.description}</p>
              </div>
              <div className="ligne-droite">
                <span className={`badge statut-${t.statut.replace(/\s/g, "-")}`}>{t.statut}</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Entete from "../components/Entete";
import ModalProjet from "../components/ModalProjet";

const ROLES = {
  owner: "Propriétaire",
  admin: "Administrateur",
  team: "Équipe",
};

export default function Projets() {
  const navigate = useNavigate();
  const [projets, setProjets] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [modalOuvert, setModalOuvert] = useState(false);
  const [projetEdite, setProjetEdite] = useState(null);

  const charger = async () => {
    try {
      const { data } = await api.get("/projects");
      setProjets(data);
    } catch (err) {
      setErreur(err.response?.data?.message || "Impossible de charger les projets");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    charger();
  }, []);

  const ouvrirCreation = () => {
    setProjetEdite(null);
    setModalOuvert(true);
  };

  const ouvrirEdition = (e, projet) => {
    e.stopPropagation();
    setProjetEdite(projet);
    setModalOuvert(true);
  };

  const fermer = () => {
    setModalOuvert(false);
    setProjetEdite(null);
  };

  const apresEnregistrement = () => {
    fermer();
    charger();
  };

  const supprimer = async (e, projet) => {
    e.stopPropagation();
    const ok = window.confirm(
      `Supprimer le projet « ${projet.titre} » ? Ses tickets et commentaires seront aussi supprimés.`
    );
    if (!ok) return;
    try {
      await api.delete(`/projects/${projet._id}`);
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Suppression impossible");
    }
  };

  return (
    <div className="app-fond">
      <Entete />
      <main className="contenu">
        <div className="contenu-tete">
          <h1>Mes projets</h1>
          <button className="btn" onClick={ouvrirCreation}>
            + Nouveau projet
          </button>
        </div>

        {erreur && <p className="erreur">{erreur}</p>}

        {chargement ? (
          <p className="vide">Chargement...</p>
        ) : projets.length === 0 ? (
          <p className="vide">
            Aucun projet pour le moment. Créez votre premier projet.
          </p>
        ) : (
          <div className="grille-projets">
            {projets.map((p) => (
              <div
                key={p._id}
                className="carte-projet"
                onClick={() => navigate(`/projets/${p._id}`)}
              >
                <div className="carte-haut">
                  <h3>{p.titre}</h3>
                  <span className={`badge statut-${p.statut}`}>{p.statut}</span>
                </div>
                <p className="carte-description">{p.description}</p>
                <div className="carte-bas">
                  <span className="badge badge-role">{ROLES[p.myRole]}</span>
                  <div className="carte-actions">
                    {(p.myRole === "owner" || p.myRole === "admin") && (
                      <button
                        className="btn btn-petit btn-secondaire"
                        onClick={(e) => ouvrirEdition(e, p)}
                      >
                        Modifier
                      </button>
                    )}
                    {p.myRole === "owner" && (
                      <button
                        className="btn btn-petit btn-danger"
                        onClick={(e) => supprimer(e, p)}
                      >
                        Supprimer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {modalOuvert && (
        <ModalProjet
          projet={projetEdite}
          onFermer={fermer}
          onEnregistre={apresEnregistrement}
        />
      )}
    </div>
  );
}
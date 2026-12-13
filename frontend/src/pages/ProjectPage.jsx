import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import Entete from "../components/Entete";
import ModalTicket from "../components/ModalTicket";
import PanneauMembres from "../components/PanneauMembres";

const STATUTS = ["À faire", "En cours", "En validation", "Terminé"];

const formaterDate = (valeur) =>
  new Date(valeur).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function PageProjet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const [projet, setProjet] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [resume, setResume] = useState(null);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(true);
  const [modalTicket, setModalTicket] = useState(false);
  const [ticketEdite, setTicketEdite] = useState(null);
  const [panneauMembres, setPanneauMembres] = useState(false);

  const charger = useCallback(async () => {
    try {
      const [p, t, r] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tickets?project=${id}`),
        api.get(`/projects/${id}/dashboard`),
      ]);
      setProjet(p.data);
      setTickets(t.data);
      setResume(r.data);
      setErreur("");
    } catch (err) {
      setErreur(err.response?.data?.message || "Impossible de charger le projet");
    } finally {
      setChargement(false);
    }
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  const ouvrirCreation = () => {
    setTicketEdite(null);
    setModalTicket(true);
  };

  const ouvrirEdition = (e, ticket) => {
    e.stopPropagation();
    setTicketEdite(ticket);
    setModalTicket(true);
  };

  const fermerModal = () => {
    setModalTicket(false);
    setTicketEdite(null);
  };

  const apresEnregistrement = () => {
    fermerModal();
    charger();
  };

  const changerStatut = async (ticket, statut) => {
    try {
      await api.put(`/tickets/${ticket._id}`, { statut });
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Modification impossible");
    }
  };

  const supprimer = async (e, ticket) => {
    e.stopPropagation();
    if (!window.confirm(`Supprimer le ticket « ${ticket.titre} » ?`)) return;
    try {
      await api.delete(`/tickets/${ticket._id}`);
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Suppression impossible");
    }
  };

  if (chargement) {
    return (
      <div className="app-fond">
        <Entete />
        <p className="vide">Chargement...</p>
      </div>
    );
  }

  if (!projet) {
    return (
      <div className="app-fond">
        <Entete />
        <main className="contenu">
          {erreur && <p className="erreur">{erreur}</p>}
          <Link to="/" className="retour">
            ← Retour aux projets
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="app-fond">
      <Entete />
      <main className="contenu contenu-large">
        <Link to="/" className="retour">
          ← Retour aux projets
        </Link>

        <div className="contenu-tete">
          <div>
            <h1>
              {projet.titre}{" "}
              <span className={`badge statut-${projet.statut}`}>
                {projet.statut}
              </span>
            </h1>
            <p className="projet-description">{projet.description}</p>
          </div>
          <div className="groupe-boutons">
            <button
              className="btn btn-secondaire"
              onClick={() => setPanneauMembres(true)}
            >
              Membres ({1 + projet.admins.length + projet.teams.length})
            </button>
            <button className="btn" onClick={ouvrirCreation}>
              + Nouveau ticket
            </button>
          </div>
        </div>

        {erreur && <p className="erreur">{erreur}</p>}

        {resume && (
          <div className="resume-projet">
            {STATUTS.map((s) => (
              <span key={s}>
                {s} : {resume.repartition.find((r) => r.statut === s)?.nombre || 0}
              </span>
            ))}
            <span className={resume.enRetard.length > 0 ? "alerte" : ""}>
              En retard : {resume.enRetard.length}
            </span>
            <span>Sans personne assignée : {resume.sansAssignes}</span>
          </div>
        )}

        <div className="tableau">
          {STATUTS.map((statut) => {
            const liste = tickets.filter((t) => t.statut === statut);
            return (
              <div key={statut} className="colonne">
                <div className="colonne-tete">
                  <h3>{statut}</h3>
                  <span className="compteur">{liste.length}</span>
                </div>

                {liste.length === 0 && <p className="colonne-vide">Aucun ticket</p>}

                {liste.map((t) => (
                  <div
                    key={t._id}
                    className="ticket"
                    onClick={() => navigate(`/tickets/${t._id}`)}
                  >
                    <h4>{t.titre}</h4>
                    <p className="ticket-date">
                      Prévu le {formaterDate(t.dateEstimation)}
                    </p>

                    <div className="ticket-assignes">
                      {t.assignees.length === 0 ? (
                        <span className="non-assigne">Non assigné</span>
                      ) : (
                        t.assignees.map((a) => (
                          <span
                            key={a._id}
                            className="avatar"
                            title={`${a.prenom} ${a.nom}`}
                          >
                            {a.prenom[0]}
                            {a.nom[0]}
                          </span>
                        ))
                      )}
                    </div>

                    <select
                      className="select-statut"
                      value={t.statut}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => changerStatut(t, e.target.value)}
                    >
                      {STATUTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <div className="ticket-actions">
                      <button
                        className="btn btn-petit btn-secondaire"
                        onClick={(e) => ouvrirEdition(e, t)}
                      >
                        Modifier
                      </button>
                      {t.creator._id === utilisateur.id && (
                        <button
                          className="btn btn-petit btn-danger"
                          onClick={(e) => supprimer(e, t)}
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </main>

      {modalTicket && (
        <ModalTicket
          projet={projet}
          ticket={ticketEdite}
          onFermer={fermerModal}
          onEnregistre={apresEnregistrement}
        />
      )}

      {panneauMembres && (
        <PanneauMembres
          projet={projet}
          onFermer={() => setPanneauMembres(false)}
          onChange={charger}
        />
      )}
    </div>
  );
}
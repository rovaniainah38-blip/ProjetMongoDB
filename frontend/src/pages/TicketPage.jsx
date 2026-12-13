import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import Entete from "../components/Entete";
import ModalTicket from "../components/ModalTicket";

const STATUTS = ["À faire", "En cours", "En validation", "Terminé"];

const formaterDate = (valeur) =>
  new Date(valeur).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

const formaterDateHeure = (valeur) =>
  new Date(valeur).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function PageTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [projet, setProjet] = useState(null);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(true);
  const [modal, setModal] = useState(false);
  const [nouveau, setNouveau] = useState("");
  const [idEdite, setIdEdite] = useState(null);
  const [texteEdite, setTexteEdite] = useState("");

  const charger = useCallback(async () => {
    try {
      const { data } = await api.get(`/tickets/${id}`);
      const reponse = await api.get(`/projects/${data.project}`);
      setTicket(data);
      setProjet(reponse.data);
      setErreur("");
    } catch (err) {
      setErreur(err.response?.data?.message || "Impossible de charger le ticket");
    } finally {
      setChargement(false);
    }
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  const changerStatut = async (statut) => {
    try {
      await api.put(`/tickets/${id}`, { statut });
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Modification impossible");
    }
  };

  const supprimerTicket = async () => {
    if (!window.confirm(`Supprimer le ticket « ${ticket.titre} » ?`)) return;
    try {
      await api.delete(`/tickets/${id}`);
      navigate(`/projets/${projet._id}`);
    } catch (err) {
      setErreur(err.response?.data?.message || "Suppression impossible");
    }
  };

  const ajouterCommentaire = async (e) => {
    e.preventDefault();
    if (!nouveau.trim()) return;
    try {
      await api.post("/comments", { ticket: id, contenu: nouveau });
      setNouveau("");
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Ajout impossible");
    }
  };

  const commencerEdition = (commentaire) => {
    setIdEdite(commentaire._id);
    setTexteEdite(commentaire.contenu);
  };

  const annulerEdition = () => {
    setIdEdite(null);
    setTexteEdite("");
  };

  const enregistrerEdition = async (e) => {
    e.preventDefault();
    if (!texteEdite.trim()) return;
    try {
      await api.put(`/comments/${idEdite}`, { contenu: texteEdite });
      annulerEdition();
      charger();
    } catch (err) {
      setErreur(err.response?.data?.message || "Modification impossible");
    }
  };

  const supprimerCommentaire = async (commentaire) => {
    if (!window.confirm("Supprimer ce commentaire ?")) return;
    try {
      await api.delete(`/comments/${commentaire._id}`);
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

  if (!ticket || !projet) {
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

  const estCreateur = ticket.creator._id === utilisateur.id;

  return (
    <div className="app-fond">
      <Entete />
      <main className="contenu">
        <Link to={`/projets/${projet._id}`} className="retour">
          ← Retour au projet « {projet.titre} »
        </Link>

        {erreur && <p className="erreur">{erreur}</p>}

        <div className="ticket-detail">
          <div className="ticket-detail-tete">
            <h1>{ticket.titre}</h1>
            <div className="groupe-boutons">
              <button
                className="btn btn-secondaire"
                onClick={() => setModal(true)}
              >
                Modifier
              </button>
              {estCreateur && (
                <button className="btn btn-danger" onClick={supprimerTicket}>
                  Supprimer
                </button>
              )}
            </div>
          </div>

          <p className="ticket-detail-description">{ticket.description}</p>

          <div className="infos-ticket">
            <div className="info">
              <span className="info-label">Statut</span>
              <select
                className="select-statut"
                value={ticket.statut}
                onChange={(e) => changerStatut(e.target.value)}
              >
                {STATUTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="info">
              <span className="info-label">Date d'estimation</span>
              <span>{formaterDate(ticket.dateEstimation)}</span>
            </div>

            <div className="info">
              <span className="info-label">Créé par</span>
              <span>
                {ticket.creator.prenom} {ticket.creator.nom}
              </span>
            </div>

            <div className="info">
              <span className="info-label">Assigné à</span>
              <div className="ticket-assignes">
                {ticket.assignees.length === 0 ? (
                  <span className="non-assigne">Non assigné</span>
                ) : (
                  ticket.assignees.map((a) => (
                    <span key={a._id} className="personne">
                      <span className="avatar">
                        {a.prenom[0]}
                        {a.nom[0]}
                      </span>
                      {a.prenom} {a.nom}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <section className="commentaires">
          <h2>Commentaires ({ticket.comments.length})</h2>

          <form className="form-commentaire" onSubmit={ajouterCommentaire}>
            <textarea
              rows="3"
              placeholder="Écrire un commentaire..."
              value={nouveau}
              onChange={(e) => setNouveau(e.target.value)}
            />
            <button type="submit" className="btn">
              Commenter
            </button>
          </form>

          {ticket.comments.length === 0 && (
            <p className="vide">Aucun commentaire pour le moment.</p>
          )}

          {ticket.comments.map((c) => (
            <div key={c._id} className="commentaire">
              <span className="avatar avatar-grand">
                {c.author.prenom[0]}
                {c.author.nom[0]}
              </span>
              <div className="commentaire-corps">
                <div className="commentaire-tete">
                  <strong>
                    {c.author.prenom} {c.author.nom}
                  </strong>
                  <span className="commentaire-date">
                    {formaterDateHeure(c.createdAt)}
                    {c.updatedAt !== c.createdAt && " (modifié)"}
                  </span>
                </div>

                {idEdite === c._id ? (
                  <form onSubmit={enregistrerEdition}>
                    <textarea
                      rows="3"
                      value={texteEdite}
                      onChange={(e) => setTexteEdite(e.target.value)}
                    />
                    <div className="commentaire-actions">
                      <button type="submit" className="btn btn-petit">
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        className="btn btn-petit btn-secondaire"
                        onClick={annulerEdition}
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="commentaire-texte">{c.contenu}</p>
                    {c.author._id === utilisateur.id && (
                      <div className="commentaire-actions">
                        <button
                          className="btn btn-petit btn-secondaire"
                          onClick={() => commencerEdition(c)}
                        >
                          Modifier
                        </button>
                        <button
                          className="btn btn-petit btn-danger"
                          onClick={() => supprimerCommentaire(c)}
                        >
                          Supprimer
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </section>
      </main>

      {modal && (
        <ModalTicket
          projet={projet}
          ticket={ticket}
          onFermer={() => setModal(false)}
          onEnregistre={() => {
            setModal(false);
            charger();
          }}
        />
      )}
    </div>
  );
}
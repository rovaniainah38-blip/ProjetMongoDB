import { useState } from "react";
import api from "../api/api";

const STATUTS = ["À faire", "En cours", "En validation", "Terminé"];

export default function ModalTicket({ projet, ticket, onFermer, onEnregistre }) {
  const membres = [projet.owner, ...projet.admins, ...projet.teams];

  const [titre, setTitre] = useState(ticket?.titre || "");
  const [description, setDescription] = useState(ticket?.description || "");
  const [statut, setStatut] = useState(ticket?.statut || "À faire");
  const [dateEstimation, setDateEstimation] = useState(
    ticket?.dateEstimation ? ticket.dateEstimation.slice(0, 10) : ""
  );
  const [assignees, setAssignees] = useState(
    ticket ? ticket.assignees.map((a) => a._id) : []
  );
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const basculer = (id) =>
    setAssignees((actuel) =>
      actuel.includes(id) ? actuel.filter((x) => x !== id) : [...actuel, id]
    );

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur("");
    setEnvoi(true);
    try {
      const donnees = { titre, description, statut, dateEstimation, assignees };
      if (ticket) {
        await api.put(`/tickets/${ticket._id}`, donnees);
      } else {
        await api.post("/tickets", { ...donnees, project: projet._id });
      }
      onEnregistre();
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
      setEnvoi(false);
    }
  };

  return (
    <div className="modal-fond" onClick={onFermer}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={envoyer}
      >
        <h2>{ticket ? "Modifier le ticket" : "Nouveau ticket"}</h2>
        {erreur && <p className="erreur">{erreur}</p>}

        <label>Titre</label>
        <input value={titre} onChange={(e) => setTitre(e.target.value)} required />

        <label>Description</label>
        <textarea
          rows="3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <label>Statut</label>
        <select value={statut} onChange={(e) => setStatut(e.target.value)}>
          {STATUTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <label>Date d'estimation</label>
        <input
          type="date"
          value={dateEstimation}
          onChange={(e) => setDateEstimation(e.target.value)}
          required
        />

        <label>Assigné à</label>
        <div className="liste-membres">
          {membres.map((m) => (
            <label key={m._id} className="case-membre">
              <input
                type="checkbox"
                checked={assignees.includes(m._id)}
                onChange={() => basculer(m._id)}
              />
              {m.prenom} {m.nom}
            </label>
          ))}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondaire" onClick={onFermer}>
            Annuler
          </button>
          <button type="submit" className="btn" disabled={envoi}>
            {envoi ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}
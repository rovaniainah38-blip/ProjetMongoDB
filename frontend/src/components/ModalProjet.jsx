import { useState } from "react";
import api from "../api/api";

export default function ModalProjet({ projet, onFermer, onEnregistre }) {
  const [titre, setTitre] = useState(projet?.titre || "");
  const [description, setDescription] = useState(projet?.description || "");
  const [statut, setStatut] = useState(projet?.statut || "Actif");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur("");
    setEnvoi(true);
    try {
      const donnees = { titre, description, statut };
      if (projet) {
        await api.put(`/projects/${projet._id}`, donnees);
      } else {
        await api.post("/projects", donnees);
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
        <h2>{projet ? "Modifier le projet" : "Nouveau projet"}</h2>
        {erreur && <p className="erreur">{erreur}</p>}

        <label>Titre</label>
        <input
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          required
        />

        <label>Description</label>
        <textarea
          rows="4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <label>Statut</label>
        <select value={statut} onChange={(e) => setStatut(e.target.value)}>
          <option value="Actif">Actif</option>
          <option value="Inactif">Inactif</option>
          <option value="Archivé">Archivé</option>
        </select>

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
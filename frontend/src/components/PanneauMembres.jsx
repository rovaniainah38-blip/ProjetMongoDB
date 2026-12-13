import { useState } from "react";
import api from "../api/api";

export default function PanneauMembres({ projet, onFermer, onChange }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("team");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const estProprietaire = projet.myRole === "owner";
  const peutGerer = projet.myRole === "owner" || projet.myRole === "admin";

  const ajouter = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");
    try {
      const chemin = role === "admin" ? "admins" : "teams";
      const { data } = await api.post(`/projects/${projet._id}/${chemin}`, {
        email,
      });
      setMessage(data.message);
      setEmail("");
      onChange();
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    }
  };

  const retirer = async (chemin, userId) => {
    setErreur("");
    setMessage("");
    try {
      await api.delete(`/projects/${projet._id}/${chemin}/${userId}`);
      onChange();
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    }
  };

  const Ligne = ({ membre, etiquette, chemin, retirable }) => (
    <div className="ligne-membre">
      <div>
        <strong>
          {membre.prenom} {membre.nom}
        </strong>
        <span className="email-membre">{membre.email}</span>
      </div>
      <div className="ligne-membre-droite">
        <span className="badge badge-role">{etiquette}</span>
        {retirable && (
          <button
            className="btn btn-petit btn-danger"
            onClick={() => retirer(chemin, membre._id)}
          >
            Retirer
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="modal-fond" onClick={onFermer}>
      <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
        <h2>Membres du projet</h2>
        {erreur && <p className="erreur">{erreur}</p>}
        {message && <p className="succes">{message}</p>}

        <Ligne membre={projet.owner} etiquette="Propriétaire" />
        {projet.admins.map((m) => (
          <Ligne
            key={m._id}
            membre={m}
            etiquette="Administrateur"
            chemin="admins"
            retirable={estProprietaire}
          />
        ))}
        {projet.teams.map((m) => (
          <Ligne
            key={m._id}
            membre={m}
            etiquette="Équipe"
            chemin="teams"
            retirable={peutGerer}
          />
        ))}

        {peutGerer && (
          <form onSubmit={ajouter} className="form-ajout">
            <label>Ajouter un membre (email d'un compte existant)</label>
            <input
              type="email"
              placeholder="email@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="team">Équipe</option>
              {estProprietaire && <option value="admin">Administrateur</option>}
            </select>
            <button type="submit" className="btn">
              Ajouter
            </button>
          </form>
        )}

        <div className="modal-actions">
          <button className="btn btn-secondaire" onClick={onFermer}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
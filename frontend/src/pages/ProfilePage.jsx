import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import Entete from "../components/Entete";

export default function PageProfil() {
  const { utilisateur, setUtilisateur } = useAuth();
  const [formulaire, setFormulaire] = useState({
    nom: utilisateur.nom,
    prenom: utilisateur.prenom,
    telephone: utilisateur.telephone,
    email: utilisateur.email,
    password: "",
  });
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const changer = (e) =>
    setFormulaire({ ...formulaire, [e.target.name]: e.target.value });

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");

    if (formulaire.password && formulaire.password.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    const donnees = {
      nom: formulaire.nom,
      prenom: formulaire.prenom,
      telephone: formulaire.telephone,
      email: formulaire.email,
    };
    if (formulaire.password) donnees.password = formulaire.password;

    setEnvoi(true);
    try {
      const { data } = await api.put("/auth/profile", donnees);
      setUtilisateur(data);
      setFormulaire({ ...formulaire, password: "" });
      setMessage("Profil mis à jour");
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <div className="app-fond">
      <Entete />
      <main className="contenu contenu-etroit">
        <Link to="/" className="retour">
          ← Retour aux projets
        </Link>
        <h1 className="titre-page">Mon profil</h1>

        <form className="carte-profil" onSubmit={envoyer}>
          {erreur && <p className="erreur">{erreur}</p>}
          {message && <p className="succes">{message}</p>}

          <div className="ligne-champs">
            <div>
              <label>Nom</label>
              <input
                name="nom"
                value={formulaire.nom}
                onChange={changer}
                required
              />
            </div>
            <div>
              <label>Prénom</label>
              <input
                name="prenom"
                value={formulaire.prenom}
                onChange={changer}
                required
              />
            </div>
          </div>

          <label>Téléphone (034 12 345 67)</label>
          <input
            name="telephone"
            type="tel"
            value={formulaire.telephone}
            onChange={changer}
            required
          />

          <label>Email</label>
          <input
            name="email"
            type="email"
            value={formulaire.email}
            onChange={changer}
            required
          />

          <label>Nouveau mot de passe (laisser vide pour ne pas changer)</label>
          <input
            name="password"
            type="password"
            value={formulaire.password}
            onChange={changer}
            autoComplete="new-password"
          />

          <div className="modal-actions">
            <button type="submit" className="btn" disabled={envoi}>
              {envoi ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
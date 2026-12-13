import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import Champ from "../components/Champ";

export default function Inscription() {
  const { inscription } = useAuth();
  const navigate = useNavigate();
  const [formulaire, setFormulaire] = useState({
    nom: "",
    prenom: "",
    telephone: "",
    email: "",
    password: "",
    confirmation: "",
  });
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const changer = (e) =>
    setFormulaire({ ...formulaire, [e.target.name]: e.target.value });

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur("");

    if (formulaire.password.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    if (formulaire.password !== formulaire.confirmation) {
      setErreur("Les mots de passe ne correspondent pas");
      return;
    }

    setEnvoi(true);
    try {
      const { confirmation, ...donnees } = formulaire;
      await inscription(donnees);
      navigate("/");
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur d'inscription");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="auth-titre">Créer un compte</h1>
      <p className="auth-sous">
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>

      <form onSubmit={envoyer}>
        {erreur && <p className="erreur">{erreur}</p>}
        <div className="ligne-champs">
          <Champ label="Nom" name="nom" valeur={formulaire.nom} onChange={changer} autoComplete="family-name" />
          <Champ label="Prénom" name="prenom" valeur={formulaire.prenom} onChange={changer} autoComplete="given-name" />
        </div>
        <Champ label="Téléphone (034 12 345 67)" name="telephone" type="tel" valeur={formulaire.telephone} onChange={changer} autoComplete="tel" />
        <Champ label="Email" name="email" type="email" valeur={formulaire.email} onChange={changer} autoComplete="email" />
        <Champ label="Mot de passe" name="password" type="password" valeur={formulaire.password} onChange={changer} autoComplete="new-password" />
        <Champ label="Confirmer le mot de passe" name="confirmation" type="password" valeur={formulaire.confirmation} onChange={changer} autoComplete="new-password" />

        <div className="actions">
          <button type="submit" className="bouton-principal" disabled={envoi}>
            {envoi ? "Création..." : "S'inscrire"}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
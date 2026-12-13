import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import AuthLayout from "../components/AuthLayout";
import Champ from "../components/Champ";

export default function NouveauMotDePasse() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur("");

    if (motDePasse.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    if (motDePasse !== confirmation) {
      setErreur("Les mots de passe ne correspondent pas");
      return;
    }

    setEnvoi(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, {
        password: motDePasse,
      });
      setMessage(data.message);
      setTimeout(() => navigate("/login"), 1800);
    } catch (err) {
      setErreur(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="auth-titre">Nouveau mot de passe</h1>
      <p className="auth-sous">
        Retour à la <Link to="/login">connexion</Link>
      </p>

      <form onSubmit={envoyer}>
        {erreur && <p className="erreur">{erreur}</p>}
        {message && <p className="succes">{message}</p>}
        <Champ
          label="Nouveau mot de passe"
          name="password"
          type="password"
          valeur={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          autoComplete="new-password"
        />
        <Champ
          label="Confirmer le mot de passe"
          name="confirmation"
          type="password"
          valeur={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          autoComplete="new-password"
        />
        <div className="actions">
          <button type="submit" className="bouton-principal" disabled={envoi}>
            {envoi ? "Enregistrement..." : "Modifier"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
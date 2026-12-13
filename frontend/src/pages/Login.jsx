import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import Champ from "../components/Champ";

export default function Connexion() {
  const { connexion } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const envoyer = async (e) => {
    e.preventDefault();
    setErreur("");
    setEnvoi(true);
    try {
      await connexion(email, motDePasse);
      navigate("/");
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur de connexion");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="auth-titre">Connexion</h1>
      <p className="auth-sous">
        Pas encore de compte ? <Link to="/register">S'inscrire</Link>
      </p>

      <form onSubmit={envoyer}>
        {erreur && <p className="erreur">{erreur}</p>}
        <Champ
          label="Email"
          name="email"
          type="email"
          valeur={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <Champ
          label="Mot de passe"
          name="password"
          type="password"
          valeur={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          autoComplete="current-password"
        />
        <Link to="/forgot-password" className="oublie">
          MOT DE PASSE OUBLIÉ ?
        </Link>

        <div className="actions">
          <button type="submit" className="bouton-principal" disabled={envoi}>
            {envoi ? "Connexion..." : "Se connecter"}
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
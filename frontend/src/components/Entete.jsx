import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Entete() {
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");

  const rechercher = (e) => {
    e.preventDefault();
    if (recherche.trim()) navigate(`/recherche?q=${encodeURIComponent(recherche.trim())}`);
  };

  return (
    <header className="entete">
      <Link to="/" className="entete-logo">
        <span className="pastille">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="5" height="16" rx="1.5" fill="#fff" />
            <rect x="9.5" y="4" width="5" height="10" rx="1.5" fill="#fff" opacity="0.85" />
            <rect x="16" y="4" width="5" height="13" rx="1.5" fill="#fff" opacity="0.65" />
          </svg>
        </span>
        TaskFlow
      </Link>
      <nav className="entete-nav">
        <NavLink to="/" end>
          Projets
        </NavLink>
        <NavLink to="/mes-tickets">Mes tickets</NavLink>
        <NavLink to="/tableau-de-bord">Tableau de bord</NavLink>
      </nav>
      <form className="entete-recherche" onSubmit={rechercher}>
        <input
          type="search"
          placeholder="Rechercher un ticket"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </form>
      <div className="entete-droite">
        <Link to="/profil" className="entete-nom">
          {utilisateur.prenom} {utilisateur.nom}
        </Link>
        <button className="btn btn-secondaire" onClick={deconnexion}>
          Déconnexion
        </button>
      </div>
    </header>
  );
}
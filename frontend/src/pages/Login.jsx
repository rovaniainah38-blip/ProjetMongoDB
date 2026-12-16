import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ETOILES = [
  [341, 87, 1.1, 0.38],
  [529, 119, 0.7, 0.61],
  [589, 73, 1.7, 0.73],
  [236, 33, 1.3, 0.43],
  [583, 427, 1.5, 0.41],
  [739, 42, 1.3, 0.72],
  [486, 309, 1.7, 0.57],
  [93, 304, 1.0, 0.65],
  [84, 70, 1.3, 0.45],
  [694, 49, 1.5, 0.69],
  [603, 418, 1.2, 0.85],
  [758, 369, 1.0, 0.7],
  [694, 187, 0.7, 0.63],
  [304, 76, 1.5, 0.59],
  [294, 80, 1.6, 0.87],
  [399, 128, 0.9, 0.46],
  [613, 103, 1.0, 0.35],
  [138, 363, 1.6, 0.92],
  [706, 418, 1.3, 0.59],
  [205, 44, 1.8, 0.61],
  [590, 87, 1.3, 0.92],
  [395, 86, 1.4, 0.92],
  [509, 248, 1.2, 0.54]
];

export default function Connexion() {
  const { connexion } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [visible, setVisible] = useState(false);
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
    <div className="login-page">
      <section className="login-visuel">
        <svg
          className="login-scene"
          aria-hidden="true"
          viewBox="0 0 800 1000"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--svg-ciel-1)" />
              <stop offset="0.55" stopColor="var(--svg-ciel-2)" />
              <stop offset="1" stopColor="var(--svg-ciel-3)" />
            </linearGradient>
            <linearGradient id="lac" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--svg-lac-1)" />
              <stop offset="0.35" stopColor="var(--svg-lac-2)" />
              <stop offset="1" stopColor="var(--svg-lac-3)" />
            </linearGradient>
            <linearGradient id="montDos" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--svg-mont1-1)" />
              <stop offset="1" stopColor="var(--svg-mont1-2)" />
            </linearGradient>
            <linearGradient id="montMilieu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--svg-mont2-1)" />
              <stop offset="1" stopColor="var(--svg-mont2-2)" />
            </linearGradient>
            <linearGradient id="montDevant" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--svg-mont3-1)" />
              <stop offset="1" stopColor="var(--svg-mont3-2)" />
            </linearGradient>
            <radialGradient id="lune" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#f3eeff" stopOpacity="0.95" />
              <stop offset="0.25" stopColor="#c4b5fd" stopOpacity="0.45" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="brume" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <filter id="flou" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
            <clipPath id="zoneLac">
              <rect x="0" y="600" width="800" height="400" />
            </clipPath>
          </defs>

          <rect width="800" height="1000" fill="url(#ciel)" />

          <g className="svg-astre-nuit">
            {ETOILES.map(([x, y, r, o]) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={r}
                fill="#ffffff"
                opacity={o}
              />
            ))}
            <circle cx="610" cy="175" r="150" fill="url(#lune)" />
            <circle cx="610" cy="175" r="26" fill="#f6f2ff" opacity="0.95" />
          </g>

          
          <polygon
            points="0,600 0,430 70,380 140,420 220,330 300,410 380,300 470,400 560,350 650,420 740,360 800,400 800,600"
            fill="url(#montDos)"
          />
          <polygon
            points="190,352 220,330 250,352 236,345 220,358 204,345"
            fill="#ffffff"
            opacity="0.55"
          />
          <polygon
            points="350,326 380,300 410,326 396,319 380,333 364,319"
            fill="#ffffff"
            opacity="0.55"
          />
          <polygon
            points="533,370 560,350 587,370 574,364 560,376 546,364"
            fill="#ffffff"
            opacity="0.55"
          />
          <polygon
            points="714,378 740,360 766,378 754,373 740,383 728,373"
            fill="#ffffff"
            opacity="0.55"
          />
          <polygon
            points="0,600 0,500 90,440 170,490 260,400 350,480 450,420 540,490 640,430 730,480 800,450 800,600"
            fill="url(#montMilieu)"
          />
          <polygon
            points="0,600 0,545 120,500 210,540 320,468 430,540 540,498 650,552 760,508 800,530 800,600"
            fill="url(#montDevant)"
          />

          
          <rect y="600" width="800" height="400" fill="url(#lac)" />
          <g clipPath="url(#zoneLac)" filter="url(#flou)" opacity="0.45">
            <g transform="translate(0,1200) scale(1,-1)">
              <polygon
                points="0,600 0,430 70,380 140,420 220,330 300,410 380,300 470,400 560,350 650,420 740,360 800,400 800,600"
                fill="url(#montDos)"
              />
              <polygon
                points="0,600 0,500 90,440 170,490 260,400 350,480 450,420 540,490 640,430 730,480 800,450 800,600"
                fill="url(#montMilieu)"
              />
              <polygon
                points="0,600 0,545 120,500 210,540 320,468 430,540 540,498 650,552 760,508 800,530 800,600"
                fill="url(#montDevant)"
              />
            </g>
          </g>
          <ellipse
            className="svg-astre-nuit"
            cx="610"
            cy="760"
            rx="22"
            ry="130"
            fill="#d9ccff"
            opacity="0.16"
            filter="url(#flou)"
          />
          <rect y="560" width="800" height="90" fill="url(#brume)" />
          <rect y="640" width="800" height="50" fill="url(#brume)" opacity="0.6" />
        </svg>

        <div className="login-marque-haut">
          <span className="login-logo-icone">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="4" width="5" height="16" rx="1.5" fill="#fff" />
              <rect
                x="9.5"
                y="4"
                width="5"
                height="10"
                rx="1.5"
                fill="#fff"
                opacity="0.85"
              />
              <rect
                x="16"
                y="4"
                width="5"
                height="13"
                rx="1.5"
                fill="#fff"
                opacity="0.65"
              />
            </svg>
          </span>
          <span className="login-logo-nom">FlowUAZ</span>
        </div>

        <div className="login-message">
          <p className="login-surtitre">Service informatique · UAZ</p>
          <h2 className="login-accroche">Gérez vos projets,</h2>
          <p className="login-slogan">
            Une plateforme collaborative pour organiser le travail de votre
            équipe
          </p>
        </div>
      </section>

      <section className="login-formulaire">
        <div className="login-carte">
          <h1 className="login-titre">Connexion</h1>

          <form onSubmit={envoyer}>
            {erreur && <p className="erreur">{erreur}</p>}

            <label className="login-label" htmlFor="email">
              Adresse email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="login-champ"
              placeholder="exemple@uaz.mg"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label className="login-label" htmlFor="password">
              Mot de passe
            </label>
            <div className="login-mdp">
              <input
                id="password"
                name="password"
                type={visible ? "text" : "password"}
                className="login-champ"
                placeholder="Votre mot de passe"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="login-oeil"
                onClick={() => setVisible(!visible)}
                aria-label={
                  visible
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
              >
                {visible ? (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 7 11 7a19.7 19.7 0 0 1-3.17 4.19" />
                    <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                )}
              </button>
            </div>

            <div className="login-options">
              <Link to="/forgot-password">Mot de passe oublié ?</Link>
            </div>

            <button type="submit" className="login-bouton" disabled={envoi}>
              {envoi ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <p className="login-pied">
            <Link to="/register">Créer un compte</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
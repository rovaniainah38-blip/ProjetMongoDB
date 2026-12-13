import { useState } from "react";

export default function Champ({
  label,
  name,
  type = "text",
  valeur,
  onChange,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);
  const estMotDePasse = type === "password";

  return (
    <div className="champ">
      <input
        id={name}
        name={name}
        type={estMotDePasse && visible ? "text" : type}
        value={valeur}
        onChange={onChange}
        placeholder=" "
        autoComplete={autoComplete}
        required
      />
      <label htmlFor={name}>{label}</label>
      {estMotDePasse && (
        <button
          type="button"
          className="oeil"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {visible ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 7 11 7a19.7 19.7 0 0 1-3.17 4.19" />
              <path d="M14.12 14.12A3 3 0 1 1 9.88 9.88" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
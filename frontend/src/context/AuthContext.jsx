import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setChargement(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUtilisateur(res.data))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setChargement(false));
  }, []);

  const connexion = async (email, motDePasse) => {
    const { data } = await api.post("/auth/login", {
      email,
      password: motDePasse,
    });
    localStorage.setItem("token", data.token);
    setUtilisateur(data.user);
  };

  const inscription = async (formulaire) => {
    const { data } = await api.post("/auth/register", formulaire);
    localStorage.setItem("token", data.token);
    setUtilisateur(data.user);
  };

  const deconnexion = () => {
    localStorage.removeItem("token");
    setUtilisateur(null);
  };

  return (
    <AuthContext.Provider
      value={{
        utilisateur,
        setUtilisateur,
        chargement,
        connexion,
        inscription,
        deconnexion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
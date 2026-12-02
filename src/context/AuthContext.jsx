/*import { createContext, useContext, useState } from 'react';
import { get } from '../services/db.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const id = localStorage.getItem('enspd_user');
    return id ? get().users.find((u) => u.id === id) || null : null;
  });
  const login = (identifiant, motDePasse) => {
    const id = identifiant.trim().toLowerCase();
    const u = get().users.find((x) => (x.matricule.toLowerCase() === id || x.email === id) && x.motDePasse === motDePasse);
    if (!u) return false;
    localStorage.setItem('enspd_user', u.id);
    setUser(u);
    return true;
  };
  const logout = () => { localStorage.removeItem('enspd_user'); setUser(null); };
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}*/
import { createContext, useContext, useState } from 'react';
import { get } from '../services/db.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [reel, setReel] = useState(() => {
    const id = localStorage.getItem('enspd_user');
    return id ? get().users.find((u) => u.id === id) || null : null;
  });
  // Identifiant de l'utilisateur dont l'administrateur consulte l'espace.
  const [vueId, setVueId] = useState(null);

  const login = (identifiant, motDePasse) => {
    const id = identifiant.trim().toLowerCase();
    const u = get().users.find((x) => (x.matricule.toLowerCase() === id || x.email === id) && x.motDePasse === motDePasse);
    if (!u) return false;
    localStorage.setItem('enspd_user', u.id);
    setVueId(null);
    setReel(u);
    return true;
  };
  const logout = () => { localStorage.removeItem('enspd_user'); setVueId(null); setReel(null); };

  // Seul un administrateur peut consulter l'espace d'un autre utilisateur.
  const voir = (id) => { if (reel?.role === 'admin') setVueId(id); };
  const vue = vueId ? get().users.find((u) => u.id === vueId) : null;

  return (
    <Ctx.Provider value={{ user: vue || reel, admin: vue ? reel : null, login, logout, voir }}>
      {children}
    </Ctx.Provider>
  );
}


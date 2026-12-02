import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, update, nomComplet, ilYA } from '../services/db.js';

const ESPACES = { etudiant: 'Espace Étudiant', enseignant: 'Espace Enseignant', admin: 'Espace Administrateur' };

export default function Topbar({ onMenu }) {
  const { user } = useAuth();
  const [ouvert, setOuvert] = useState(false);
  const notifs = get().notifications.filter((n) => n.userId === user.id).sort((a, b) => b.date.localeCompare(a.date));
  const nonLues = notifs.filter((n) => !n.lu).length;
  const basculer = () => {
    // À la fermeture, les notifications sont marquées comme lues.
    if (ouvert) update((d) => d.notifications.forEach((n) => { if (n.userId === user.id) n.lu = true; }));
    setOuvert(!ouvert);
  };
  return (
    <header className="topbar">
      <button className="burger" onClick={onMenu} aria-label="Menu">☰</button>
      <b className="espace">{ESPACES[user.role]}</b>
      <span className="avatar">{user.prenom[0]}{user.nom[0]}</span>
      <b className="qui">{nomComplet(user)}</b>
    </header>
  );
}

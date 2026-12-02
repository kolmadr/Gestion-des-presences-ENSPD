
import Utilisateurs from './pages/Utilisateurs.jsx';
import { nomComplet } from './services/db.js';
import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DashboardEtudiant from './pages/DashboardEtudiant.jsx';
import Historique from './pages/Historique.jsx';
import Justificatifs from './pages/Justificatifs.jsx';
import MesSignalements from './pages/MesSignalements.jsx';
import Profil from './pages/Profil.jsx';
import Appel from './pages/Appel.jsx';
import JustificationsEnseignant from './pages/JustificationsEnseignant.jsx';
import Validations from './pages/Validations.jsx';
import Signalements from './pages/Signalements.jsx';
import Placeholder from './pages/Placeholder.jsx';
import DashboardEnseignant from './pages/DashboardEnseignant.jsx';
import MesCours from './pages/MesCours.jsx';

const P = (titre) => () => <Placeholder titre={titre} />;
const dash = { key: 'dashboard', label: 'Dashboard', Page: Dashboard };

const ROUTES = {
  etudiant: [
    { key: 'dashboard', label: 'Tableau de bord', Page: DashboardEtudiant },
    { key: 'presences', label: 'Mes présences', Page: Historique },
    { key: 'justificatifs', label: 'Mes justificatifs', Page: Justificatifs },
    { key: 'signalements', label: 'Signalements', Page: MesSignalements },
    { key: 'profil', label: 'Mon profil', Page: Profil },
  ],
   enseignant: [
    { key: 'dashboard', label: 'Tableau de bord', Page: DashboardEnseignant },
    { key: 'cours', label: 'Mes Cours', Page: MesCours },
    { key: 'appel', label: 'Appel en cours', Page: Appel },
    { key: 'justifs', label: 'Justifications', Page: JustificationsEnseignant },
    { key: 'profil', label: 'Mon profil', Page: Profil },
  ],

  admin: [dash, { key: 'users', label: 'Utilisateurs', Page: Utilisateurs }, { key: 'peda', label: 'Pédagogie', Page: P('Filières, classes et cours') }, { key: 'valid', label: 'Validations', Page: Validations }, { key: 'signal', label: 'Signalements', Page: Signalements }],
};

export default function App() {
    const { user, admin, voir } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [menu, setMenu] = useState(() => window.innerWidth > 800);
  // On repart du tableau de bord à chaque changement d'utilisateur ou de vue.
  useEffect(() => { setPage('dashboard'); }, [user?.id]);

  /*const { user } = useAuth();
  const [page, setPage] = useState('dashboard');
  const [menu, setMenu] = useState(() => window.innerWidth > 800);
  useEffect(() => { if (!user) setPage('dashboard'); }, [user]);*/
  if (!user) return <Login />;
  const items = ROUTES[user.role];
  const { Page, key } = items.find((i) => i.key === page) || items[0];
  const aller = (k) => { setPage(k); if (window.innerWidth <= 800) setMenu(false); };
  return (
    <div className="layout">
      <Sidebar items={items} page={key} onNav={aller} ouvert={menu} />
      <div className={`voile ${menu ? 'visible' : ''}`} onClick={() => setMenu(false)} />
     <div className="contenu">
      {admin && (
          <div className="bandeau-vue">
            <span>Vous consultez l'espace de <b>{nomComplet(user)}</b> ({user.role === 'etudiant' ? 'étudiant' : 'enseignant'})</span>
            <button className="btn primary" onClick={() => voir(null)}>Retour à l'administration</button>
          </div>
        )}

        <Topbar onMenu={() => setMenu(!menu)} />
        <main><Page onNav={aller} /></main>
      </div>
    </div>
  );
}

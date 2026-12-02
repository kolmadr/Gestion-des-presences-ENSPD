
import '../pages/Login.css';
import Icone from './Icone.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { reset } from '../services/db.js';

const Icon = ({ children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Cap = (p) => <Icon {...p}><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></Icon>;

export default function Sidebar({ items, page, onNav, ouvert }) {
  const { user, logout } = useAuth();
  const reinitialiser = () => {
    if (!window.confirm('Réinitialiser toutes les données de démo ? Les saisies actuelles seront perdues.')) return;
    reset();
    window.location.reload();
  };
  return (
    <aside className={`sidebar ${ouvert ? 'ouvert' : ''}`}>
      <div className="lg-brand">
          <Cap size={46} />
          <div>
            <b>ENSPD</b>
          </div>
        </div>
      <nav style={{marginTop:'40px'}}>
        {items.map((i) => (
          <button key={i.key} className={page === i.key ? 'active' : ''} onClick={() => onNav(i.key)}>
            <Icone nom={i.key} />
            {i.label}
          </button>
        ))}
        <hr />
        {user.role === 'admin' && (
          <button className="reinit" onClick={reinitialiser}>
            <Icone nom="reinit" />
            Réinitialiser les données de démo
          </button>
        )}
        <button onClick={logout}>
          <Icone nom="logout" />
          Déconnexion
        </button>
      </nav>
    </aside>
  );
}

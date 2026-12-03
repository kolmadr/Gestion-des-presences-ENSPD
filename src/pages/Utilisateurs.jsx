import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, nomComplet } from '../services/db.js';
import Icone from '../components/Icone.jsx';

const ROLES = { etudiant: 'Étudiant', enseignant: 'Enseignant', admin: 'Administrateur' };

export default function Utilisateurs() {
  const { voir } = useAuth();
  const [role, setRole] = useState('');
  const liste = get().users.filter((u) => !role || u.role === role);
  return (
    <div className="presences">
      <section className="entete">
        <span className="entete-icone"><Icone nom="users" /></span>
        <div className="entete-titre">
          <h1>Utilisateurs</h1>
          <p>Consultez le tableau de bord d'un étudiant ou d'un enseignant.</p>
        </div>
        <div className="taux">
          <span>
            <b>{liste.length} utilisateur{liste.length > 1 ? 's' : ''}</b><br />
          </span>
        </div>
      </section>

      <div className="tabs">
        {[['', 'Tous'], ['etudiant', 'Étudiants'], ['enseignant', 'Enseignants'], ['admin', 'Administrateurs']].map(([k, l]) => (
          <button key={k} className={role === k ? 'active' : ''} onClick={() => setRole(k)}>{l}</button>
        ))}
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Nom</th><th>Identifiant</th><th>Rôle</th><th>Action</th></tr></thead>
          <tbody>
            {liste.map((u) => (
              <tr key={u.id}>
                <td><b>{nomComplet(u)}</b></td>
                <td>{u.matricule || u.email}</td>
                <td>{ROLES[u.role]}</td>
                <td>
                  {u.role !== 'admin' && (
                    <button className="btn btn-voir" onClick={() => voir(u.id)}>
                      <Icone nom="oeil" /> Voir le dashboard
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

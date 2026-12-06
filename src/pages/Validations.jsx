import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, update, nom, fdate } from '../services/db.js';
import JustifList from '../components/JustifList.jsx';
import Icone from '../components/Icone.jsx';

export default function Validations() {
  const { user } = useAuth();
  const [tab, setTab] = useState('justifs');
  const [, refresh] = useState(0);
  const db = get();
  const aValider = db.pointages.filter((p) => p.valide === null);
  const decider = (id, v) => { update((d) => { d.pointages.find((p) => p.id === id).valide = v; }); refresh((n) => n + 1); };
  return (
    <>
      <section className="entete-simple">
        <span className="entete-icone clair"><Icone nom="valid" /></span>
        <div className="entete-titre">
          <h1>Centre de validations</h1>
          <p>Justifications qui vous sont adressées et heures déclarées par les enseignants.</p>
        </div>
      </section>
      <div className="tabs"><button className={tab === 'justifs' ? 'active' : ''} onClick={() => setTab('justifs')}>Justifications étudiants</button>
        <button className={tab === 'pointages' ? 'active' : ''} onClick={() => setTab('pointages')}>Pointages enseignants ({aValider.length})</button></div>
      {tab === 'justifs' ? <JustifList destId={db.users.filter((u) => u.role === 'admin').map((u) => u.id)} /> : (
        <div className="card"><table><thead><tr><th>Enseignant</th><th>Séance</th><th>Heures</th><th>Statut</th><th>Actions</th></tr></thead><tbody>
          {db.pointages.length === 0 && <tr><td colSpan="5" className="muted">Aucun pointage déclaré pour le moment.</td></tr>}
          {db.pointages.map((p) => { const s = db.seances.find((x) => x.id === p.seanceId); return (
            <tr key={p.id}><td>{nom(db.users.find((u) => u.id === p.enseignantId))}</td><td>{db.cours.find((c) => c.id === s.coursId).intitule}<br /><small className="muted">{fdate(s.date)}</small></td><td>{p.heures} h</td>
              <td><span className={`badge ${p.valide === null ? 'warn' : p.valide ? 'ok' : 'ko'}`}>{p.valide === null ? 'En attente' : p.valide ? 'Validé' : 'Rejeté'}</span></td>
              <td>{p.valide === null && <span className="actions"><button className="btn danger" onClick={() => decider(p.id, false)}>Rejeter</button><button className="btn success" onClick={() => decider(p.id, true)}>Valider</button></span>}</td></tr>); })}
        </tbody></table></div>
      )}
    </>
  );
}

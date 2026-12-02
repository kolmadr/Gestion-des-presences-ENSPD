import { useAuth } from '../context/AuthContext.jsx';
import { get, nom } from '../services/db.js';

const Kpi = ({ label, valeur, note }) => <div className="card kpi"><span className="muted">{label}</span><b>{valeur}</b>{note && <small className="muted">{note}</small>}</div>;

export default function Dashboard({ onNav }) {
  const { user } = useAuth();
  const db = get();
  const pct = (list) => (list.length ? Math.round((list.filter((p) => p.statut !== 'absent').length / list.length) * 100) : 0);
  let kpis;
  if (user.role === 'etudiant') {
    const mes = db.presences.filter((p) => p.etudiantId === user.id);
    kpis = [['Taux de présence', `${pct(mes)}%`], ['Séances', mes.length], ['Absences', mes.filter((p) => p.statut === 'absent').length], ['Justifications en attente', db.justifications.filter((j) => j.etudiantId === user.id && j.statut === 'attente').length]];
  } else if (user.role === 'enseignant') {
    kpis = [['Mes cours', db.cours.filter((c) => c.enseignantId === user.id).length], ['Justifications à traiter', db.justifications.filter((j) => j.destinataireId === user.id && j.statut === 'attente').length]];
  } else {
    kpis = [['Taux global', `${pct(db.presences)}%`], ['Absences', db.presences.filter((p) => p.statut === 'absent').length], ['Enseignants', db.users.filter((u) => u.role === 'enseignant').length], ['Signalements non traités', db.signalements.filter((g) => !g.traite).length]];
  }
  return (
    <>
      <h1>Bonjour, {nom(user)}</h1>
      <div className="kpis">{kpis.map(([l, v]) => <Kpi key={l} label={l} valeur={v} />)}</div>
      {user.role === 'admin' && (
        <div className="card"><b>Taux de présence par cours</b>
          {db.cours.map((c) => { const p = pct(db.presences.filter((x) => db.seances.find((s) => s.id === x.seanceId)?.coursId === c.id)); return (
            <div className="bar" key={c.id}><span>{c.intitule}</span><div><i style={{ width: `${p}%` }} /></div><b>{p}%</b></div>); })}
          <p className="muted small">Graphique simple en CSS : à remplacer par une vraie bibliothèque si besoin.</p></div>
      )}
      {user.role === 'admin' && <div className="card"><b>Actions requises</b><div className="actions"><button className="btn outline" onClick={() => onNav('valid')}>Traiter les validations</button><button className="btn outline" onClick={() => onNav('signal')}>Consulter les signalements</button><button className="btn outline" onClick={() => onNav('users')}>Consulter les dashboards</button></div></div>}
    </>
  );
}

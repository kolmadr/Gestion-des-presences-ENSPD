import { useAuth } from '../context/AuthContext.jsx';
import { get, nom } from '../services/db.js';
import StatCard from '../components/StatCard.jsx';

const part = (n, total) => (total ? Math.round((n / total) * 100) : 0);

export default function Dashboard({ onNav }) {
  const { user } = useAuth();
  const db = get();

  const presents = db.presences.filter((p) => p.statut !== 'absent').length;
  const absences = db.presences.length - presents;
  const taux = part(presents, db.presences.length);
  const nbEtudiants = db.users.filter((u) => u.role === 'etudiant').length;
  const enseignants = db.users.filter((u) => u.role === 'enseignant');
  const nbEnseignants = enseignants.length;
  const SEUIL = 70;  
const alertes = db.users
  .filter((u) => u.role === 'etudiant')
  .map((u) => {
    const p = db.presences.filter((x) => x.etudiantId === u.id);
    const nbPresents = p.filter((x) => x.statut !== 'absent').length;
    return { u, total: p.length, taux: part(nbPresents, p.length) };
  })
  .filter((a) => a.total > 0 && a.taux < SEUIL)
  .sort((a, b) => a.taux - b.taux);
  const signalAttente = db.signalements.filter((g) => !g.traite).length;
  const pointagesAttente = db.pointages.filter((p) => p.valide === null).length;
  const idsAdmin = db.users.filter((u) => u.role === 'admin').map((u) => u.id);
  const justifsAttente = db.justifications.filter((j) => idsAdmin.includes(j.destinataireId) && j.statut === 'attente').length;


  const tauxCours = (c) => {
    const ids = new Set(db.seances.filter((s) => s.coursId === c.id).map((s) => s.id));
    const p = db.presences.filter((x) => ids.has(x.seanceId));
    return part(p.filter((x) => x.statut !== 'absent').length, p.length);
  };

  return (
    <>
      <section className="banniere">
        <h1>Bonjour, {nom(user)} 👋</h1>
        <p>Bienvenue sur l'espace administration</p>
        <p className="sous-titre">{nbEtudiants} étudiants · {nbEnseignants} enseignants · {db.cours.length} cours</p>
      </section>

      <div className="stats4">
        <StatCard label="Taux de présence global" valeur={`${taux}%`} part={taux} couleur="bleu" />
        <StatCard label="Enseignants" valeur={nbEnseignants} part={nbEnseignants ? 100 : 0} couleur="ciel" />
        <StatCard label="Absences enregistrées" valeur={absences} part={part(absences, db.presences.length)} couleur="rouge" />
        <StatCard label="Signalements non traités" valeur={signalAttente} part={part(signalAttente, db.signalements.length)} couleur="jaune" />
      </div>

      <div className="duo">
        <div className="card">
          <h2>Présence par cours</h2>
          {db.cours.map((c) => { const p = tauxCours(c); return (
            <div className="bar" key={c.id}><span>{c.intitule}</span><div><i style={{ width: `${p}%` }} /></div><b>{p}%</b></div>); })}
        </div>
        <div className="card">
          <h2>À traiter</h2>
          {[
            ['Pointages des enseignants', pointagesAttente, 'valid'],
            ['Signalements non traités', signalAttente, 'signal'],
            ["Justifications qui vous sont adressées", justifsAttente, 'valid'],
          ].map(([l, n, page]) => (
            <div className="row seance" key={l}>
              <span><b>{l}</b><br /><small className="muted">{n > 0 ? `${n} en attente` : 'Rien à traiter'}</small></span>
              <button className="lien" onClick={() => onNav(page)}>Ouvrir →</button>
            </div>
          ))}
        </div>
      </div>
  
<div className="card">
  <h2>⚠️ Alertes d'absentéisme</h2>
  <p className="muted">Étudiants sous les {SEUIL}% de présence</p>
  {alertes.length === 0 ? (
    <p className="muted">Aucun étudiant en alerte 🎉</p>
  ) : (
    alertes.map((a) => (
      <div className="row seance" key={a.u.id}>
        <span><b>{nom(a.u)}</b><br /><small className="muted">{a.total} séances suivies</small></span>
        <b style={{ color: '#dc2626' }}>{a.taux}%</b>
      </div>
    ))
  )}
</div>

<div className="card">
  <h2>Liste des enseignants</h2>
  {enseignants.length === 0 ? (
    <p className="muted">Aucun enseignant enregistré</p>
  ) : (
    enseignants.map((e) => (
      <div className="row seance" key={e.id}>
        <span><b>{nom(e)}</b></span>
      </div>
    ))
  )}
  <button className="lien" onClick={() => onNav('users')}>Voir tous les utilisateurs →</button>
</div>

      <div className="rappel row">
        <span><b>Gardez un œil sur l'activité</b><br />Validez les pointages, traitez les signalements et consultez les dashboards des utilisateurs.</span>
        <span className="actions">
          <button className="btn outline" onClick={() => onNav('valid')}>Validations</button>
          <button className="btn outline" onClick={() => onNav('signal')}>Signalements</button>
          <button className="btn primary" onClick={() => onNav('users')}>Utilisateurs →</button>
        </span>
      </div>
    </>
  );
}

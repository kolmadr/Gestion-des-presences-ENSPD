import { useAuth } from '../context/AuthContext.jsx';
import { get, nom, fdate, aujourdhui } from '../services/db.js';
import StatCard from '../components/StatCard.jsx';

const jour = (iso) => (iso === aujourdhui() ? "Aujourd'hui" : iso === aujourdhui(1) ? 'Demain' : fdate(iso));
const heures = (s) => { const h = (t) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60; return h(s.fin) - h(s.debut); };
const part = (n, total) => (total ? Math.round((n / total) * 100) : 0);

export default function DashboardEnseignant({ onNav }) {
  const { user } = useAuth();
  const db = get();
  const maintenant = new Date().toTimeString().slice(0, 5);
  const mesCours = db.cours.filter((c) => c.enseignantId === user.id);
  const mesSeances = db.seances.filter((s) => mesCours.some((c) => c.id === s.coursId));
  const aVenir = (s) => s.date > aujourdhui() || (s.date === aujourdhui() && s.fin > maintenant);
  const faites = mesSeances.filter((s) => !aVenir(s));
  const prochaines = mesSeances.filter(aVenir).sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut)).slice(0, 3);

  const idsFaites = new Set(faites.map((s) => s.id));
  const pres = db.presences.filter((p) => idsFaites.has(p.seanceId));
  const absents = pres.filter((p) => p.statut === 'absent').length;
  const taux = part(pres.length - absents, pres.length);
  const nbHeures = faites.reduce((t, s) => t + heures(s), 0);
  const heuresPrevues = mesSeances.reduce((t, s) => t + heures(s), 0);
  const adressees = db.justifications.filter((j) => j.destinataireId === user.id);
  const attente = adressees.filter((j) => j.statut === 'attente').length;

  const classes = db.classes.filter((k) => mesCours.some((c) => c.classeId === k.id)).map((k) => k.nom).join(' et ');
  const nbEtudiants = db.users.filter((u) => u.role === 'etudiant' && mesCours.some((c) => c.classeId === u.classeId)).length;
  const tauxCours = (c) => {
    const ids = new Set(faites.filter((s) => s.coursId === c.id).map((s) => s.id));
    const p = pres.filter((x) => ids.has(x.seanceId));
    return part(p.filter((x) => x.statut !== 'absent').length, p.length);
  };

  return (
    <>
      <section className="banniere">
        <h1>Bonjour, {nom(user)} 👋</h1>
        <p>Bienvenue sur votre espace enseignant</p>
        <p className="sous-titre">
          {mesCours.length === 0
            ? 'Aucun cours pour le moment'
            : `${mesCours.length} cours · ${nbEtudiants} étudiants${classes ? ` · ${classes}` : ''}`}
        </p>
      </section>

      {mesCours.length === 0 ? (
        <div className="card">
          <h2>Pas encore de cours</h2>
          <p className="muted">Aucun cours ne vous a encore été attribué. Il apparaîtra ici dès que l'administration vous l'aura affecté.</p>
        </div>
      ) : (
        <>
          <div className="stats4">
            <StatCard label="Taux de présence" valeur={`${taux}%`} part={taux} couleur="bleu" />
            <StatCard label="Heures effectuées" valeur={`${nbHeures} h`} part={part(nbHeures, heuresPrevues)} couleur="ciel" />
            <StatCard label="Absences constatées" valeur={absents} part={part(absents, pres.length)} couleur="rouge" />
            <StatCard label="Justifications à traiter" valeur={attente} part={part(attente, adressees.length)} couleur="jaune" />
          </div>

          <div className="duo">
            <div className="card">
              <div className="row"><h2>Prochaines séances</h2><button className="lien" onClick={() => onNav('cours')}>Voir mes cours →</button></div>
              {prochaines.length === 0 && <p className="muted">Aucune séance à venir.</p>}
              {prochaines.map((s) => {
                const c = mesCours.find((x) => x.id === s.coursId);
                return (
                  <div className="row seance" key={s.id}>
                    <span><b>{c.intitule}</b> <span className="badge">{db.classes.find((k) => k.id === c.classeId)?.nom}</span><br /><small className="muted">{jour(s.date)} • {s.debut} - {s.fin}</small></span>
                    <span className="badge">{s.salle}</span>
                  </div>
                );
              })}
            </div>
            <div className="card">
              <h2>Présence par cours</h2>
              {mesCours.map((c) => { const p = tauxCours(c); return (
                <div className="bar" key={c.id}><span>{c.intitule}</span><div><i style={{ width: `${p}%` }} /></div><b>{p}%</b></div>); })}
            </div>
          </div>

          <div className="rappel row">
            <span><b>{attente > 0 ? `${attente} justification${attente > 1 ? 's' : ''} en attente` : 'Rien à traiter pour le moment'}</b><br />Faites l'appel de vos séances et répondez aux justifications des étudiants.</span>
            <span className="actions">
              <button className="btn outline" onClick={() => onNav('appel')}>Faire l'appel</button>
              <button className="btn primary" onClick={() => onNav('justifs')}>Justifications →</button>
            </span>
          </div>
        </>
      )}
    </>
  );
}

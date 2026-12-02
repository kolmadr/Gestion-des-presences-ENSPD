import { useAuth } from '../context/AuthContext.jsx';
import { get, nomComplet, fdate, aujourdhui } from '../services/db.js';
import StatCard from '../components/StatCard.jsx';

const jour = (iso) => (iso === aujourdhui() ? "Aujourd'hui" : iso === aujourdhui(1) ? 'Demain' : fdate(iso));

export default function DashboardEtudiant({ onNav }) {
  const { user } = useAuth();
  const db = get();
  const mes = db.presences.filter((p) => p.etudiantId === user.id);
  const absences = mes.filter((p) => p.statut === 'absent').length;
  const attente = db.justifications.filter((j) => j.etudiantId === user.id && j.statut === 'attente').length;
  const mesJustifs = db.justifications.filter((j) => j.etudiantId === user.id).length;
  const part = (n, total) => (total ? Math.round((n / total) * 100) : 0);
  const taux = part(mes.length - absences, mes.length);

  const maintenant = new Date().toTimeString().slice(0, 5);
  const mesCours=db.cours.filter((c) => c.classeId === user.classeId).map((c) => c.id) ;
  const prochaines = db.seances
      .filter((s) => mesCours.includes(s.coursId) && (s.date > aujourdhui() || (s.date === aujourdhui() && s.fin > maintenant)))
    .sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut))
    .slice(0, 2);
  

  return (
    <>
      <section className="banniere">
        <h1>Bonjour, {nomComplet(user)} 👋</h1>
        <p>Bienvenue sur votre espace étudiant</p>
      </section>

      <div className="stats4">
        <StatCard label="Taux de présence" valeur={`${taux}%`} part={taux} couleur="bleu" />
        <StatCard label="Séances" valeur={mes.length} part={mes.length ? 100 : 0} couleur="ciel" />
        <StatCard label="Absences" valeur={absences} part={part(absences, mes.length)} couleur="rouge" />
        <StatCard label="Justifications en attente" valeur={attente} part={part(attente, mesJustifs)} couleur="jaune" />
      </div>

      <div className="duo">
        <div className="card">
          <div className="row"><h2>Prochaines séances</h2><button className="lien" onClick={() => onNav('presences')}>Voir mes présences →</button></div>
          {prochaines.length === 0 && <p className="muted">Aucune séance à venir.</p>}
          {prochaines.map((s) => (
            <div className="row seance" key={s.id}>
              <span><b>{db.cours.find((c) => c.id === s.coursId)?.intitule}</b><br /><small className="muted">{jour(s.date)} • {s.debut} - {s.fin}</small></span>
              <span className="badge">{s.salle}</span>
            </div>
          ))}
        </div>
        
      </div>

      <div className="rappel row">
        <span><b>Restez à jour !</b><br />Consultez régulièrement vos présences et vos justifications.</span>
        <button className="btn primary" onClick={() => onNav('presences')}>Voir mes présences →</button>
      </div>
    </>
  );
}

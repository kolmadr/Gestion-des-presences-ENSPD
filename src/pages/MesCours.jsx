import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, fdate, aujourdhui } from '../services/db.js';
import Icone from '../components/Icone.jsx';

const jour = (iso) => (iso === aujourdhui() ? "Aujourd'hui" : iso === aujourdhui(1) ? 'Demain' : fdate(iso));
const heures = (s) => { const h = (t) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60; return h(s.fin) - h(s.debut); };

export default function MesCours({ onNav }) {
  const { user } = useAuth();
  const [classe, setClasse] = useState('');
  const db = get();
  const maintenant = new Date().toTimeString().slice(0, 5);
  const aVenir = (s) => s.date > aujourdhui() || (s.date === aujourdhui() && s.fin > maintenant);
  const mes = db.cours.filter((c) => c.enseignantId === user.id);
  const classes = db.classes.filter((k) => mes.some((c) => c.classeId === k.id));
  const liste = mes.filter((c) => !classe || c.classeId === classe);

  return (
    <>
      <section className="entete">
        <span className="entete-icone"><Icone nom="cours" /></span>
        <div className="entete-titre">
          <h1>Mes cours</h1>
          <p>{mes.length === 0 ? 'Aucun cours pour le moment.' : `${mes.length} cours dispensé${mes.length > 1 ? 's' : ''} cette année.`}</p>
        </div>
      </section>

      {mes.length === 0 ? (
        <div className="card">
          <p className="muted">Pas encore de cours : aucun cours ne vous a été attribué.</p>
        </div>
      ) : (
        <>
          <div className="tabs">
            <button className={classe === '' ? 'active' : ''} onClick={() => setClasse('')}>Tous</button>
            {classes.map((k) => (
              <button key={k.id} className={classe === k.id ? 'active' : ''} onClick={() => setClasse(k.id)}>{k.nom}</button>
            ))}
          </div>

          <div className="cours-grille">
            {liste.map((c) => {
              const seances = db.seances.filter((s) => s.coursId === c.id);
              const faites = seances.filter((s) => !aVenir(s));
              const prochaine = seances.filter(aVenir).sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut))[0];
              const ids = new Set(faites.map((s) => s.id));
              const pres = db.presences.filter((p) => ids.has(p.seanceId));
              const taux = pres.length ? Math.round((pres.filter((p) => p.statut !== 'absent').length / pres.length) * 100) : 0;
              const nbEtudiants = db.users.filter((u) => u.role === 'etudiant' && u.classeId === c.classeId).length;
              return (
                <article className={`cours-carte ${c.classeId}`} key={c.id}>
                  <div className="cours-tete">
                    <div><h2>{c.intitule}</h2><span className="cours-code">Code : {c.id}</span></div>
                    <span className="badge">{db.classes.find((k) => k.id === c.classeId)?.nom}</span>
                  </div>
                  <div className="cours-infos">
                    <div><small className="muted">Étudiants</small><b>{nbEtudiants}</b></div>
                    <div><small className="muted">Séances</small><b>{seances.length}</b></div>
                    <div><small className="muted">Heures effectuées</small><b>{faites.reduce((t, s) => t + heures(s), 0)} h</b></div>
                    <div><small className="muted">Taux de présence</small><b>{taux}%</b></div>
                  </div>
                  <div className="cours-prochaine">
                    <Icone nom="presences" />
                    {prochaine
                      ? <span><b>Prochaine séance</b><br />{jour(prochaine.date)} • {prochaine.debut} - {prochaine.fin} • {prochaine.salle}</span>
                      : <span>Aucune séance à venir</span>}
                  </div>
                  <div className="cours-pied">
                    <button className="btn primary" onClick={() => onNav('appel')}>Faire l'appel</button>
                    <button className="btn outline" onClick={() => onNav('justifs')}>Justifications</button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

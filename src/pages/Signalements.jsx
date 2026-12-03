import { useState } from 'react';
import { get, update, nom, fdate } from '../services/db.js';
import Icone from '../components/Icone.jsx';

export default function Signalements() {
  const [, refresh] = useState(0);
  const [filtre, setFiltre] = useState('');
  const db = get();
  const liste = db.signalements.filter((g) => !filtre || g.type === filtre).sort((a, b) => b.date.localeCompare(a.date));
  const marquer = (id) => { update((d) => { d.signalements.find((g) => g.id === id).traite = true; }); refresh((n) => n + 1); };
  return (
    <>
      <section className="entete-simple">
        <span className="entete-icone clair"><Icone nom="signal" /></span>
        <div className="entete-titre">
          <h1>Signalements &amp; Impressions</h1>
          <p>Messages transmis par les étudiants. <b>{db.signalements.filter((g) => !g.traite).length} non traités.</b></p>
        </div>
      </section>
      <select value={filtre} onChange={(e) => setFiltre(e.target.value)}><option value="">Tous les messages</option><option value="signalement">Signalements</option><option value="impression">Impressions</option></select>
      {liste.map((g) => { const e = db.users.find((u) => u.id === g.etudiantId); return (
        <div className={`card msg ${g.type} ${g.traite ? 'done' : ''}`} key={g.id}>
          <div className="row"><b>{nom(e)} <small className="muted">{e?.matricule}</small></b><span className={`badge ${g.type === 'signalement' ? 'ko' : 'ok'}`}>{g.type === 'signalement' ? 'Signalement' : 'Impression'}</span></div>
          <p className="muted">Enseignant visé : <b>{nom(db.users.find((u) => u.id === g.enseignantId))}</b> · reçu le {fdate(g.date)}</p>
          <blockquote>{g.contenu}</blockquote>
          <div className="row"><small className="muted">{g.type === 'signalement' ? "L'enseignant n'est pas notifié." : 'Retour positif.'}</small>
            {g.traite ? <span className="badge ok">{g.type === 'signalement' ? 'Traité' : 'Lu'}</span> : <button className="btn outline" onClick={() => marquer(g.id)}>{g.type === 'signalement' ? 'Marquer comme traité' : 'Marquer comme lu'}</button>}</div>
        </div>); })}
    </>
  );
}

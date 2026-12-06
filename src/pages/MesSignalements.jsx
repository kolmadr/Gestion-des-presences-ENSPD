import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, update, nom, fdate } from '../services/db.js';
import ModalSignalement from '../components/ModalSignalement.jsx';
import Icone from '../components/Icone.jsx';

const barre = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
  margin: '6px 0 4px',
};

export default function MesSignalements() {
  const { user } = useAuth();
  const [, refresh] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const db = get();
  const liste = db.signalements.filter((g) => g.etudiantId === user.id).sort((a, b) => b.date.localeCompare(a.date));

  const supprimer = (id) => {
    if (!window.confirm('Supprimer ce message ?')) return;
    update((d) => { d.signalements = d.signalements.filter((g) => g.id !== id); });
    refresh((n) => n + 1);
  };

  return (
    <div className="justifs">
      <section className="entete-simple">
        <span className="entete-icone clair"><Icone nom="megaphone" /></span>
        <div className="entete-titre">
          <h1>Signalements</h1>
          <p>Consultez l'état de vos signalements.</p>
        </div>
      </section>

      <div style={barre}>
        <span className="muted">
          {liste.length === 0 ? 'Aucun message envoyé' : `${liste.length} message${liste.length > 1 ? 's' : ''} envoyé${liste.length > 1 ? 's' : ''}`}
        </span>
        <button className="btn primary avec-icone" onClick={() => setOuvert(true)}><Icone nom="plus" />Nouveau message</button>
      </div>

      {liste.length === 0 && (
        <div className="card"><p className="muted">Vous n'avez envoyé aucun message.</p></div>
      )}

      {liste.map((g) => (
        <div className={`card msg ${g.type} carte-signal`} key={g.id}>
          <div>
            <b>{g.type === 'signalement' ? 'Signalement' : 'Impression'} : {nom(db.users.find((u) => u.id === g.enseignantId))}</b>
            <div className="muted">{fdate(g.date)}</div>
            <em className="muted">{g.contenu}</em>
          </div>
          <div className="actions">
            <span className="badge gros">{g.traite ? 'Pris en compte' : 'Envoyé'}</span>
            <button className="btn-corbeille" onClick={() => supprimer(g.id)} aria-label="Supprimer"><Icone nom="corbeille" /></button>
          </div>
        </div>
      ))}

      {ouvert && <ModalSignalement user={user} onClose={() => setOuvert(false)} />}
    </div>
  );
}

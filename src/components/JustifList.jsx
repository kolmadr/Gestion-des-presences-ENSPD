
import { useState } from 'react';
import { get, update, nom, fdate, notifier } from '../services/db.js';
import Icone from './Icone.jsx';
import Modal from './Modal.jsx';

const ONGLETS = [['attente', 'En attente', 'horloge'], ['acceptee', 'Acceptée', 'valid'], ['refusee', 'Refusée', 'croix']];
const MESSAGES = {
  acceptee: ['Votre justification a été acceptée', 'ok'],
  refusee: ['Votre justification a été refusée', 'ko'],
  attente: ['Votre justification est de nouveau en cours d’examen', 'info'],
};

// Justifications adressées à `destId` : seul ce destinataire peut les traiter.
export default function JustifList({ destId }) {
  const [, refresh] = useState(0);
  const [tab, setTab] = useState('attente');
  const [vue,setVue]=useState(null);
  const db = get();
 const ids = [].concat(destId);
  const all = db.justifications.filter((j) => ids.includes(j.destinataireId));

  const liste = all.filter((j) => j.statut === tab);

  // statut = 'attente' : annule la décision précédente.
  const decider = (id, statut) => {
    update((d) => {
      const j = d.justifications.find((x) => x.id === id);
      j.statut = statut;
      notifier(d, j.etudiantId, ...MESSAGES[statut]);
    });
    refresh((n) => n + 1);
  };

  return (
    <>
      <div className="onglets-justif">
        {ONGLETS.map(([k, label, ic]) => (
          <button key={k} className={`onglet ${k} ${tab === k ? 'actif' : ''}`} onClick={() => setTab(k)}>
            <Icone nom={ic} />{label}<span className="compte">{all.filter((j) => j.statut === k).length}</span>
          </button>
        ))}
      </div>
      <div className="bandeau-info"><Icone nom="info" />Vous pouvez accepter, refuser ou annuler une décision sur chaque demande.</div>
      {liste.length === 0 && <p className="muted">Aucune justification dans cette catégorie.</p>}
      {liste.map((j) => {
        const s = db.seances.find((x) => x.id === j.seanceId);
        const e = db.users.find((u) => u.id === j.etudiantId);
        return (
          <div className={`justif-carte ${j.statut}`} key={j.id}>
            <span className="justif-avatar"><Icone nom="profil" /></span>
            <div className="justif-etudiant"><b>{e ? `${e.nom} ${e.prenom}` : '—'}</b><br /><span className="muted">Matricule : {e?.matricule}</span></div>
            <div className="justif-info"><Icone nom="presences" /><span><b>absence</b><br /><span className="muted">{fdate(s?.date)}</span></span></div>
            <div className="justif-info"><Icone nom="cours" /><span><b>Cours</b><br /><span className="muted">{db.cours.find((c) => c.id === s?.coursId)?.intitule}</span></span></div>
            
            <div className="justif-motif"><Icone nom="justificatifs" /><b>Motif:</b>{j.motif}{j.photo && <img className="justif-photo" src={j.photo} alt="justificatif" onClick={() => setVue(j.photo)}/>}</div>
            <div className="justif-actions">
              {j.statut === 'attente' ? <>
                <button className="btn pilule-ok avec-icone" onClick={() => decider(j.id, 'acceptee')}><Icone nom="valid" />Accepter</button>
                <button className="btn pilule-ko avec-icone" onClick={() => decider(j.id, 'refusee')}><Icone nom="croix" />Refuser</button>
              </> : (
                <button className="btn pilule-neutre avec-icone" onClick={() => decider(j.id, 'attente')}><Icone nom="retour" />Annuler la décision</button>
              )}
            </div>
          </div>
        );
      })}
      {vue && <Modal titre="Pièce jointe" onClose={() => setVue(null)}><img className="photo-grande" src={vue} alt="Justificatif" /></Modal>}
    </>
  );
}


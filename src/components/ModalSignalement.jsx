import { useState } from 'react';
import { get, update, uid, nom, aujourdhui, notifier } from '../services/db.js';
import Modal from './Modal.jsx';

export default function ModalSignalement({ user, onClose }) {
  const profs = get().users.filter((u) => u.role === 'enseignant');
  const [ens, setEns] = useState(profs[0].id);
  const [type, setType] = useState('signalement');
  const [contenu, setContenu] = useState('');
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);
  const envoyer = () => {
    if (contenu.trim().length < 5) return setErr('Écrivez votre message (5 caractères minimum).');
    update((d) => {
      d.signalements.push({ id: uid('g'), etudiantId: user.id, enseignantId: ens, type, contenu: contenu.trim(), date: aujourdhui(), traite: false });
      notifier(d, user.id, "Votre message a été transmis à l'administration", 'info');
    });
    setOk(true);
  };
  return (
    <Modal titre="Faire un signalement" onClose={onClose}>
      {ok ? <><p className="success-msg">Message envoyé à l'administration.</p><div className="actions end"><button className="btn primary" onClick={onClose}>Fermer</button></div></> : <>
        <p className="info">Ce message sera transmis uniquement à l'administration. L'enseignant ne sera pas notifié.</p>
        <label>Enseignant concerné<select value={ens} onChange={(e) => setEns(e.target.value)}>{profs.map((u) => <option key={u.id} value={u.id}>{nom(u)}</option>)}</select></label>
        <label>Type de message<select value={type} onChange={(e) => setType(e.target.value)}><option value="signalement">Signalement (problème grave, comportement...)</option><option value="impression">Impression (retour positif ou remarque)</option></select></label>
        <label>Contenu du message<textarea rows="5" value={contenu} onChange={(e) => setContenu(e.target.value)} placeholder="Décrivez votre signalement ou votre impression..." /></label>
        {err && <p className="error">{err}</p>}
        <div className="actions end"><button className="btn ghost dark" onClick={onClose}>Annuler</button><button className="btn primary" onClick={envoyer}>Envoyer le message</button></div>
      </>}
    </Modal>
  );
}

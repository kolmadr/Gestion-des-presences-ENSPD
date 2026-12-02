
  
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, update, uid, fdate, nom, notifier, aujourdhui } from '../services/db.js';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import ModalSignalement from '../components/ModalSignalement.jsx';
import Icone from '../components/Icone.jsx';

const PAR_PAGE = 6;
const PERIODES = { annee: 'Cette année', mois: 'Ce mois', tout: 'Tout' };
const debutDate = { annee: () => aujourdhui().slice(0, 4), mois: () => aujourdhui().slice(0, 7), tout: () => '' };

export default function Historique() {
  const { user } = useAuth();
  const [, refresh] = useState(0);
  const [f, setF] = useState({ cours: '', statut: '', periode: 'annee' });
  const [page, setPage] = useState(1);
  const [justifier, setJustifier] = useState(null);
  const [detail, setDetail] = useState(null);
  const [signal, setSignal] = useState(false);
  const db = get();
  const filtrer = (champ, valeur) => { setF({ ...f, [champ]: valeur }); setPage(1); };

  const periode = db.presences
    .filter((p) => p.etudiantId === user.id)
    .map((p) => ({ ...p, s: db.seances.find((s) => s.id === p.seanceId) }))
    .filter((l) => l.s.date.startsWith(debutDate[f.periode]()));
  const lignes = periode
    .filter((l) => (!f.cours || l.s.coursId === f.cours) && (!f.statut || l.statut === f.statut))
    .sort((a, b) => b.s.date.localeCompare(a.s.date));
  const taux = periode.length ? Math.round((periode.filter((p) => p.statut !== 'absent').length / periode.length) * 100) : 0;

  const nbPages = Math.max(1, Math.ceil(lignes.length / PAR_PAGE));
  const debut = (page - 1) * PAR_PAGE;
  const visibles = lignes.slice(debut, debut + PAR_PAGE);
  const coursDe = (s) => db.cours.find((c) => c.id === s.coursId);
  const profDe = (s) => nom(db.users.find((u) => u.id === coursDe(s).enseignantId));
  const justifDe = (s) => db.justifications.find((j) => j.seanceId === s.id && j.etudiantId === user.id);

  return (
    <div className="presences">
      <section className="entete">
        <span className="entete-icone"><Icone nom="presences" /></span>
        <div className="entete-titre">
          <h1>Mes présences</h1>
          <p>Consultez votre historique de présences.</p>
        </div>
        <div className="taux">
          <div className="anneau" style={{ '--p': `${taux}%` }}><b>{taux}%</b></div>
          <span><b>Taux de présence</b><br /><small className="muted">{PERIODES[f.periode]}</small></span>
        </div>
      </section>

      <div className="card">
        <div className="filtres">
          <select aria-label="Cours" value={f.cours} onChange={(e) => filtrer('cours', e.target.value)}>
            <option value="">Tous les cours</option>
          {db.cours.filter((c) => c.classeId === user.classeId).map((c) => <option key={c.id} value={c.id}>{c.intitule}</option>)}
          </select>
          <select aria-label="Statut" value={f.statut} onChange={(e) => filtrer('statut', e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="present">Présent</option>
            <option value="retard">En retard</option>
            <option value="absent">Absent</option>
          </select>
          <select aria-label="Période" value={f.periode} onChange={(e) => filtrer('periode', e.target.value)}>
            {Object.entries(PERIODES).map(([k, l]) => <option key={k} value={k}>Période : {l}</option>)}
          </select>
          <button className="btn outline avec-icone signaler" onClick={() => setSignal(true)}><Icone nom="signalements" />Signalement</button>
        </div>

        <table>
          <thead><tr><th>Date</th><th>Cours</th><th>Professeur</th><th>Heure</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            {visibles.length === 0 && <tr><td colSpan="6" className="muted">Aucune séance pour ces filtres.</td></tr>}
            {visibles.map(({ s, statut }) => (
              <tr key={s.id}>
                <td>{fdate(s.date)}</td>
                <td>{coursDe(s).intitule}</td>
                <td>{profDe(s)}</td>
                <td>{s.debut} - {s.fin}</td>
                <td><Badge statut={statut} /></td>
                <td>
                  {statut === 'absent' && !justifDe(s)
                    ? <button className="btn primary avec-icone" onClick={() => setJustifier(s)}><Icone nom="crayon" />Justifier</button>
                    : <button className="btn voir avec-icone" onClick={() => setDetail({ s, statut })}><Icone nom="oeil" />Voir</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="row pied">
          <span>Affichage de {lignes.length ? debut + 1 : 0} à {debut + visibles.length} sur {lignes.length} résultats</span>
          <span className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Page précédente">‹</button>
            <b>{page}</b>
            <button disabled={page === nbPages} onClick={() => setPage(page + 1)} aria-label="Page suivante">›</button>
          </span>
        </div>
      </div>

            {detail && (
        <Modal titre="Détail de la séance" onClose={() => setDetail(null)}>
          <dl className="detail">
            <dt>Cours</dt><dd>{coursDe(detail.s).intitule}</dd>
            <dt>Professeur</dt><dd>{profDe(detail.s)}</dd>
            <dt>Date</dt><dd>{fdate(detail.s.date)}</dd>
            <dt>Heure</dt><dd>{detail.s.debut} - {detail.s.fin}</dd>
            <dt>Salle</dt><dd>{detail.s.salle}</dd>
            <dt className="sep">Statut</dt><dd className="sep"><Badge statut={detail.statut} /></dd>
            {justifDe(detail.s) && <>
              <dt>Justification</dt><dd><Badge statut={justifDe(detail.s).statut} /></dd>
              <dt>Motif</dt><dd>{justifDe(detail.s).motif}</dd>
              {justifDe(detail.s).photo && <><dt>Pièce jointe</dt><dd><img className="photo-mini" src={justifDe(detail.s).photo} alt="Justificatif" /></dd></>}
            </>}
          </dl>
        </Modal>
      )}

      {justifier && <ModalJustif seance={justifier} db={db} user={user} onClose={() => setJustifier(null)} onDone={() => { setJustifier(null); refresh((n) => n + 1); }} />}
      {signal && <ModalSignalement user={user} onClose={() => setSignal(false)} />}
    </div>
  );
}
const lireImage = (fichier) => new Promise((ok, ko) => {
  const lecteur = new FileReader();
  lecteur.onerror = () => ko();
  lecteur.onload = () => {
    const img = new Image();
    img.onerror = () => ko();
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.width, img.height)); // 1000 px maximum
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL('image/jpeg', 0.7)); // ≈ 100 à 200 Ko
    };
    img.src = lecteur.result;
  };
  lecteur.readAsDataURL(fichier);
});

function ModalJustif({ seance, db, user, onClose, onDone }) {
  const cours = db.cours.find((c) => c.id === seance.coursId);
  const dests = [db.users.find((u) => u.id === cours.enseignantId), db.users.find((u) => u.role === 'admin')];
  const [dest, setDest] = useState(dests[0].id);
  const [motif, setMotif] = useState('');
  const [err, setErr] = useState('');
  const [photo, setPhoto] = useState('');
const choisir = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  if (!f.type.startsWith('image/')) return setErr('Le fichier doit être une image (JPG, PNG...).');
  if (f.size > 8 * 1024 * 1024) return setErr('Image trop lourde (8 Mo maximum).');
  try { setPhoto(await lireImage(f)); setErr(''); } catch { setErr('Impossible de lire cette image.'); }
};

  const envoyer = () => {
    if (motif.trim().length < 5) return setErr('Décrivez le motif de votre absence (5 caractères minimum).');
    update((d) => {
      d.justifications.push({ id: uid('j'), seanceId: seance.id, etudiantId: user.id, destinataireId: dest, motif: motif.trim(),photo:photo || null, statut: 'attente' });
      notifier(d, user.id, 'Vous avez soumis une justification', 'info');
    });
    onDone();
  };
  return (
    <Modal titre="Justifier une absence" onClose={onClose}>
      <label>Absence concernée<input disabled value={`${cours.intitule} - ${fdate(seance.date)}`} /></label>
      <label>Destinataire de la justification
        <select value={dest} onChange={(e) => setDest(e.target.value)}>{dests.map((u) => <option key={u.id} value={u.id}>{nom(u)} ({u.role === 'admin' ? 'Administrateur' : 'Enseignant du cours'})</option>)}</select>
      </label>
      <p className="muted small">Seul le destinataire choisi pourra accepter ou refuser cette justification.</p>
      <label>Motif de l'absence<textarea rows="4" value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Maladie, empêchement familial..." /></label>
      <label>Photo justificative (facultatif, 1 image)
  <input key={photo ? 'avec' : 'sans'} type="file" accept="image/*" onChange={choisir} />
</label>
{photo && (
  <div className="photo-apercu">
    <img src={photo} alt="Aperçu" />
    <button type="button" className="btn ghost dark" onClick={() => setPhoto('')}>Retirer la photo</button>
  </div>
)}

      {err && <p className="error">{err}</p>}
      <div className="actions end"><button className="btn ghost dark" onClick={onClose}>Annuler</button><button className="btn primary" onClick={envoyer}>Soumettre la justification</button></div>
    </Modal>
  );
}

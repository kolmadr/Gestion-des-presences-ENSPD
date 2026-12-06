import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, update, uid, nom, fdate, aujourdhui, notifier } from '../services/db.js';
import Icone from '../components/Icone.jsx';

const STATUTS = [['present', 'Présent'], ['retard', 'Retard'], ['absent', 'Absent']];
const h = (t) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60;
const duree = (s) => h(s.fin) - h(s.debut);

export default function Appel() {
  const { user } = useAuth();
  const db = get();
  const mesCours = db.cours.filter((c) => c.enseignantId === user.id);
  const seances = db.seances
    .filter((s) => s.date <= aujourdhui() && mesCours.some((c) => c.id === s.coursId))
    .sort((a, b) => b.date.localeCompare(a.date) || b.debut.localeCompare(a.debut));

  const coursDe = (s) => db.cours.find((c) => c.id === s.coursId);
  const etudiantsDe = (s) => db.users
    .filter((u) => u.role === 'etudiant' && u.classeId === coursDe(s)?.classeId)
    .sort((a, b) => a.nom.localeCompare(b.nom));
  // Brouillon : rien n'est écrit dans la base avant « Enregistrer l'appel ».
  const brouillonDe = (s) => {
    const p = db.pointages.find((x) => x.seanceId === s.id && x.enseignantId === user.id);
    const statuts = {};
    etudiantsDe(s).forEach((e) => { statuts[e.id] = db.presences.find((x) => x.seanceId === s.id && x.etudiantId === e.id)?.statut || 'absent'; });
    return { statuts, pt: { statut: p?.statut || 'absent', retard: p?.retard ?? 15 }, modifie: false };
  };

  const [sid, setSid] = useState(seances[0]?.id || '');
  const [cid, setCid] = useState(seances[0]?.coursId || '');                 
  const seancesDuCours = seances.filter((s) => s.coursId === cid);          

  const seance = seances.find((s) => s.id === sid);
  const [b, setB] = useState(() => (seance ? brouillonDe(seance) : null));
  const [rech, setRech] = useState('');
  const [filtre, setFiltre] = useState('');
  const [msg, setMsg] = useState('');
   const PAGE = 6;
 const [pageEt, setPageEt] = useState(0);

  if (!seance || !b) return <p className="muted">Aucune séance passée associée à vos cours.</p>;
  const changerCours = (id) => {
  const premiere = seances.find((s) => s.coursId === id);   // séance la plus récente de ce cours
  if (!premiere || id === cid) return;
  if (b.modifie && !window.confirm('Abandonner les modifications non enregistrées ?')) return;
  setCid(id);
  setSid(premiere.id);
  setMsg(''); setRech(''); setFiltre(''); setPageEt(0);
  setB(brouillonDe(premiere));
};


  const cours = coursDe(seance);
  const classe = db.classes.find((k) => k.id === cours.classeId);
  const etudiants = etudiantsDe(seance);
  const total = etudiants.length;
  const compte = (st) => Object.values(b.statuts).filter((v) => v === st).length;
  const taux = total ? Math.round(((total - compte('absent')) / total) * 100) : 0;
  const existant = db.pointages.find((x) => x.seanceId === seance.id && x.enseignantId === user.id);
  const verrou = !!existant && existant.valide !== null; // déjà traité par l'administration
  const deja = db.presences.some((p) => p.seanceId === seance.id);
  // Heures calculées automatiquement : durée de la séance, moins le retard, ou 0 si absent.
  const heuresCalc = b.pt.statut === 'absent' ? 0
    : Math.max(0, Math.round((duree(seance) - (b.pt.statut === 'retard' ? Number(b.pt.retard) / 60 : 0)) * 4) / 4);

  const visibles = etudiants
    .filter((e) => `${nom(e)} ${e.matricule}`.toLowerCase().includes(rech.toLowerCase()))
    .filter((e) => !filtre || b.statuts[e.id] === filtre);
const nbPages = Math.max(1, Math.ceil(visibles.length / PAGE));
const pageCourante = Math.min(pageEt, nbPages - 1);
const affiches = visibles.slice(pageCourante * PAGE, (pageCourante + 1) * PAGE);

  const changerSeance = (id) => {
    if (b.modifie && !window.confirm('Abandonner les modifications non enregistrées ?')) return;
    setSid(id); setMsg(''); setRech(''); setFiltre('');setPageEt(0);
    setB(brouillonDe(seances.find((s) => s.id === id)));
  };
  const marquer = (id, st) => setB({ ...b, modifie: true, statuts: { ...b.statuts, [id]: st } });
  const toutPresent = () => setB({ ...b, modifie: true, statuts: Object.fromEntries(etudiants.map((e) => [e.id, 'present'])) });
  const changerPt = (champ, v) => setB({ ...b, modifie: true, pt: { ...b.pt, [champ]: v } });
  const annuler = () => { setB(brouillonDe(seance)); setMsg(''); };

  const enregistrer = () => {
    update((d) => {
      const avant = Object.fromEntries(d.presences.filter((p) => p.seanceId === seance.id).map((p) => [p.etudiantId, p.statut]));
      d.presences = d.presences.filter((p) => p.seanceId !== seance.id);
      etudiants.forEach((e) => {
        d.presences.push({ seanceId: seance.id, etudiantId: e.id, statut: b.statuts[e.id] });
        if (avant[e.id] !== b.statuts[e.id]) notifier(d, e.id, `Votre présence a été enregistrée (${cours.intitule})`, 'ok');
      });
      // Un pointage déjà validé ou rejeté n'est jamais écrasé.
      if (!verrou) {
        d.pointages = d.pointages.filter((p) => !(p.seanceId === seance.id && p.enseignantId === user.id));
        d.pointages.push({ id: uid('p'), seanceId: seance.id, enseignantId: user.id, statut: b.pt.statut, retard: b.pt.statut === 'retard' ? Number(b.pt.retard) : 0, heures: heuresCalc, valide: null });
      }
    });
    setB({ ...b, modifie: false });
    setMsg(verrou ? "Appel enregistré. Votre pointage a déjà été traité par l'administration."
      : `Appel enregistré. Vos ${heuresCalc} h sont envoyées à l'administration pour validation.`);
  };

  return (
    <div className="appel">
      <section className="entete-simple">
        <span className="entete-icone clair"><Icone nom="appel" /></span>
        <div className="entete-titre">
          <h1>Faire l'appel</h1>
          <p>Marquez chaque étudiant, puis enregistrez l'appel.</p>
        </div>
      </section>

      <div className="card appel-seance">
        <div className="appel-choix-duo">
  <label className="appel-choix">Cours
    <select value={cid} onChange={(e) => changerCours(e.target.value)}>
      {mesCours.filter((c) => seances.some((s) => s.coursId === c.id)).map((c) => (
        <option key={c.id} value={c.id}>
          {c.intitule} · {db.classes.find((k) => k.id === c.classeId)?.nom}
        </option>
      ))}
    </select>
  </label>
  <label className="appel-choix">Séance
    <select value={sid} onChange={(e) => changerSeance(e.target.value)}>
      {seancesDuCours.map((s) => (
        <option key={s.id} value={s.id}>{fdate(s.date)} · {s.debut} - {s.fin} · {s.salle}</option>
      ))}
    </select>
  </label>
</div>

        <div className="appel-infos">
          <span><small>Cours</small><b>{cours.intitule}</b></span>
          <span><small>Classe</small><b>{classe?.nom}</b></span>
          <span><small>Date</small><b>{fdate(seance.date)}</b></span>
          <span><small>Horaire</small><b>{seance.debut} - {seance.fin}</b></span>
          <span><small>Salle</small><b>{seance.salle}</b></span>
        </div>
        <div className="actions">
          {deja && <span className="badge ok">Appel déjà enregistré : vous pouvez le corriger</span>}
          {b.modifie && <span className="badge warn">Modifications non enregistrées</span>}
        </div>
      </div>

      <div className="appel-grille">
        <div className="card">
          <div className="appel-outils">
            <input placeholder="Rechercher" value={rech} onChange={(e) => {setRech(e.target.value) ;setPageEt(0);}} />
            <button className="btn outline" onClick={toutPresent}>Tout présent</button>
          </div>
          <div className="appel-filtres">
            {[['', 'Tous', total], ['present', 'Présents', compte('present')], ['retard', 'Retards', compte('retard')], ['absent', 'Absents', compte('absent')]].map(([k, l, n]) => (
              <button key={k} className={filtre === k ? 'actif' : ''} onClick={() =>{setFiltre(k);setPageEt(0);}}>{l} {n}</button>
            ))}
          </div>
          {visibles.length === 0 && <p className="muted">Aucun étudiant ne correspond.</p>}
          {affiches.map((e) => (
            <div className="appel-ligne" key={e.id}>
              <span className="appel-avatar">{`${e.prenom[0]}${e.nom[0]}`.toUpperCase()}</span>
              <span className="appel-nom"><b>{nom(e)}</b><small className="muted">{e.matricule}</small></span>
              <span className="seg">
                {STATUTS.map(([k, l]) => <button key={k} className={b.statuts[e.id] === k ? `on ${k}` : ''} onClick={() => marquer(e.id, k)}>{l}</button>)}
              </span>
            </div>
          ))}
          {visibles.length > PAGE && (
  <div className="appel-pied">
    <small className="muted">
      {pageCourante * PAGE + 1}–{Math.min((pageCourante + 1) * PAGE, visibles.length)} sur {visibles.length}
    </small>
    <span className="pagination">
      <button disabled={pageCourante === 0} onClick={() => setPageEt(pageCourante - 1)}>‹</button>
      <b>{pageCourante + 1}</b>
      <button disabled={pageCourante >= nbPages - 1} onClick={() => setPageEt(pageCourante + 1)}>›</button>
    </span>
</div>)}
        </div>

        <aside className="appel-cote">
          <div className="card resume">
            <div className="anneau" style={{ '--p': `${taux}%` }}><b>{taux}%</b></div>
            <div className="stats">
              <div>Présents<b className="okc">{compte('present')}</b></div>
              <div>Retards<b className="wc">{compte('retard')}</b></div>
              <div>Absents<b className="koc">{compte('absent')}</b></div>
            </div>
          </div>
          <div className="card pointage">
            <b>Mon pointage</b>
            {verrou ? (
              <p className="muted">Déjà {existant.valide ? 'validé' : 'rejeté'} par l'administration ({existant.heures} h). Il ne sera pas modifié.</p>
            ) : <>
              <label>Ma présence
                <select value={b.pt.statut} onChange={(e) => changerPt('statut', e.target.value)}>
                  <option value="present">Présent à {seance.debut}</option>
                  <option value="retard">En retard</option>
                  <option value="absent">Absent</option>
                </select>
              </label>
              {b.pt.statut === 'retard' && <label>Minutes de retard<input type="number" min="0" max="120" step="5" value={b.pt.retard} onChange={(e) => changerPt('retard', e.target.value)} /></label>}
              <div className="heures-calc"><span>Heures calculées</span><b>{heuresCalc} h</b></div>
              <small className="muted">Envoyées à l'administration pour validation.</small>
            </>}
          </div>
          {msg && <p className="success-msg">{msg}</p>}
          <button className="btn primary full" onClick={enregistrer}>Enregistrer l'appel</button>
          <button className="btn ghost dark full" onClick={annuler} disabled={!b.modifie}>Annuler les modifications</button>
        </aside>
      </div>

      <div className="barre-valider">
        <span><b>{compte('present')}</b> présents · <b>{compte('retard')}</b> retards · <b>{compte('absent')}</b> absents</span>
        <button className="btn primary" onClick={enregistrer}>Enregistrer</button>
      </div>
    </div>
  );
}

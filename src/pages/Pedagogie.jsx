import { useState } from 'react';
import { get, update, uid, nom, aujourdhui } from '../services/db.js';
import Modal from '../components/Modal.jsx';
import Icone from '../components/Icone.jsx';
import MenuActions from '../components/MenuActions.jsx';


const CRENEAUX = [['07:30', '11:30'], ['12:30', '15:30']];
const SALLES = ['17BS1', '15BS1', '16BS2', 'Amphi 250', 'Labo Info 1', 'Salle 12B'];
const ONGLETS = [['filieres', 'Filières'], ['classes', 'Classes'], ['cours', 'Cours']];

// Programme une première séance pour un nouveau cours : premier créneau libre
// (jamais deux séances en même temps pour la même classe ou le même enseignant).
const planifier = (d, cours) => {
  for (let p = 1; p <= 12; p++) {
    const date = aujourdhui(p);
    if (new Date(`${date}T12:00`).getDay() === 0) continue; // pas de dimanche
    for (const [debut, fin] of CRENEAUX) {
      const memeHeure = d.seances.filter((s) => s.date === date && s.debut === debut);
      const conflit = memeHeure.some((s) => {
        const c = d.cours.find((x) => x.id === s.coursId);
        return c && (c.classeId === cours.classeId || c.enseignantId === cours.enseignantId);
      });
      if (conflit) continue;
      const salle = SALLES.find((x) => !memeHeure.some((s) => s.salle === x)) || SALLES[0];
      d.seances.push({ id: uid('s'), coursId: cours.id, date, debut, fin, salle });
      return;
    }
  }
};

export default function Pedagogie() {
  const [rech, setRech] = useState('');
  const [onglet, setOnglet] = useState('filieres');
  const [form, setForm] = useState(null); // { type, item } : item = null pour un ajout
  const [msg, setMsg] = useState('');
  const [, refresh] = useState(0);
  const db = get();
  const profs = db.users.filter((u) => u.role === 'enseignant');
  const etudiants = (classeId) => db.users.filter((u) => u.role === 'etudiant' && u.classeId === classeId).length;
  const nomClasse = (id) => db.classes.find((k) => k.id === id)?.nom || '-';
  const nomFiliere = (id) => db.filieres.find((f) => f.id === id)?.nom || '-';

const PLACEHOLDERS = { filieres: 'Rechercher une filière', classes: 'Rechercher une classe', cours: 'Rechercher un cours' };
const q = rech.trim().toLowerCase();
const contient = (...textes) => textes.join(' ').toLowerCase().includes(q);

const filieres = db.filieres.filter((f) => contient(f.nom));
const classes = db.classes.filter((k) => contient(k.nom, nomFiliere(k.filiereId)));
const cours = db.cours.filter((c) => contient(c.id, c.intitule, nomClasse(c.classeId), nom(db.users.find((u) => u.id === c.enseignantId))));


  const fermer = () => setForm(null);
  const fait = (texte) => { setForm(null); setMsg(texte); refresh((n) => n + 1); };
  const changer = (k) => { setOnglet(k); setMsg(''); setRech(''); };

  const supprimer = (type, x) => {
    setMsg('');
    if (type === 'filieres') {
      const n = db.classes.filter((k) => k.filiereId === x.id).length;
      if (n) return setMsg(`Impossible : la filière ${x.nom} contient ${n} classe${n > 1 ? 's' : ''}. Supprimez d'abord ses classes.`);
      if (!window.confirm(`Supprimer la filière ${x.nom} ?`)) return;
      update((d) => { d.filieres = d.filieres.filter((f) => f.id !== x.id); });
    }
    if (type === 'classes') {
      const e = etudiants(x.id);
      const c = db.cours.filter((k) => k.classeId === x.id).length;
      if (e || c) return setMsg(`Impossible : la classe ${x.nom} compte ${e} étudiant${e > 1 ? 's' : ''} et ${c} cours. Déplacez-les ou supprimez-les d'abord.`);
      if (!window.confirm(`Supprimer la classe ${x.nom} ?`)) return;
      update((d) => { d.classes = d.classes.filter((k) => k.id !== x.id); });
    }
    if (type === 'cours') {
      if (!window.confirm(`Supprimer le cours ${x.intitule} ?\nSes séances, présences, justifications et pointages seront aussi supprimés.`)) return;
      update((d) => {
        const ids = new Set(d.seances.filter((s) => s.coursId === x.id).map((s) => s.id));
        d.seances = d.seances.filter((s) => !ids.has(s.id));
        d.presences = d.presences.filter((p) => !ids.has(p.seanceId));
        d.justifications = d.justifications.filter((j) => !ids.has(j.seanceId));
        d.pointages = d.pointages.filter((p) => !ids.has(p.seanceId));
        d.cours = d.cours.filter((c) => c.id !== x.id);
      });
    }
    setMsg('Suppression effectuée.');
    refresh((n) => n + 1);
  };
const Actions = ({ type, x }) => (
  <MenuActions items={[
    { label: 'Modifier', icone: 'crayon', onClick: () => { setMsg(''); setForm({ type, item: x }); } },
    { label: 'Supprimer', icone: 'corbeille', danger: true, onClick: () => supprimer(type, x) },
  ]} />
);


  return (
    <div className="presences peda">
      <section className="entete">
        <span className="entete-icone"><Icone nom="peda" /></span>
        <div className="entete-titre">
          <h1>Pédagogie</h1>
          <p>Gérez les filières, les classes et les cours.</p>
        </div>
        <div className="taux">
          <span><b>{db.cours.length} cours</b><br /><small className="muted">{db.classes.length} classes · {db.filieres.length} filière{db.filieres.length > 1 ? 's' : ''}</small></span>
        </div>
      </section>

      <div className="tabs">
        {ONGLETS.map(([k, l]) => (
          <button key={k} className={onglet === k ? 'active' : ''} onClick={() => changer(k)}>{l}</button>
        ))}
      </div>

      {msg && <div className="bandeau-info">{msg}</div>}

      <div className="card">
        <div className="row">
  <input className="rech-users" placeholder={PLACEHOLDERS[onglet]} value={rech} onChange={(e) => setRech(e.target.value)} />
  <button className="btn primary pilule avec-icone" onClick={() => { setMsg(''); setForm({ type: onglet, item: null }); }}>
    <Icone nom="plus" />Ajouter
  </button>
</div>


       
      {onglet === 'filieres' && (
  <table className="table-gestion">
    <thead><tr><th>Filière</th><th>Classes</th><th className="col-xs cache-mobile">Étudiants</th><th className="col-actions">Actions</th></tr></thead>
    <tbody>
      {filieres.length === 0 && <tr><td colSpan="4" className="muted">{rech ? 'Aucun résultat.' : 'Aucune filière.'}</td></tr>}
      {filieres.map((f) => {
        const ks = db.classes.filter((k) => k.filiereId === f.id);
        return (
          <tr key={f.id}>
            <td><b>{f.nom}</b></td>
            <td>{ks.map((k) => k.nom).join(', ') || '-'}</td>
            <td className="cache-mobile">{ks.reduce((t, k) => t + etudiants(k.id), 0)}</td>
            <td className="col-actions"><Actions type="filieres" x={f} /></td>
          </tr>
        );
      })}
    </tbody>
  </table>
)}

{onglet === 'classes' && (
  <table className="table-gestion">
    <thead><tr><th>Classe</th><th>Filière</th><th className="col-xs cache-mobile">Étudiants</th><th className="col-xs cache-mobile">Cours</th><th className="col-actions">Actions</th></tr></thead>
    <tbody>
      {classes.length === 0 && <tr><td colSpan="5" className="muted">{rech ? 'Aucun résultat.' : 'Aucune classe.'}</td></tr>}
      {classes.map((k) => (
        <tr key={k.id}>
          <td><b>{k.nom}</b></td>
          <td>{nomFiliere(k.filiereId)}</td>
          <td className="cache-mobile">{etudiants(k.id)}</td>
          <td className="cache-mobile">{db.cours.filter((c) => c.classeId === k.id).length}</td>
          <td className="col-actions"><Actions type="classes" x={k} /></td>
        </tr>
      ))}
    </tbody>
  </table>
)}

{onglet === 'cours' && (
  <table className="table-gestion">
    <thead><tr><th className="col-xs cache-mobile">Code</th><th>Intitulé</th><th>Classe</th><th>Enseignant</th><th className="col-xs cache-mobile">Séances</th><th className="col-actions">Actions</th></tr></thead>
    <tbody>
      {cours.length === 0 && <tr><td colSpan="6" className="muted">{rech ? 'Aucun résultat.' : 'Aucun cours.'}</td></tr>}
      {cours.map((c) => (
        <tr key={c.id}>
          <td className="cache-mobile"><span className="badge">{c.id}</span></td>
          <td><b>{c.intitule}</b></td>
          <td>{nomClasse(c.classeId)}</td>
          <td>{nom(db.users.find((u) => u.id === c.enseignantId))}</td>
          <td className="cache-mobile">{db.seances.filter((s) => s.coursId === c.id).length}</td>
          <td className="col-actions"><Actions type="cours" x={c} /></td>
        </tr>
      ))}
    </tbody>
  </table>
)}

      </div>

      {form && <Formulaire form={form} db={db} profs={profs} onClose={fermer} onDone={fait} />}
    </div>
  );
}

function Formulaire({ form, db, profs, onClose, onDone }) {
  const { type, item } = form;
  const edition = !!item;
  const [v, setV] = useState(() => ({
    nom: item?.nom || '',
    filiereId: item?.filiereId || db.filieres[0]?.id || '',
    code: item?.id || '',
    intitule: item?.intitule || '',
    classeId: item?.classeId || db.classes[0]?.id || '',
    enseignantId: item?.enseignantId || profs[0]?.id || '',
  }));
  const [err, setErr] = useState('');
  const champ = (k) => ({ value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  const existe = (liste, texte, sauf) => liste.some((x) => x.id !== sauf && (x.nom || x.intitule).trim().toLowerCase() === texte.trim().toLowerCase());

  const valider = () => {
    if (type === 'filieres') {
      if (v.nom.trim().length < 2) return setErr('Donnez un nom à la filière (2 caractères minimum).');
      if (existe(db.filieres, v.nom, item?.id)) return setErr('Cette filière existe déjà.');
      update((d) => {
        if (edition) d.filieres.find((f) => f.id === item.id).nom = v.nom.trim();
        else d.filieres.push({ id: uid('f'), nom: v.nom.trim() });
      });
    }
    if (type === 'classes') {
      if (v.nom.trim().length < 2) return setErr('Donnez un nom à la classe (2 caractères minimum).');
      if (!v.filiereId) return setErr("Créez d'abord une filière.");
      if (existe(db.classes, v.nom, item?.id)) return setErr('Cette classe existe déjà.');
      update((d) => {
        if (edition) Object.assign(d.classes.find((k) => k.id === item.id), { nom: v.nom.trim(), filiereId: v.filiereId });
        else d.classes.push({ id: uid('c'), nom: v.nom.trim(), filiereId: v.filiereId });
      });
    }
    if (type === 'cours') {
      const code = v.code.trim().toUpperCase();
      if (!edition && !/^[A-Z0-9-]{2,10}$/.test(code)) return setErr('Code : 2 à 10 caractères (lettres, chiffres ou tiret), sans espace.');
      if (!edition && db.cours.some((c) => c.id === code)) return setErr('Ce code de cours existe déjà.');
      if (v.intitule.trim().length < 3) return setErr("Donnez un intitulé au cours (3 caractères minimum).");
      if (!v.classeId) return setErr("Créez d'abord une classe.");
      if (!v.enseignantId) return setErr('Choisissez un enseignant.');
      update((d) => {
        if (edition) Object.assign(d.cours.find((c) => c.id === item.id), { intitule: v.intitule.trim(), classeId: v.classeId, enseignantId: v.enseignantId });
        else {
          const c = { id: code, intitule: v.intitule.trim(), classeId: v.classeId, enseignantId: v.enseignantId };
          d.cours.push(c);
          planifier(d, c);
        }
      });
    }
    onDone(edition ? 'Modification enregistrée.' : 'Ajout effectué.');
  };

  return (
    <Modal titre={`${edition ? 'Modifier' : 'Ajouter'} ${type === 'cours' ? 'un cours' : type === 'classes' ? 'une classe' : 'une filière'}`} onClose={onClose}>
      {type === 'cours' && (
        <label>Code du cours
          <input {...champ('code')} disabled={edition} placeholder="Ex : BD, IA, RES..." />
        </label>
      )}
      {type === 'cours' ? (
        <label>Intitulé<input {...champ('intitule')} placeholder="Ex : Big Data" /></label>
      ) : (
        <label>Nom<input {...champ('nom')} placeholder={type === 'classes' ? 'Ex : GLo 3' : 'Ex : GIT'} /></label>
      )}
      {type === 'classes' && (
        <label>Filière
          <select {...champ('filiereId')}>{db.filieres.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}</select>
        </label>
      )}
      {type === 'cours' && <>
        <label>Classe
          <select {...champ('classeId')}>{db.classes.map((k) => <option key={k.id} value={k.id}>{k.nom}</option>)}</select>
        </label>
        <label>Enseignant
          <select {...champ('enseignantId')}>{profs.map((u) => <option key={u.id} value={u.id}>{nom(u)}</option>)}</select>
        </label>
        {!edition && <p className="muted small">Une première séance sera programmée automatiquement sur un créneau libre.</p>}
      </>}
      {err && <p className="error">{err}</p>}
      <div className="actions end">
        <button className="btn ghost dark" onClick={onClose}>Annuler</button>
        <button className="btn primary" onClick={valider}>{edition ? 'Enregistrer' : 'Ajouter'}</button>
      </div>
    </Modal>
  );
}

import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { get, update, uid, nomComplet } from '../services/db.js';
import Modal from '../components/Modal.jsx';
import Icone from '../components/Icone.jsx';
import MenuActions from '../components/MenuActions.jsx';

const ROLES = { etudiant: 'Étudiant', enseignant: 'Enseignant', admin: 'Administrateur' };
const sansAccent = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export default function Utilisateurs() {
  const { user, voir } = useAuth();
  const [role, setRole] = useState('');
  const [rech, setRech] = useState('');
  const [form, setForm] = useState(null); // { item } : item = null pour un ajout
  const [msg, setMsg] = useState('');
  const [, refresh] = useState(0);
  const db = get();

  const liste = db.users
    .filter((u) => !role || u.role === role)
    .filter((u) => `${nomComplet(u)} ${u.matricule} ${u.email}`.toLowerCase().includes(rech.toLowerCase()));

  const fait = (texte) => { setForm(null); setMsg(texte); refresh((n) => n + 1); };

  const supprimer = (u) => {
    setMsg('');
    if (u.id === user.id) return setMsg('Vous ne pouvez pas supprimer votre propre compte.');
    if (u.role === 'enseignant') {
      const n = db.cours.filter((c) => c.enseignantId === u.id).length;
      if (n) return setMsg(`Impossible : ${nomComplet(u)} enseigne ${n} cours. Réaffectez-les d'abord dans Pédagogie.`);
    }
    const alerte = u.role === 'etudiant' ? '\nSes présences, justifications et signalements seront aussi supprimés.' : '';
    if (!window.confirm(`Supprimer le compte de ${nomComplet(u)} ?${alerte}`)) return;
    update((d) => {
      d.users = d.users.filter((x) => x.id !== u.id);
      d.notifications = d.notifications.filter((n) => n.userId !== u.id);
      // Les justifications qui lui étaient adressées passent à l'administrateur connecté.
      d.justifications.filter((j) => j.destinataireId === u.id).forEach((j) => { j.destinataireId = user.id; });
      if (u.role === 'etudiant') {
        d.presences = d.presences.filter((p) => p.etudiantId !== u.id);
        d.justifications = d.justifications.filter((j) => j.etudiantId !== u.id);
        d.signalements = d.signalements.filter((g) => g.etudiantId !== u.id);
      }
      if (u.role === 'enseignant') d.pointages = d.pointages.filter((p) => p.enseignantId !== u.id);
    });
    fait('Compte supprimé.');
  };

  return (
    <div className="presences users">
      <section className="entete">
        <span className="entete-icone"><Icone nom="users" /></span>
        <div className="entete-titre">
          <h1>Utilisateurs</h1>
          <p>Gérez les comptes et consultez le tableau de bord d'un étudiant ou d'un enseignant.</p>
        </div>
        <div className="taux">
          <span><b>{liste.length} utilisateur{liste.length > 1 ? 's' : ''}</b><br /></span>
        </div>
      </section>

      <div className="tabs">
        {[['', 'Tous'], ['etudiant', 'Étudiants'], ['enseignant', 'Enseignants'], ['admin', 'Administrateurs']].map(([k, l]) => (
          <button key={k} className={role === k ? 'active' : ''} onClick={() => setRole(k)}>{l}</button>
        ))}
      </div>

      {msg && <div className="bandeau-info">{msg}</div>}

      <div className="card">
        <div className="row">
          <input className="rech-users" placeholder="Rechercher (nom, matricule, e-mail)" value={rech} onChange={(e) => setRech(e.target.value)} />
          <button className="btn primary pilule avec-icone" onClick={() => { setMsg(''); setForm({ item: null }); }}>
            <Icone nom="plus" />Ajouter
          </button>
        </div>

   <table className="table-gestion">
  <thead><tr><th>Nom</th><th>Identifiant</th><th>Rôle</th><th className="col-actions">Actions</th></tr></thead>
  <tbody>
    {liste.length === 0 && <tr><td colSpan="4" className="muted">Aucun utilisateur.</td></tr>}
    {liste.map((u) => {
      const classe = db.classes.find((k) => k.id === u.classeId);
      return (
        <tr key={u.id}>
          <td><b>{nomComplet(u)}</b></td>
          <td>{u.matricule || u.email}</td>
          <td>{ROLES[u.role]} {classe && <span className="badge">{classe.nom}</span>}</td>
          <td className="col-actions">
            <MenuActions items={[
              ...(u.role !== 'admin' ? [{ label: 'Voir le dashboard', icone: 'oeil', onClick: () => voir(u.id) }] : []),
              { label: 'Modifier', icone: 'crayon', onClick: () => { setMsg(''); setForm({ item: u }); } },
              ...(u.id !== user.id ? [{ label: 'Supprimer', icone: 'corbeille', danger: true, onClick: () => supprimer(u) }] : []),
            ]} />
          </td>
        </tr>
      );
    })}
  </tbody>
</table>

      </div>

      {form && <FormUtilisateur item={form.item} db={db} onClose={() => setForm(null)} onDone={fait} />}
    </div>
  );
}

function FormUtilisateur({ item, db, onClose, onDone }) {
  const edition = !!item;
  const [v, setV] = useState(() => ({
    role: item?.role || 'etudiant',
    prenom: item?.prenom || '',
    nom: item?.nom || '',
    matricule: item?.matricule || '',
    email: item?.email || '',
    classeId: item?.classeId || db.classes[0]?.id || '',
    motDePasse: item?.motDePasse || '1234',
  }));
  const [err, setErr] = useState('');
  const champ = (k) => ({ value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  const etu = v.role === 'etudiant';

  const valider = () => {
    const prenom = v.prenom.trim();
    const nom = v.nom.trim();
    const matricule = etu ? v.matricule.trim().toUpperCase() : '';
    const email = (v.email.trim() || `${sansAccent(prenom)}@enspd.cm`).toLowerCase();
    if (prenom.length < 2 || nom.length < 2) return setErr('Le prénom et le nom sont obligatoires (2 caractères minimum).');
    if (etu && !matricule) return setErr('Le matricule est obligatoire pour un étudiant.');
    if (etu && !v.classeId) return setErr("Choisissez une classe (créez-en une dans Pédagogie).");
    if (!etu && !/^\S+@\S+\.\S+$/.test(email)) return setErr('Adresse e-mail invalide.');
    if (v.motDePasse.length < 4) return setErr('Mot de passe : 4 caractères minimum.');
    const autres = db.users.filter((u) => u.id !== item?.id);
    // L'e-mail ne sert à se connecter que pour le personnel : on ne vérifie l'unicité que pour lui.
    if (!etu && autres.some((u) => u.role !== 'etudiant' && u.email.toLowerCase() === email)) return setErr('Cet e-mail est déjà utilisé. Saisissez-en un autre.');
    if (etu && autres.some((u) => u.matricule && u.matricule.toLowerCase() === matricule.toLowerCase())) return setErr('Ce matricule existe déjà.');

    const donnees = { prenom, nom, matricule, email, motDePasse: v.motDePasse, classeId: etu ? v.classeId : null };
    update((d) => {
      if (edition) Object.assign(d.users.find((u) => u.id === item.id), donnees);
      else d.users.push({ id: uid({ etudiant: 'u', enseignant: 't', admin: 'a' }[v.role]), role: v.role, ...donnees });
    });
    onDone(edition ? 'Modification enregistrée.' : 'Utilisateur ajouté.');
  };

  return (
    <Modal titre={edition ? "Modifier l'utilisateur" : 'Ajouter un utilisateur'} onClose={onClose}>
      <label>Rôle
        <select {...champ('role')} disabled={edition}>
          {Object.entries(ROLES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </label>
      <label>Prénom<input {...champ('prenom')} /></label>
      <label>Nom<input {...champ('nom')} /></label>
      {etu && <>
        <label>Matricule<input {...champ('matricule')} placeholder="Ex : 25P1099" /></label>
        <label>Classe
          <select {...champ('classeId')}>{db.classes.map((k) => <option key={k.id} value={k.id}>{k.nom}</option>)}</select>
        </label>
      </>}
      {!etu && <>
        <label>E-mail<input {...champ('email')} placeholder="prenom@enspd.cm" /></label>
        <p className="muted small">Laissez vide pour le générer à partir du prénom.</p>
      </>}
      <label>Mot de passe<input {...champ('motDePasse')} /></label>
      {err && <p className="error">{err}</p>}
      <div className="actions end">
        <button className="btn ghost dark" onClick={onClose}>Annuler</button>
        <button className="btn primary" onClick={valider}>{edition ? 'Enregistrer' : 'Ajouter'}</button>
      </div>
    </Modal>
  );
}


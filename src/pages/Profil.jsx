/*import { useAuth } from '../context/AuthContext.jsx';
import { get, nomComplet } from '../services/db.js';
import Icone from '../components/Icone.jsx';

export default function Profil() {
  const { user } = useAuth();
  const db = get();
  const classe = db.classes.find((c) => c.id === user.classeId);
  const filiere = db.filieres.find((f) => f.id === classe?.filiereId);
  const infos = [
    ['profil', 'Nom', nomComplet(user)],
    ['diplome', 'Matricule', user.matricule],
    ['courrier', 'E-mail', user.email],
    ['groupe', 'Classe', classe?.nom],
    ['institution', 'Filière', filiere?.nom],
  ];
  return (
    <div className="card profil">
      <section className="profil-tete">
        <span className="profil-avatar"><Icone nom="profil" /></span>
        <div className="entete-titre">
          <h1>Mon profil</h1>
          <p>Consultez vos informations personnelles</p>
        </div>
      </section>
      {infos.map(([ic, label, valeur]) => (
        <div className="profil-ligne" key={label}>
          <span className="puce"><Icone nom={ic} /></span>
          <span className="etiquette">{label}</span>
          <b>{valeur || '—'}</b>
        </div>
      ))}
    </div>
  );
}
*/
import { useAuth } from '../context/AuthContext.jsx';
import { get, nomComplet } from '../services/db.js';
import Icone from '../components/Icone.jsx';

export default function Profil() {
  const { user } = useAuth();
  const db = get();
  let infos;
  if (user.role === 'etudiant') {
    const classe = db.classes.find((c) => c.id === user.classeId);
    const filiere = db.filieres.find((f) => f.id === classe?.filiereId);
    infos = [
      ['profil', 'Nom', nomComplet(user)],
      ['diplome', 'Matricule', user.matricule],
      ['courrier', 'E-mail', user.email],
      ['groupe', 'Classe', classe?.nom],
      ['institution', 'Filière', filiere?.nom],
    ];
  } else {
    const cours = db.cours.filter((c) => c.enseignantId === user.id).map((c) => c.intitule).join(', ');
    infos = [
      ['profil', 'Nom', nomComplet(user)],
      ['courrier', 'E-mail', user.email],
      ['groupe', 'Rôle', user.role === 'admin' ? 'Administrateur' : 'Enseignant'],
      ['cours', 'Cours enseignés', cours],
    ];
  }
  return (
    <div className="card profil">
      <section className="profil-tete">
        <span className="profil-avatar"><Icone nom="profil" /></span>
        <div className="entete-titre">
          <h1>Mon profil</h1>
          <p>Consultez vos informations personnelles</p>
        </div>
      </section>
      {infos.map(([ic, label, valeur]) => (
        <div className="profil-ligne" key={label}>
          <span className="puce"><Icone nom={ic} /></span>
          <span className="etiquette">{label}</span>
          <b>{valeur || '-'}</b>
        </div>
      ))}
    </div>
  );
}


import { useAuth } from '../context/AuthContext.jsx';
import JustifList from '../components/JustifList.jsx';
import Icone from '../components/Icone.jsx';

export default function JustificationsEnseignant() {
  const { user } = useAuth();
  return (
    <>
      <section className="entete-simple">
        <span className="entete-icone clair"><Icone nom="justificatifs" /></span>
        <div className="entete-titre">
          <h1>Gestion des justifications</h1>
          <p>Justifications d'absence qui vous ont été adressées.</p>
        </div>
      </section>
      <JustifList destId={user.id} />
    </>
  );
}


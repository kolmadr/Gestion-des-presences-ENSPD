import { useAuth } from '../context/AuthContext.jsx';
import { get, nom, fdate } from '../services/db.js';
import Icone from '../components/Icone.jsx';

const STATUT = {
  attente: ['warn', 'horloge', 'En attente'],
  acceptee: ['ok', 'valid', 'Approuvé'],
  refusee: ['ko', 'croix', 'Refusé'],
};

const Th = ({ icone, children }) => <th><span className="avec-icone"><Icone nom={icone} />{children}</span></th>;

export default function Justificatifs() {
  const { user } = useAuth();
  const db = get();
  const liste = db.justifications.filter((j) => j.etudiantId === user.id);
  return (
    <div className="justifs">
      <section className="entete-simple">
        <span className="entete-icone clair"><Icone nom="justificatifs" /></span>
        <div className="entete-titre">
          <h1>Mes justificatifs</h1>
          <p>Consultez l'état de vos justificatifs d'absence.</p>
        </div>
      </section>

      <div className="card">
        {liste.length === 0 ? (
          <p className="muted">Vous n'avez encore soumis aucune justification. Pour justifier une absence, rendez-vous dans « Mes présences ».</p>
        ) : (
          <table>
            <thead>
              <tr>
                <Th icone="presences">Absence</Th><Th icone="cours">Cours</Th><Th icone="profil">Destinataire</Th>
                <Th icone="justificatifs">Motif</Th><Th icone="valid">Statut</Th>
              </tr>
            </thead>
            <tbody>
              {liste.map((j) => {
                const s = db.seances.find((x) => x.id === j.seanceId);
                const [cls, ic, label] = STATUT[j.statut];
                return (
                  <tr key={j.id}>
                    <td>{fdate(s.date)}</td>
                    <td>{db.cours.find((c) => c.id === s.coursId)?.intitule}</td>
                    <td>{db.users.find((u) => u.id === j.destinataireId)?.role === 'admin' ? 'Administration' : nom(db.users.find((u) => u.id === j.destinataireId))}</td>
                    <td>{j.motif}{j.photo && <span className="badge"> 📎 Photo</span>}</td>
                    <td><span className={`badge gros ${cls}`}><Icone nom={ic} />{label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

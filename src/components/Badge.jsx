const MAP = {
  present: ['ok', 'Présent'], retard: ['warn', 'En retard'], absent: ['ko', 'Absent'],
  attente: ['warn', 'En attente'], acceptee: ['ok', 'Acceptée'], refusee: ['ko', 'Refusée'],
};
export default function Badge({ statut }) {
  const [cls, label] = MAP[statut] || ['', statut];
  return <span className={`badge ${cls}`}>{label}</span>;
}

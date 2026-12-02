export default function StatCard({ label, valeur, part, couleur }) {
  return (
    <div className={`card stat ${couleur}`}>
      <span className="muted">{label}</span>
      <b>{valeur}</b>
      <div className="jauge"><i style={{ width: `${part}%` }} /></div>
    </div>
  );
}

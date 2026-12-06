import { useEffect, useRef, useState } from 'react';
import Icone from './Icone.jsx';

// items : [{ label, icone, onClick, danger }]
export default function MenuActions({ items }) {
  const [pos, setPos] = useState(null); // null = menu fermé
  const bouton = useRef(null);

  const ouvrir = () => {
    if (pos) return setPos(null);
    const r = bouton.current.getBoundingClientRect();
    const hauteur = items.length * 46 + 14;
    const enBas = r.bottom + hauteur < window.innerHeight;
    setPos({
      top: enBas ? r.bottom + 6 : r.top - hauteur - 6,
      right: document.documentElement.clientWidth - r.right,
    });
  };

  // Le menu se ferme au défilement, au redimensionnement et avec la touche Échap.
  useEffect(() => {
    if (!pos) return undefined;
    const fermer = () => setPos(null);
    const touche = (e) => { if (e.key === 'Escape') fermer(); };
    window.addEventListener('scroll', fermer, true);
    window.addEventListener('resize', fermer);
    window.addEventListener('keydown', touche);
    return () => {
      window.removeEventListener('scroll', fermer, true);
      window.removeEventListener('resize', fermer);
      window.removeEventListener('keydown', touche);
    };
  }, [pos]);

  return (
    <>
      <button ref={bouton} className="btn-points" aria-label="Actions" aria-haspopup="menu" aria-expanded={!!pos} onClick={ouvrir}>⋯</button>
      {pos && (
        <>
          <div className="menu-fond" onClick={() => setPos(null)} />
          <div className="menu-actions" role="menu" style={{ top: pos.top, right: pos.right }}>
            {items.map((it) => (
              <button key={it.label} role="menuitem" className={it.danger ? 'danger' : ''} onClick={() => { setPos(null); it.onClick(); }}>
                <Icone nom={it.icone} />{it.label}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

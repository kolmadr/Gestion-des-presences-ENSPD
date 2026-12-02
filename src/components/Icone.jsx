const TRACES = {
  // commun
  dashboard: <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />,
  logout: <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />,

  // étudiant
  presences: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" /></>,
  justificatifs: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  signalements: <path d="M12 3l10 18H2zM12 10v5M12 18h.01" />,
  profil: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,

  // enseignant
  cours: <path d="M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14" />,
  appel: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M9 12l2 2 4-4" /></>,
  justifs: <path d="M4 13l3-9h10l3 9v7H4zM4 13h5l1 3h4l1-3h5" />,

  // administrateur
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 5a3.5 3.5 0 010 7M18 14c2.5.5 4 2.5 4 6" /></>,
  peda: <path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6" />,
  valid: <><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></>,
  signal: <path d="M5 21V4M5 4h13l-3 4 3 4H5" />,
  //presence etudiant
  oeil: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  crayon: <path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" />,
  //justificatif
  plus: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
  horloge: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  croix: <><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></>,
  //signalement
  megaphone: <path d="M3 10v4h3l8 4V6L6 10zM18 9a4 4 0 010 6M6 14l1 6h3l-1-5" />,
  corbeille: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />,
  //profil
    diplome: <path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5" />,
  courrier: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  groupe: <><circle cx="12" cy="8" r="3" /><circle cx="5" cy="10" r="2.5" /><circle cx="19" cy="10" r="2.5" /><path d="M6 20c0-3.5 2.7-5 6-5s6 1.500 6 5" /></>,
  institution: <path d="M3 9l9-6 9 6zM5 9v9M9 9v9M15 9v9M19 9v9M3 21h18" />,
  //reinitialisation
  reinit: <path d="M4 4v6h6M20 20v-6h-6M20 9A8 8 0 006 6L4 10M4 15a8 8 0 0014 3l2-4" />,
  //justification enseignant
info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  retour: <path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3" />,




};

export default function Icone({ nom }) {
  return (
    <svg className="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {TRACES[nom]}
    </svg>
  );
}

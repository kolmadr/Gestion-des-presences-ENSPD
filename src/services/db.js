// Seul fichier qui lit/écrit localStorage (la "base de données").
// Changer le numéro de version recharge les données de départ chez tout le monde.
const KEY = 'enspd_db_V1999';

const sansAccent = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const U = (id, prenom, nom, role, matricule, classeId = null) => ({
  id, prenom, nom, role, matricule,
  email: `${sansAccent(prenom)}@enspd.cm`,
  motDePasse: '1234',
  classeId: role === 'etudiant' ? classeId : null,
});

// [prénom, nom, matricule, classe]  (c3 = GLo 3, c4 = GLo 4)
const ETUDIANTS = [
  ['urlusse', 'steff', '25p0001', 'c4'],
  ['Amina', 'BOUKARI', '25P1061', 'c3'],
  ['Yannick', 'DJOMO', '25P1053', 'c3'],
  ['Clarisse', 'FOTSO', '25P1067', 'c4'],
  ['Samuel', 'KAMDEM', '25P1072', 'c3'],
  ['Estelle', 'MBARGA', '25P1084', 'c4'],
  ['Brice', 'TCHINDA', '25P1012', 'c3'],
  ['Flora', 'NGUEMO', '25P1019', 'c3'],
  ['Serge', 'ATANGANA', '25P1024', 'c3'],
  ['Prisca', 'NJOYA', '25P1031', 'c3'],
  ['Landry', 'ESSOMBA', '25P1037', 'c3'],
  ['Carine', 'TAGNE', '25P1042', 'c3'],
  ['Hervé', 'MBOUDA', '25P1046', 'c3'],
  ['Nadia', 'KENFACK', '25P1058', 'c3'],
  ['Joël', 'ONDOUA', '25P1065', 'c3'],
  ['Ange', 'KAMGA', '25P1008', 'c4'],
  ['Ruth', 'NGONO', '25P1015', 'c4'],
  ['Cédric', 'FOKOU', '25P1022', 'c4'],
  ['Diane', 'ABENA', '25P1029', 'c4'],
  ['Patrick', 'MBALLA', '25P1035', 'c4'],
  ['Sandrine', 'TSAFACK', '25P1044', 'c4'],
  ['Boris', 'EPEE', '25P1050', 'c4'],
  ['Aïcha', 'HAMADOU', '25P1069', 'c4'],
  ['Rodrigue', 'OWONA', '25P1077', 'c4'],
];
const ENSEIGNANTS = [['t1', 'lamine', 'yamal'], ['t2', 'paul', 'pogba'], ['t3', 'henri', 'kane']];
// [id, intitulé, enseignant, classe] : 4 cours par enseignant, 6 par classe
const COURS = [
  ['BD', 'Big DATA', 't1', 'c4'], ['ALG', 'Algorithmique avancée', 't1', 'c3'],
  ['JAV', 'Programmation Java', 't1', 'c3'], ['CLD', 'Cloud computing', 't1', 'c4'],
  ['BDA', 'Bases de données avancées', 't2', 'c4'], ['BDR', 'Bases de données relationnelles', 't2', 'c3'],
  ['GLO', 'Génie logiciel et UML', 't2', 'c3'], ['MOB', 'Développement mobile', 't2', 'c4'],
  ['IA', 'Intelligence artificielle', 't3', 'c4'], ['RES', 'Réseaux informatiques', 't3', 'c3'],
  ['SEC', 'Sécurité des systèmes', 't3', 'c4'], ['SYS', "Systèmes d'exploitation", 't3', 'c3'],
];
const CRENEAUX = [['07:30', '11:30'], ['12:30', '15:30']];
const SALLES = { c3: ['17BS1', '15BS1', '16BS2'], c4: ['Amphi 250', 'Labo Info 1', 'Salle 12B'] };
const MOTIFS = [
  "Paludisme : consultation à l'hôpital Laquintinie de Douala.",
  'Décès d’un proche, déplacement en famille à Bafoussam.',
  'Inondation à Bonabéri, impossible de traverser le pont du Wouri.',
  'Convocation à un entretien pour un stage à Yaoundé.',
  'Cérémonie familiale (mariage coutumier) à Bangangté.',
  'Grève des transports, aucun taxi disponible ce matin.',
  'Fièvre typhoïde, repos prescrit par le médecin.',
  'Démarches administratives pour le renouvellement de ma carte nationale.',
];

const seed = () => {
  const users = [
    ...ETUDIANTS.map(([p, n, m, c], i) => U(`u${i + 1}`, p, n, 'etudiant', m, c)),
    ...ENSEIGNANTS.map(([id, p, n]) => U(id, p, n, 'enseignant', '')),
    U('a1', 'mister', 'B', 'admin', ''),
  ];
  const cours = COURS.map(([id, intitule, enseignantId, classeId]) => ({ id, intitule, enseignantId, classeId }));
  const etudiants = users.filter((u) => u.role === 'etudiant');

  // Quatre semaines de cours passées (lundi au samedi, matin ou après-midi), calculées à partir d'aujourd'hui.
  // Un créneau n'est jamais utilisé deux fois par la même classe ni par le même enseignant.
  const lundi = new Date();
  lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7) - 28);
  const jour = (sem, j) => { const d = new Date(lundi); d.setDate(d.getDate() + 7 * sem + j); return d.toLocaleDateString('en-CA'); };
  const seances = [];
  const pris = new Set();
  [0, 1, 2, 3].forEach((sem) => ['c3', 'c4'].forEach((cl) => {
    cours.filter((c) => c.classeId === cl).forEach((c, k) => {
      const nb = k === 0 && sem % 2 === 0 ? 2 : 1; // le premier cours de la classe a parfois deux séances
      for (let n = 0; n < nb; n++) {
        let slot = (k * 5 + n * 7 + sem * 3 + (cl === 'c4' ? 1 : 0)) % 12;
        while (pris.has(`${sem}-${slot}-${cl}`) || pris.has(`${sem}-${slot}-${c.enseignantId}`)) slot = (slot + 1) % 12;
        pris.add(`${sem}-${slot}-${cl}`); pris.add(`${sem}-${slot}-${c.enseignantId}`);
        const [debut, fin] = CRENEAUX[slot % 2];
        seances.push({ id: `s${seances.length + 1}`, coursId: c.id, date: jour(sem, Math.floor(slot / 2)), debut, fin, salle: SALLES[cl][(slot + k) % 3] });
      }
    });
  }));

  // statut : 'present' | 'retard' | 'absent' (répartition fixe, sans hasard)
  const presences = [];
  seances.forEach((s, si) => {
    const cl = cours.find((c) => c.id === s.coursId).classeId;
    etudiants.filter((e) => e.classeId === cl).forEach((e, ei) => {
      const v = (si * 7 + ei * 5 + ((si * ei) % 3)) % 13;
      const absent = v === 0 || (ei % 4 === 0 && v === 1);
      presences.push({ seanceId: s.id, etudiantId: e.id, statut: absent ? 'absent' : v === 2 || (ei % 3 === 1 && v === 3) ? 'retard' : 'present' });
    });
  });

  // Une absence sur deux est justifiée ; statut : 'attente' | 'acceptee' | 'refusee'
  const STATUTS = ['attente', 'acceptee', 'refusee', 'attente', 'acceptee'];
  const justifications = [];
  presences.filter((p) => p.statut === 'absent' && p.etudiantId !== 'u1').forEach((p, k) => {
    if (k % 2) return;
    const c = cours.find((x) => x.id === seances.find((s) => s.id === p.seanceId).coursId);
    justifications.push({
      id: `j${justifications.length + 1}`, seanceId: p.seanceId, etudiantId: p.etudiantId,
      destinataireId: k % 8 === 0 ? 'a1' : c.enseignantId,
      motif: MOTIFS[(k / 2) % MOTIFS.length], statut: STATUTS[(k / 2) % STATUTS.length],
    });
  });

  // Chaque destinataire a au moins une justification dans chacun des trois états.
  const ETATS = ['attente', 'acceptee', 'refusee'];
  ['t1', 't2', 't3', 'a1'].forEach((dest) => {
    const siens = justifications.filter((j) => j.destinataireId === dest);
    ETATS.forEach((st) => {
      if (siens.some((j) => j.statut === st)) return;
      const nb = (x) => siens.filter((j) => j.statut === x).length;
      siens.find((j) => j.statut === [...ETATS].sort((x, y) => nb(y) - nb(x))[0]).statut = st;
    });
  });

  // Étudiant de démonstration (u1) : historique varié, avec des absences à justifier.
  const mesU1 = presences.filter((p) => p.etudiantId === 'u1');
  mesU1.forEach((p) => { p.statut = 'present'; });
  [6, 12, 21].forEach((i) => { mesU1[i].statut = 'retard'; });
  [3, 9, 14, 19, 23].forEach((i) => { mesU1[i].statut = 'absent'; });
  [[3, 'acceptee'], [9, 'attente'], [14, 'refusee']].forEach(([i, statut], n) => {
    const c = cours.find((x) => x.id === seances.find((s) => s.id === mesU1[i].seanceId).coursId);
    justifications.push({ id: `j${justifications.length + 1}`, seanceId: mesU1[i].seanceId, etudiantId: 'u1', destinataireId: c.enseignantId, motif: MOTIFS[n * 3 % MOTIFS.length], statut });
  });

  // Pointages de la dernière semaine : un validé et un en attente par enseignant.
  const heures = (s) => { const h = (t) => Number(t.slice(0, 2)) + Number(t.slice(3)) / 60; return h(s.fin) - h(s.debut); };
  const pointages = [];
  ENSEIGNANTS.forEach(([id]) => {
    seances.filter((s) => s.date >= jour(3, 0) && cours.find((c) => c.id === s.coursId).enseignantId === id).slice(0, 2)
      .forEach((s, i) => pointages.push({ id: `p${pointages.length + 1}`, seanceId: s.id, enseignantId: id, statut: 'present', heures: heures(s), valide: i === 0 ? true : null }));
  });

  const il = (h) => new Date(Date.now() - h * 3600000).toISOString();
  return {
    users,
    filieres: [{ id: 'f1', nom: 'GIT' }],
    classes: [{ id: 'c3', filiereId: 'f1', nom: 'GLo 3' }, { id: 'c4', filiereId: 'f1', nom: 'GLo 4' }],
    cours, seances, presences, justifications,
    // type : 'signalement' | 'impression'
    signalements: [
      { id: 'g1', etudiantId: 'u3', enseignantId: 't1', type: 'signalement', contenu: 'Le professeur arrive systématiquement en retard.', date: aujourdhui(-12), traite: false },
      { id: 'g2', etudiantId: 'u4', enseignantId: 't2', type: 'impression', contenu: 'Très bonne pédagogie, explications claires.', date: aujourdhui(-14), traite: false },
      { id: 'g3', etudiantId: 'u17', enseignantId: 't3', type: 'impression', contenu: 'Les travaux pratiques en laboratoire nous aident beaucoup.', date: aujourdhui(-5), traite: true },
      { id: 'g4', etudiantId: 'u8', enseignantId: 't3', type: 'signalement', contenu: 'La salle 15BS1 est trop petite et le vidéoprojecteur ne fonctionne pas.', date: aujourdhui(-3), traite: false },
      { id: 'g5', etudiantId: 'u1', enseignantId: 't2', type: 'impression', contenu: 'Cours très structuré, les exemples sont concrets.', date: aujourdhui(-2), traite: false },
    ],
    // valide : null (en attente) | true | false
    pointages,
    notifications: [
      { id: 'n1', userId: 'u1', texte: 'Vous avez soumis une justification', type: 'info', date: il(2), lu: false },
      { id: 'n2', userId: 'u1', texte: 'Votre présence a été enregistrée', type: 'ok', date: il(26), lu: false },
      { id: 'n3', userId: 'u1', texte: "Nouveau message de l'administration", type: 'info', date: il(50), lu: true },
    ],
  };
};

export const aujourdhui = (plus = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + plus);
  return d.toLocaleDateString('en-CA'); // AAAA-MM-JJ
};
export const notifier = (d, userId, texte, type = 'info') =>
  d.notifications.push({ id: uid('n'), userId, texte, type, date: new Date().toISOString(), lu: false });
export const nomComplet = (u) => `${u.nom} ${u.prenom.toUpperCase()}`;
export const ilYA = (iso) => {
  const min = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (min < 1) return "À l'instant";
  if (min < 60) return `Il y a ${min} min`;
  if (min < 1440) return `Il y a ${Math.floor(min / 60)} h`;
  const j = Math.floor(min / 1440);
  return `Il y a ${j} jour${j > 1 ? 's' : ''}`;
};

// Complète une base ancienne et garantit deux séances à venir par classe (pour les « Prochaines séances »).
const completer = (d) => {
  let modifie = false;
  if (!d.notifications) { d.notifications = []; modifie = true; }
  if (!d.seances.some((s) => s.date > aujourdhui())) {
    // Les six prochains jours de cours (sans le dimanche).
    const jours = [];
    for (let p = 1; jours.length < 6; p++) {
      const iso = aujourdhui(p);
      if (new Date(`${iso}T12:00`).getDay() !== 0) jours.push(iso);
    }
    // Créneau = 2 × n° du cours (+1 pour GLo 4) : jamais deux séances en même temps pour une classe ou un enseignant.
    ['c3', 'c4'].forEach((cl) => d.cours.filter((c) => c.classeId === cl).forEach((c, n) => {
      const slot = n * 2 + (cl === 'c4' ? 1 : 0);
      const [debut, fin] = slot % 2 ? ['12:30', '15:30'] : ['07:30', '11:30'];
      const date = jours[Math.floor(slot / 2)];
      if (date && !d.seances.some((s) => s.coursId === c.id && s.date === date)) {
        d.seances.push({ id: `demo-${c.id}-${date}`, coursId: c.id, date, debut, fin, salle: (cl === 'c3' ? ['17BS1', '15BS1', '16BS2'] : ['Amphi 250', 'Labo Info 1', 'Salle 12B'])[n % 3] });
      }
    }));
    modifie = true;
  }
  if (modifie) save(d);
  return d;
};


export const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* quota */ } };
export const get = () => {
  try { const r = localStorage.getItem(KEY); if (r) return completer(JSON.parse(r)); } catch { /* corrompu */ }
  const d = seed(); save(d); return completer(d);
};
export const update = (fn) => { const d = get(); fn(d); save(d); return d; };
export const reset = () => { try { localStorage.removeItem(KEY); } catch { /* */ } return get(); };
export const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const nom = (u) => (u ? `${u.prenom} ${u.nom}` : '—');
export const fdate = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

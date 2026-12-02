# ENSPD - Gestion des présences

React + Vite, sans backend (données dans localStorage).

    npm install
    npm run dev

Comptes de démo (mot de passe : 1234) :
- Étudiant : 25P0001
- Enseignant : paul@enspd.cm (aussi henri@, Lamine@)
- Admin : mister@enspd.cm

## Structure
- `src/services/db.js` : données de départ + accès localStorage (seul endroit qui touche au stockage)
- `src/context/AuthContext.jsx` : connexion / déconnexion
- `src/components/` : Navbar, Modal, Badge, JustifList (réutilisés)
- `src/pages/` : une page par écran ; `App.jsx` associe chaque rôle à ses onglets

## À faire (répartition possible en branches)
Pages Cours, Emploi du temps, Utilisateurs, Pédagogie (placeholders), graphiques du dashboard, pièce jointe des justifications, tests.

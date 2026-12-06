import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import './Login.css';

const Icon = ({ children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Cap = (p) => <Icon {...p}><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></Icon>;

export default function Login() {
  const { login } = useAuth();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!id || !pw) return setErr('Renseignez votre matricule et votre mot de passe.');
    if (!login(id, pw)) setErr('Identifiant ou mot de passe incorrect.');
  };

  return (
    <div className="lg">
      <section className="lg-left">
        <div className="lg-brand">
          <Cap size={56} />
          <div>
            <b>ENSPD</b>
            <span>École Nationale supérieure<br />Polytechnique de Douala</span>
          </div>
        </div>
        <div className="lg-bar" />
        <h1>Gestion des présences<br /><em>à l'ENSPD</em></h1>
        <p>Rapide,securisé et 100% transparente.Votre assiduité en temps réel.</p>
        <div className="lg-values">
          <Icon size={22}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></Icon>
          Appel • Justification • pointage
        </div>
      </section>

      <section className="lg-right">
        <form className="lg-card" onSubmit={submit} noValidate>
          <h2>Connexion à l'ENSPD</h2>

          <label htmlFor="mat">
            <Icon size={18}><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Icon>
            Matricule
          </label>
          <input id="mat" value={id} onChange={(e) => setId(e.target.value)}
            placeholder="Ex. 25p0001 ou prenom@enspd.cm" autoComplete="username" />

          <label htmlFor="pw">
            <Icon size={18}><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></Icon>
            Mot de passe
          </label>
          <div className="lg-pw">
            <input id="pw" type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)}
              placeholder="Entrez votre mot de passe" autoComplete="current-password" />
            <button type="button" onClick={() => setShow(!show)}
              aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
              {show
                ? <Icon><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></Icon>
                : <Icon><path d="M9.9 4.2A10 10 0 0 1 12 4c7 0 10 8 10 8a13 13 0 0 1-1.7 2.7M6.6 6.6A13 13 0 0 0 2 12s3 8 10 8a9.7 9.7 0 0 0 5.4-1.6M2 2l20 20" /></Icon>}
            </button>
          </div>

          {err && <p className="lg-err" role="alert">{err}</p>}

          <button className="lg-submit">
            <Icon><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" /></Icon>
            Se connecter
          </button>

          <div className="lg-help"><span>besoin d'aide?</span></div>
          <a className="lg-contact" href="mailto:administration@enspd.cm">
            <Icon size={18}><path d="M3 14v-2a9 9 0 0 1 18 0v2" /><path d="M21 16v2a2 2 0 0 1-2 2h-2v-6h2a2 2 0 0 1 2 2ZM3 16v2a2 2 0 0 0 2 2h2v-6H5a2 2 0 0 0-2 2Z" /></Icon>
            Contactez l'administration
          </a>
        </form>
      </section>
    </div>
  );
}

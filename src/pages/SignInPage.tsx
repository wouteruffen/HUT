import { useId, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DEMO_USER } from '../data/demoUser';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ROUTES } from '../lib/searchState';
import { VERSION_CHOICE_PATH } from '../lib/versions';
import { Logo } from '../components/layout/Logo';
import { Icon } from '../components/common/Icon';
import styles from './SignInPage.module.css';

const LEGAL_LINKS = [
  'Toegankelijkheid bij Indeed',
  'Privacycenter en Ad Choices',
  'DSA-rapportage',
  'Pagina Online veiligheid',
  'Cookies',
  'Voorwaarden',
];

/**
 * Inlogpagina ("Aan de slag" / "Inloggen"). Er is geen echte login: elke "Doorgaan"
 * opent de ingelogde startpagina van het fictieve demo-account.
 */
export function SignInPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const emailId = useId();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  useDocumentTitle('Inloggen of account aanmaken');

  const signIn = () => navigate(ROUTES.feed);
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) signIn();
  };

  return (
    <div className={styles.page} data-landing>
      <main className={styles.main}>
        <Link to={VERSION_CHOICE_PATH} className={styles.logo} aria-label="Indeed – naar de versiekeuze (origineel of redesign)">
          <Logo />
        </Link>

        <section className={styles.card} aria-labelledby="inloggen-titel">
          <h1 id="inloggen-titel" className={styles.title}>
            Klaar voor de volgende stap?
          </h1>
          <p className={styles.lead}>Maak een account aan of log in.</p>
          <p className={styles.legal}>
            Door op een van de onderstaande ‘Doorgaan’-opties te klikken, begrijp je en ga je akkoord met de{' '}
            <button type="button" onClick={notAvailable}>
              Algemene voorwaarden
            </button>{' '}
            van Indeed. Je stemt ook in met ons{' '}
            <button type="button" onClick={notAvailable}>
              Cookiebeleid
            </button>{' '}
            en{' '}
            <button type="button" onClick={notAvailable}>
              Privacybeleid
            </button>
            .
          </p>

          <button type="button" className={styles.google} onClick={signIn}>
            <span className={styles.avatar} aria-hidden="true">
              {DEMO_USER.firstName[0]}
            </span>
            <span className={styles.googleText}>
              <span className={styles.googleName}>Doorgaan als {DEMO_USER.firstName}</span>
              <span className={styles.googleEmail}>{DEMO_USER.email}</span>
            </span>
            <span className={styles.gBadge} aria-hidden="true">
              G
            </span>
          </button>

          <button type="button" className={styles.apple} onClick={notAvailable}>
            Doorgaan met Apple
          </button>

          <div className={styles.or}>
            <span>of</span>
          </div>

          <form onSubmit={submit} noValidate>
            <p className={styles.required}>Alle velden met een * zijn vereist.</p>
            <label htmlFor={emailId} className={styles.label}>
              E-mailadres <span aria-hidden="true">*</span>
            </label>
            <input
              id={emailId}
              type="email"
              className={styles.input}
              value={email}
              autoComplete="off"
              required
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className={styles.submit} disabled={!valid}>
              Doorgaan <Icon name="arrowBack" size={20} className={styles.arrow} />
            </button>
          </form>
        </section>
      </main>

      <footer className={styles.footer}>
        <ul>
          <li>© {new Date().getFullYear()} Indeed-prototype</li>
          {LEGAL_LINKS.map((l) => (
            <li key={l}>
              <button type="button" onClick={notAvailable}>
                {l}
              </button>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}

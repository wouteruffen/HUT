import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import styles from './Footer.module.css';

const FOOTER_LINKS = ['Carrièregids', 'Ontdek vacatures', 'Salarissen', 'Bedrijven', 'Over ons', 'Hulpcentrum'];
const LEGAL_LINKS = ['Toegankelijkheid', 'Privacycentrum', 'Cookies', 'Privacy', 'Voorwaarden'];

export function Footer() {
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);

  return (
    <footer className={styles.footer}>
      <ul className={styles.links}>
        {FOOTER_LINKS.map((label) => (
          <li key={label}>
            <button type="button" onClick={notAvailable}>
              {label}
            </button>
          </li>
        ))}
      </ul>
      <ul className={`${styles.links} ${styles.legal}`}>
        <li>© {new Date().getFullYear()} Indeed-prototype · HUT-onderzoek · alle vacatures zijn fictief</li>
        {LEGAL_LINKS.map((label) => (
          <li key={label}>
            <button type="button" onClick={notAvailable}>
              {label}
            </button>
          </li>
        ))}
      </ul>
    </footer>
  );
}

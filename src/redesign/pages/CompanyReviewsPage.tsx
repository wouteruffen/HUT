import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatNumber } from '../../lib/format';
import { RedesignLayout } from '../components/RedesignLayout';
import { StarRating } from '../components/StarRating';
import { POPULAR_COMPANIES, type CompanyLogo } from '../data/companies';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { R_ROUTES } from '../lib/state';
import styles from './CompanyReviewsPage.module.css';

const COMPANY_LINKS = ['Salarissen', 'Q&A', 'Vacatures'];

/**
 * Bedrijfsreviews: nagebouwd van nl.indeed.com/companies, nog niet herontworpen.
 * Zoeken, bedrijfspagina's en beoordelen zijn niet gebouwd en tonen de standaardmelding.
 */
export function CompanyReviewsPage() {
  useDocumentTitle('Bedrijfsreviews', REDESIGN_TITLE_SUFFIX);
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);
  const inputId = useId();
  const [hovered, setHovered] = useState(0);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    notAvailable();
  };

  return (
    <RedesignLayout white>
      <div className={styles.page}>
        <h1 className={styles.title}>Vind de beste bedrijven om bij te werken</h1>

        <form className={styles.search} role="search" onSubmit={submit}>
          <label htmlFor={inputId} className={styles.label}>
            Bedrijfsnaam of functie
          </label>
          <div className={styles.searchRow}>
            <div className={styles.inputWrap}>
              <Icon name="search" size={24} className={styles.searchIcon} />
              <input id={inputId} type="text" className={styles.input} autoComplete="off" />
            </div>
            <button type="submit" className={styles.submit}>
              Bedrijven zoeken
            </button>
          </div>
        </form>
        <Link to={R_ROUTES.salaries} className={styles.salaryLink}>
          Zoeken naar salarissen
        </Link>

        <section aria-labelledby="populair-titel">
          <h2 id="populair-titel" className={styles.sectionTitle}>
            Populaire bedrijven
          </h2>
          <ul className={styles.companies}>
            {POPULAR_COMPANIES.map((c) => (
              <li key={c.name}>
                <div className={styles.company}>
                  <LogoTile logo={c.logo} />
                  <div>
                    <button type="button" className={styles.companyName} onClick={notAvailable}>
                      {c.name}
                    </button>
                    <div className={styles.rating}>
                      <StarRating rating={c.rating} />
                      <button type="button" className={styles.reviews} onClick={notAvailable}>
                        {formatNumber(c.reviews)} reviews
                      </button>
                    </div>
                  </div>
                </div>
                <ul className={styles.companyLinks}>
                  {COMPANY_LINKS.map((label) => (
                    <li key={label}>
                      <button type="button" onClick={notAvailable}>
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.rate} aria-labelledby="beoordeel-titel">
          <ReviewIllustration />
          <h2 id="beoordeel-titel" className={styles.rateTitle}>
            Beoordeel je recente werkgever:
          </h2>
          <div className={styles.rateStars} onMouseLeave={() => setHovered(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={n === 1 ? '1 ster' : `${n} sterren`}
                onMouseEnter={() => setHovered(n)}
                onFocus={() => setHovered(n)}
                onBlur={() => setHovered(0)}
                onClick={notAvailable}
              >
                <Icon name={n <= hovered ? 'star' : 'starOutline'} size={22} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </RedesignLayout>
  );
}

function LogoTile({ logo }: { logo: CompanyLogo }) {
  if (logo === 'placeholder') {
    return (
      <span className={`${styles.logo} ${styles.outlined}`} aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 26 26" className={styles.building}>
          <rect x="4" y="3" width="11" height="20" rx="1" />
          <rect x="15" y="10" width="7" height="13" rx="1" opacity="0.6" />
          <rect x="7" y="7" width="2" height="2" fill="#fff" />
          <rect x="11" y="7" width="2" height="2" fill="#fff" />
          <rect x="7" y="12" width="2" height="2" fill="#fff" />
          <rect x="11" y="12" width="2" height="2" fill="#fff" />
          <rect x="8" y="18" width="3" height="5" fill="#fff" />
        </svg>
      </span>
    );
  }
  const outlined = logo.background.toLowerCase() === '#ffffff';
  return (
    <span
      className={`${styles.logo} ${outlined ? styles.outlined : ''}`}
      style={{ color: logo.color, background: logo.background }}
      aria-hidden="true"
    >
      {logo.initials}
    </span>
  );
}

/** Formulier met sterren en een hand met pen (benadering van Indeeds illustratie). */
function ReviewIllustration() {
  return (
    <svg className={styles.rateIllustration} width="100" height="58" viewBox="0 0 100 58" aria-hidden="true">
      <path
        fill="#bcdbd0"
        d="M2 58c0-14 8-24 18-27-5-4-7-10-6-15C16 6 25 0 35 1s17 9 17 19c0 4-1 7-3 10 11 3 17 12 19 28z"
      />
      <path fill="#bcdbd0" d="M74 58c0-10 6-16 14-16s12 8 12 16z" />
      <rect x="24" y="14" width="43" height="44" fill="#fff" />
      <g fill="#2b3b5c">
        <path transform="translate(30 19.5) scale(0.32)" d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        <path transform="translate(38.5 19.5) scale(0.32)" d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        <path transform="translate(47 19.5) scale(0.32)" d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
      </g>
      <rect x="32" y="33.5" width="18" height="1.8" rx="0.9" fill="#1f3b6b" />
      <rect x="32" y="39" width="23" height="1.8" rx="0.9" fill="#1f3b6b" />
      <path d="M57 34.5 89 49.5" stroke="#b2b5ed" strokeWidth="3" strokeLinecap="round" />
      <path d="M54.5 33.3 57.5 34.7" stroke="#2b3b5c" strokeWidth="2" strokeLinecap="round" />
      <path
        fill="#da7234"
        d="M61 34c3-4 9-5 13-3l26 10v17H84c-6-6-13-10-19-14-4-2-6-6-4-10z"
      />
      <path fill="#b85a26" d="M86 38.5 92 41 85 58h-6z" />
    </svg>
  );
}

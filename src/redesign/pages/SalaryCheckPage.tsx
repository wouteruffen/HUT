import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatNumber } from '../../lib/format';
import { RedesignLayout } from '../components/RedesignLayout';
import { TOP_SALARIES, jobTitleQuery } from '../data/salaries';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { EMPTY_STATE, resultsUrl, withQuery } from '../lib/state';
import styles from './SalaryCheckPage.module.css';

/**
 * Salarischeck: nagebouwd van nl.indeed.com/career/salaries, nog niet herontworpen.
 * Salarispagina's en de sectorkeuze zijn niet gebouwd en tonen de standaardmelding;
 * "Vacatures" opent de zoekresultaten van het redesign voor die functie.
 */
export function SalaryCheckPage() {
  useDocumentTitle('Salarischeck', REDESIGN_TITLE_SUFFIX);
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);
  const [what, setWhat] = useState('');
  const [where, setWhere] = useState('Nederland');
  const whatId = useId();
  const whereId = useId();
  const sectorId = useId();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (what.trim()) notAvailable();
  };

  return (
    <RedesignLayout white>
      <div className={styles.hero}>
        <div className={styles.wrap}>
          <div className={styles.heroText}>
            <h1 className={styles.title}>Ontdek je verdienpotentieel</h1>
            <p className={styles.lead}>Verken goedbetaalde beroepen, salarissen en vacatures per sector en locatie.</p>
          </div>

          <form className={styles.searchCard} role="search" onSubmit={submit}>
            <SalaryIllustration />
            <div className={styles.field}>
              <label htmlFor={whatId} className={styles.label}>
                Wat
              </label>
              <input
                id={whatId}
                type="text"
                className={styles.input}
                placeholder="Functie"
                autoComplete="off"
                value={what}
                onChange={(e) => setWhat(e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor={whereId} className={styles.label}>
                Waar
              </label>
              <div className={styles.inputWrap}>
                <input
                  id={whereId}
                  type="text"
                  className={`${styles.input} ${styles.withClear}`}
                  autoComplete="off"
                  value={where}
                  onChange={(e) => setWhere(e.target.value)}
                />
                {where && (
                  <button type="button" className={styles.clear} aria-label="Locatie wissen" onClick={() => setWhere('')}>
                    <Icon name="cancel" size={24} />
                  </button>
                )}
              </div>
            </div>
            <button type="submit" className={styles.submit} disabled={!what.trim()}>
              Zoeken
            </button>
          </form>
        </div>
      </div>

      <section className={`${styles.wrap} ${styles.content}`} aria-labelledby="branche-titel">
        <h2 id="branche-titel" className={styles.sectionTitle}>
          Best betalende vacatures per branche bekijken
        </h2>
        <p id={sectorId} className={styles.label}>
          Een sector kiezen
        </p>
        <button type="button" className={styles.select} aria-describedby={sectorId} onClick={notAvailable}>
          Alle sectoren
          <Icon name="chevronDown" size={24} />
        </button>

        <ul className={styles.grid}>
          {TOP_SALARIES.map((s, i) => (
            <li key={`${s.title}-${i}`} className={styles.card}>
              <button type="button" className={styles.cardMain} onClick={notAvailable}>
                <span className={styles.cardTitle}>{s.title}</span>
                <span className={styles.salary}>Gemiddeld salaris € {formatNumber(s.yearly)} per jaar</span>
                <Icon name="chevronRight" size={24} className={styles.chevron} />
              </button>
              <Link to={resultsUrl(withQuery(EMPTY_STATE, jobTitleQuery(s.title), ''))} className={styles.vacancies}>
                Vacatures
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </RedesignLayout>
  );
}

/** Hand met koffertje voor een lila vlak (benadering van Indeeds illustratie). */
function SalaryIllustration() {
  return (
    <svg className={styles.illustration} width="117" height="91" viewBox="0 0 105 82" aria-hidden="true">
      <defs>
        <linearGradient id="salaris-koffer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c8652f" />
          <stop offset="1" stopColor="#9f5224" />
        </linearGradient>
      </defs>
      <polygon points="24,16 88,1 105,76 0,76" fill="#cfcbf5" />
      <path d="M44.5 43v-6.5q0-2 2-2h19q2 0 2 2V43" fill="none" stroke="#944619" strokeWidth="3" />
      <polygon points="68,2 87,0 74,26 59,22" fill="#1a4054" />
      <path d="M55 28c4-4 13-5 17-1 3 4 1 11-3 15l-13 2c-4-2-5-11-1-16z" fill="#dea45c" />
      <rect x="26" y="42.5" width="58" height="39.5" rx="2" fill="url(#salaris-koffer)" />
      <path d="M26 44.5q0-2 2-2h54q2 0 2 2V52q-14 8-29 11-15-3-29-11z" fill="#cf6c33" />
      <path d="M26 52q14 8 29 11 15-3 29-11" fill="none" stroke="#8f4519" strokeWidth="0.8" />
      <path d="M55 56.5q1 5.5 6.5 6.5-5.5 1-6.5 6.5-1-5.5-6.5-6.5 5.5-1 6.5-6.5z" fill="#fff" />
    </svg>
  );
}

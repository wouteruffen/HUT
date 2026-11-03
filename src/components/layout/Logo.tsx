import styles from './Logo.module.css';

/** Placeholder-woordmerk in de stijl van de referentie (geen officieel logo). */
export function Logo() {
  return (
    <span className={styles.logo} aria-hidden="true">
      <svg className={styles.arc} viewBox="0 0 16 10" width="16" height="10">
        <path d="M1.2 9 C 3 3.2, 8.5 0.8, 14.8 2.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      indeed
    </span>
  );
}

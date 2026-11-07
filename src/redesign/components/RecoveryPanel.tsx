import { formatCount } from '../../lib/format';
import type { ResolvedLocation } from '../../lib/search';
import type { RecoveryAction } from '../lib/search';
import styles from './RecoveryPanel.module.css';

interface RecoveryPanelProps {
  location: ResolvedLocation;
  /** Leesbare samenvatting van de huidige keuzes. */
  summary: string[];
  actions: RecoveryAction[];
  onAction: (action: RecoveryAction) => void;
}

/** Lege resultaten: uitleg en werkende vervolgstappen, elk met het aantal vacatures dat het oplevert (R07). */
export function RecoveryPanel({ location, summary, actions, onAction }: RecoveryPanelProps) {
  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>Geen vacatures voor deze combinatie</h2>
      {location.kind === 'unknown' ? (
        <p>
          We kennen de locatie ‘{location.input}’ niet. Vul een plaatsnaam of provincie in, of kies ‘Op afstand’.
        </p>
      ) : (
        <p>Er is op dit moment geen vacature die aan al je keuzes tegelijk voldoet.</p>
      )}
      {summary.length > 0 && (
        <p className={styles.current}>
          <span className={styles.currentLabel}>Je huidige keuzes:</span> {summary.join(' · ')}
        </p>
      )}

      {actions.length > 0 && (
        <>
          <h3 className={styles.subtitle}>Probeer een van deze aanpassingen</h3>
          <ul className={styles.actions}>
            {actions.map((a) => (
              <li key={a.key}>
                <button type="button" className={styles.action} onClick={() => onAction(a)}>
                  <span className={styles.actionText}>
                    <span className={styles.changeLabel}>Wijzigt: {a.change}</span>
                    {a.label}
                  </span>
                  <span className={styles.actionCount}>{formatCount(a.count, 'vacature', 'vacatures')}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

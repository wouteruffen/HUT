import type { SortOrder } from '../../lib/search';
import { formatCount } from '../../lib/format';
import { Icon } from '../../components/common/Icon';
import type { ActiveChoice } from '../lib/search';
import styles from './ResultsSummary.module.css';

interface ResultsSummaryProps {
  heading: string;
  total: number;
  choices: ActiveChoice[];
  /** Laatste wijziging, bijvoorbeeld "Dienstverband ‘Stage’ toegevoegd: 40 → 3 vacatures". */
  changeNote?: string;
  sort: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  onRemove: (choice: ActiveChoice) => void;
  onClearAll: () => void;
}

/** Aantal resultaten, wat er net veranderde en alle actieve keuzes, elk los te verwijderen (R05). */
export function ResultsSummary({ heading, total, choices, changeNote, sort, onSortChange, onRemove, onClearAll }: ResultsSummaryProps) {
  const removable = choices.filter((c) => c.key !== 'q');
  return (
    <div className={styles.summary}>
      <div className={styles.top}>
        <h1 className={styles.heading}>
          <span className={styles.count}>{formatCount(total, 'vacature', 'vacatures')}</span>
          <span className={styles.context}>{heading}</span>
        </h1>
        <div className={styles.sort}>
          <label htmlFor="r-sort">Sorteren op</label>
          <select id="r-sort" value={sort} onChange={(e) => onSortChange(e.target.value as SortOrder)}>
            <option value="relevance">Relevantie</option>
            <option value="date">Datum (nieuwste eerst)</option>
          </select>
        </div>
      </div>

      <p className={styles.change} role="status" aria-live="polite">
        {changeNote ?? ''}
      </p>

      {choices.length > 0 && (
        <div className={styles.choices}>
          <h2 className={styles.choicesTitle}>Je zoekt met:</h2>
          <ul className={styles.list}>
            {choices.map((c) => (
              <li key={c.key}>
                <span className={styles.chip}>
                  <span className={styles.group}>{c.group}:</span> {c.label}
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`${c.group} ${c.label} verwijderen`}
                    title="Verwijderen"
                    onClick={() => onRemove(c)}
                  >
                    <Icon name="close" size={16} />
                  </button>
                </span>
              </li>
            ))}
            {removable.length > 0 && (
              <li>
                <button type="button" className={styles.clearAll} onClick={onClearAll}>
                  Alle filters wissen
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

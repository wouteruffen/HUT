import type { SortOrder } from '../../lib/search';
import { formatCount } from '../../lib/format';
import styles from './ResultsHeader.module.css';

interface ResultsHeaderProps {
  query: string;
  location: string;
  total: number;
  sort: SortOrder;
  onSortChange: (sort: SortOrder) => void;
}

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'relevance', label: 'relevantie' },
  { value: 'date', label: 'datum' },
];

export function ResultsHeader({ query, location, total, sort, onSortChange }: ResultsHeaderProps) {
  const heading = `${query ? `${query} vacatures` : 'Vacatures'}${location ? ` in ${location}` : ''}`;

  return (
    <div className={styles.header}>
      <h1 className="visually-hidden">{heading}</h1>
      <div className={styles.sort}>
        Sorteren op:{' '}
        {SORT_OPTIONS.map((option, i) => (
          <span key={option.value}>
            {i > 0 && ' - '}
            {option.value === sort ? (
              <b aria-current="true">{option.label}</b>
            ) : (
              <button type="button" className={styles.sortButton} onClick={() => onSortChange(option.value)}>
                {option.label}
              </button>
            )}
          </span>
        ))}
      </div>
      <div className={styles.count} aria-live="polite">
        {formatCount(total, 'vacature', 'vacatures')}
      </div>
    </div>
  );
}

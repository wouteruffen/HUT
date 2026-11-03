import type { MouseEvent } from 'react';
import type { Vacancy } from '../../types/vacancy';
import { formatLocation, formatPosted, formatSalary } from '../../lib/format';
import { JOB_TYPE_LABELS } from '../../lib/labels';
import { getSnippet, isNew } from '../../lib/vacancy';
import { Highlight } from '../common/Highlight';
import { Icon } from '../common/Icon';
import { CompanyName } from './CompanyName';
import { MetaTag } from './MetaTag';
import styles from './VacancyCard.module.css';

export interface VacancyCardProps {
  vacancy: Vacancy;
  /** Link naar de volledige vacaturepagina (voor openen in nieuw tabblad en kleine schermen). */
  href: string;
  selected?: boolean;
  saved?: boolean;
  highlightTerms?: string[];
  /** Wordt aangeroepen bij een gewone klik op de kaart of titel. */
  onActivate: (vacancy: Vacancy) => void;
  onToggleSave: (vacancy: Vacancy) => void;
}

const isModifiedClick = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;

export function VacancyCard({
  vacancy,
  href,
  selected = false,
  saved = false,
  highlightTerms = [],
  onActivate,
  onToggleSave,
}: VacancyCardProps) {
  const [firstJobType, ...otherJobTypes] = vacancy.jobTypes;
  const hiddenTagCount = otherJobTypes.length + vacancy.schedule.length;

  const onTitleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isModifiedClick(e)) return;
    e.preventDefault();
    onActivate(vacancy);
  };

  const onCardClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    onActivate(vacancy);
  };

  return (
    <div
      className={`${styles.card} ${selected ? styles.selected : ''}`}
      onClick={onCardClick}
      data-vacancy-id={vacancy.id}
    >
      <div className={styles.top}>
        {isNew(vacancy) && <span className={styles.newLabel}>Nieuw</span>}
        <h2 className={styles.title}>
          <a href={href} onClick={onTitleClick} aria-current={selected ? 'true' : undefined}>
            {vacancy.title}
          </a>
        </h2>
        <button
          type="button"
          className={`${styles.save} ${saved ? styles.saveActive : ''}`}
          aria-pressed={saved}
          aria-label={saved ? 'Vacature verwijderen uit opgeslagen vacatures' : 'Vacature opslaan'}
          onClick={() => onToggleSave(vacancy)}
        >
          <Icon name={saved ? 'bookmarkFilled' : 'bookmark'} size={22} />
        </button>
      </div>

      <div className={styles.company}>
        <CompanyName name={vacancy.company} rating={vacancy.companyRating} />
      </div>
      <div className={styles.location}>{formatLocation(vacancy)}</div>

      <div className={styles.tags}>
        {vacancy.salary && <MetaTag tone="strong">{formatSalary(vacancy.salary)}</MetaTag>}
        {firstJobType && <MetaTag>{JOB_TYPE_LABELS[firstJobType]}</MetaTag>}
        {hiddenTagCount > 0 && <MetaTag>+{hiddenTagCount}</MetaTag>}
      </div>

      {vacancy.urgent && (
        <div className={styles.urgent}>
          <Icon name="bolt" size={16} />
          Urgent nodig
        </div>
      )}
      {vacancy.easyApply && (
        <div className={styles.easyApply}>
          <Icon name="send" size={16} />
          Eenvoudig solliciteren
        </div>
      )}

      <ul className={styles.snippet}>
        {getSnippet(vacancy).map((line) => (
          <li key={line}>
            <Highlight text={line} terms={highlightTerms} />
          </li>
        ))}
      </ul>

      <div className={styles.footer}>{formatPosted(vacancy.postedDaysAgo)}</div>
    </div>
  );
}

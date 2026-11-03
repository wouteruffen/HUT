import type { MouseEvent } from 'react';
import type { Vacancy } from '../../types/vacancy';
import { formatHoursRange, formatLocation, formatSalary, formatTravel } from '../../lib/format';
import { JOB_TYPE_LABELS } from '../../lib/labels';
import { getInsights, isNew, meetsPayPreference, responseLabel, travelMinutes } from '../../lib/vacancy';
import { Icon } from '../common/Icon';
import { Badge } from './Badge';
import { InsightBox } from './InsightBox';
import { MetaTag } from './MetaTag';
import styles from './VacancyCard.module.css';

export interface VacancyCardProps {
  vacancy: Vacancy;
  /** Link naar de volledige vacaturepagina (voor openen in nieuw tabblad en kleine schermen). */
  href: string;
  selected?: boolean;
  saved?: boolean;
  /** Wordt aangeroepen bij een gewone klik op de kaart of titel. */
  onActivate: (vacancy: Vacancy) => void;
  onToggleSave: (vacancy: Vacancy) => void;
  onNotInterested: (vacancy: Vacancy) => void;
}

/** Maximaal aantal arbeidsvoorwaarden dat als chip op de kaart staat. */
const MAX_BENEFIT_CHIPS = 4;

const isModifiedClick = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;

export function VacancyCard({
  vacancy,
  href,
  selected = false,
  saved = false,
  onActivate,
  onToggleSave,
  onNotInterested,
}: VacancyCardProps) {
  const [firstJobType, ...otherJobTypes] = vacancy.jobTypes;
  const insights = getInsights(vacancy);
  const minutes = travelMinutes(vacancy);
  const showResponseBadge = vacancy.respondsWithinDays !== undefined && insights.length === 0;
  const hasBadges = vacancy.easyApply || isNew(vacancy) || showResponseBadge;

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
      {hasBadges && (
        <div className={styles.badges}>
          {vacancy.easyApply && <Badge tone="apply">Eenvoudig solliciteren</Badge>}
          {isNew(vacancy) && <Badge tone="new">nieuw</Badge>}
          {showResponseBadge && <Badge tone="response">{responseLabel(vacancy.respondsWithinDays!)}</Badge>}
        </div>
      )}

      <h2 className={styles.title}>
        <a href={href} onClick={onTitleClick} aria-current={selected ? 'true' : undefined}>
          {vacancy.title}
        </a>
      </h2>

      <div className={styles.company}>{vacancy.company}</div>
      <div className={styles.location}>
        {minutes !== undefined && vacancy.city ? (
          <>
            <Icon name="car" size={16} />
            {formatTravel(minutes, vacancy.city)}
          </>
        ) : (
          formatLocation(vacancy)
        )}
      </div>

      <ul className={styles.tags}>
        {vacancy.salary && (
          <li>
            <MetaTag tone={meetsPayPreference(vacancy) ? 'match' : 'default'}>{formatSalary(vacancy.salary)}</MetaTag>
          </li>
        )}
        {firstJobType && (
          <li>
            <MetaTag more={otherJobTypes.length}>{JOB_TYPE_LABELS[firstJobType]}</MetaTag>
          </li>
        )}
        {vacancy.hours[0] !== vacancy.hours[1] && (
          <li>
            <MetaTag>Uren per week: {formatHoursRange(vacancy.hours)}</MetaTag>
          </li>
        )}
        {vacancy.benefits.slice(0, MAX_BENEFIT_CHIPS).map((b) => (
          <li key={b}>
            <MetaTag>{b}</MetaTag>
          </li>
        ))}
      </ul>

      <InsightBox insights={insights} />

      {vacancy.sponsored && <div className={styles.sponsored}>Advertentie</div>}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.action}
          aria-pressed={saved}
          aria-label={saved ? 'Vacature verwijderen uit Mijn vacatures' : 'Vacature opslaan'}
          title={saved ? 'Opgeslagen' : 'Opslaan'}
          onClick={() => onToggleSave(vacancy)}
        >
          <Icon name={saved ? 'bookmarkSolid' : 'bookmarkOutline'} size={24} />
        </button>
        <button
          type="button"
          className={styles.action}
          aria-label="Niet geïnteresseerd"
          title="Niet geïnteresseerd"
          onClick={() => onNotInterested(vacancy)}
        >
          <Icon name="thumbDown" size={22} />
        </button>
      </div>
    </div>
  );
}

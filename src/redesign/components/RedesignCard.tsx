import type { MouseEvent } from 'react';
import type { Vacancy } from '../../types/vacancy';
import { Icon } from '../../components/common/Icon';
import { Badge } from '../../components/vacancy/Badge';
import { isNew } from '../../lib/vacancy';
import { getVacancyContext, workSummary } from '../lib/vacancyInfo';
import { VacancyFields } from './VacancyFields';
import styles from './RedesignCard.module.css';

interface RedesignCardProps {
  vacancy: Vacancy;
  href: string;
  selected?: boolean;
  saved?: boolean;
  headingLevel?: 2 | 3;
  onActivate: (vacancy: Vacancy) => void;
  onToggleSave: (vacancy: Vacancy) => void;
}

const isModifiedClick = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;

/**
 * Vacaturekaart met een vaste opbouw: titel, werkgever, korte omschrijving van het werk
 * en dezelfde vier velden als in de details (salaris, locatie, uren, dienstverband).
 */
export function RedesignCard({ vacancy, href, selected = false, saved = false, headingLevel = 2, onActivate, onToggleSave }: RedesignCardProps) {
  const context = getVacancyContext(vacancy);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  const onTitleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isModifiedClick(e)) return;
    e.preventDefault();
    onActivate(vacancy);
  };

  const onCardClick = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    onActivate(vacancy);
  };

  return (
    <article className={`${styles.card} ${selected ? styles.selected : ''}`} onClick={onCardClick} data-vacancy-id={vacancy.id}>
      {(isNew(vacancy) || vacancy.easyApply) && (
        <div className={styles.badges}>
          {vacancy.easyApply && <Badge tone="apply">Eenvoudig solliciteren</Badge>}
          {isNew(vacancy) && <Badge tone="new">nieuw</Badge>}
        </div>
      )}
      <Heading className={styles.title}>
        <a href={href} onClick={onTitleClick} aria-current={selected ? 'true' : undefined}>
          {vacancy.title}
        </a>
      </Heading>
      <p className={styles.company}>
        <span className="visually-hidden">Werkgever: </span>
        {vacancy.company}
        {vacancy.companyRating !== undefined && (
          <span className={styles.rating} aria-label={`beoordeling ${vacancy.companyRating.toLocaleString('nl-NL')} van 5`}>
            {vacancy.companyRating.toLocaleString('nl-NL')} <Icon name="star" size={14} />
          </span>
        )}
      </p>
      <p className={styles.summary}>{workSummary(vacancy)}</p>
      <VacancyFields vacancy={vacancy} compact />
      {context && <p className={styles.direction}>
          Vakgebied: {context.direction.name} · Sector: {context.sector.name}
        </p>}
      {vacancy.sponsored && <p className={styles.sponsored}>Advertentie</p>}
      <button
        type="button"
        className={styles.save}
        aria-pressed={saved}
        aria-label={saved ? `${vacancy.title} verwijderen uit Mijn vacatures` : `${vacancy.title} opslaan`}
        title={saved ? 'Opgeslagen' : 'Opslaan'}
        onClick={() => onToggleSave(vacancy)}
      >
        <Icon name={saved ? 'bookmarkSolid' : 'bookmarkOutline'} size={24} />
      </button>
    </article>
  );
}

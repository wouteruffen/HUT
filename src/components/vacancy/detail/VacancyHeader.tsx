import { Link } from 'react-router-dom';
import type { Vacancy } from '../../../types/vacancy';
import { formatPlaceAndWorkplace, formatSalary } from '../../../lib/format';
import { JOB_TYPE_LABELS } from '../../../lib/labels';
import { Icon } from '../../common/Icon';
import styles from './VacancyHeader.module.css';

interface VacancyHeaderProps {
  vacancy: Vacancy;
  /** Kopniveau: h1 op de vacaturepagina, h2 in het paneel naast de lijst. */
  headingLevel: 1 | 2;
  /** Indien opgegeven wordt de titel een link naar de volledige vacaturepagina. */
  titleHref?: string;
  saved: boolean;
  onApply: () => void;
  onToggleSave: () => void;
  onNotInterested: () => void;
  onShare: () => void;
  onCompanyClick: () => void;
}

export function VacancyHeader({
  vacancy,
  headingLevel,
  titleHref,
  saved,
  onApply,
  onToggleSave,
  onNotInterested,
  onShare,
  onCompanyClick,
}: VacancyHeaderProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const salaryAndType = [
    vacancy.salary ? formatSalary(vacancy.salary) : undefined,
    vacancy.jobTypes.map((t) => JOB_TYPE_LABELS[t]).join(', '),
  ]
    .filter(Boolean)
    .join(' - ');

  return (
    <div className={styles.header}>
      <Heading className={styles.title}>
        {titleHref ? (
          <Link to={titleHref} className={styles.titleLink} title="Vacature op een eigen pagina openen">
            {vacancy.title}
          </Link>
        ) : (
          vacancy.title
        )}
      </Heading>
      <button type="button" className={styles.company} onClick={onCompanyClick}>
        {vacancy.company}
        <Icon name="external" size={14} />
      </button>
      <div className={styles.meta}>{formatPlaceAndWorkplace(vacancy)}</div>
      <div className={styles.meta}>{salaryAndType}</div>

      <div className={styles.actions}>
        <button type="button" className={styles.apply} onClick={onApply}>
          {vacancy.easyApply ? (
            'Snelsollicitatie'
          ) : (
            <>
              Solliciteren op bedrijfswebsite
              <Icon name="external" size={18} />
            </>
          )}
        </button>
        <button
          type="button"
          className={`${styles.iconButton} ${saved ? styles.iconButtonActive : ''}`}
          aria-pressed={saved}
          aria-label={saved ? 'Vacature verwijderen uit Mijn vacatures' : 'Vacature opslaan'}
          title={saved ? 'Opgeslagen' : 'Opslaan'}
          onClick={onToggleSave}
        >
          <Icon name={saved ? "bookmarkSolid" : "bookmarkOutline"} size={24} />
        </button>
        <button type="button" className={styles.iconButton} aria-label="Niet geïnteresseerd" title="Niet geïnteresseerd" onClick={onNotInterested}>
          <Icon name="thumbDown" size={22} />
        </button>
        <button type="button" className={styles.iconButton} aria-label="Vacature delen" title="Delen" onClick={onShare}>
          <Icon name="share" size={22} />
        </button>
      </div>
    </div>
  );
}

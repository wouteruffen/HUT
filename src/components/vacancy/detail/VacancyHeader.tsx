import { Link } from 'react-router-dom';
import type { Vacancy } from '../../../types/vacancy';
import { formatLocation, formatSalary } from '../../../lib/format';
import { JOB_TYPE_LABELS } from '../../../lib/labels';
import { Icon } from '../../common/Icon';
import { CompanyName } from '../CompanyName';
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
  onCompanyClick: () => void;
}

export function VacancyHeader({
  vacancy,
  headingLevel,
  titleHref,
  saved,
  onApply,
  onToggleSave,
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
            <Icon name="external" size={18} className={styles.titleIcon} />
          </Link>
        ) : (
          vacancy.title
        )}
      </Heading>
      <div className={styles.company}>
        <CompanyName name={vacancy.company} rating={vacancy.companyRating} asLink onClick={onCompanyClick} />
      </div>
      <div className={styles.location}>{formatLocation(vacancy)}</div>
      <div className={styles.salary}>{salaryAndType}</div>

      <div className={styles.actions}>
        <button type="button" className={styles.apply} onClick={onApply}>
          {vacancy.easyApply ? (
            'Nu solliciteren'
          ) : (
            <>
              Solliciteren op bedrijfswebsite
              <Icon name="external" size={18} />
            </>
          )}
        </button>
        <button
          type="button"
          className={`${styles.save} ${saved ? styles.saveActive : ''}`}
          aria-pressed={saved}
          aria-label={saved ? 'Vacature verwijderen uit opgeslagen vacatures' : 'Vacature opslaan'}
          onClick={onToggleSave}
        >
          <Icon name={saved ? 'bookmarkFilled' : 'bookmark'} size={22} />
        </button>
      </div>
    </div>
  );
}

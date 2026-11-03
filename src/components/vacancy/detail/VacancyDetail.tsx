import type { Vacancy } from '../../../types/vacancy';
import { Icon } from '../../common/Icon';
import { VacancyBenefits } from './VacancyBenefits';
import { VacancyDescription } from './VacancyDescription';
import { VacancyFacts } from './VacancyFacts';
import { VacancyHeader } from './VacancyHeader';
import { VacancyLocation } from './VacancyLocation';
import styles from './VacancyDetail.module.css';

export interface VacancyDetailProps {
  vacancy: Vacancy;
  /** 'pane': naast de resultatenlijst (kop blijft staan). 'page': eigen vacaturepagina. */
  variant: 'pane' | 'page';
  titleHref?: string;
  saved: boolean;
  onApply: (v: Vacancy) => void;
  onToggleSave: (v: Vacancy) => void;
  onNotAvailable: () => void;
}

/**
 * Volledige vacatureweergave. De volgorde van de blokken bepaalt de
 * informatiehiërarchie en kan hier eenvoudig worden aangepast.
 */
export function VacancyDetail({
  vacancy,
  variant,
  titleHref,
  saved,
  onApply,
  onToggleSave,
  onNotAvailable,
}: VacancyDetailProps) {
  return (
    <article className={`${styles.detail} ${styles[variant]}`} aria-label={vacancy.title}>
      <div className={styles.header}>
        <VacancyHeader
          vacancy={vacancy}
          headingLevel={variant === 'page' ? 1 : 2}
          titleHref={titleHref}
          saved={saved}
          onApply={() => onApply(vacancy)}
          onToggleSave={() => onToggleSave(vacancy)}
          onCompanyClick={onNotAvailable}
        />
      </div>
      <div className={styles.body}>
        <VacancyFacts vacancy={vacancy} />
        <VacancyLocation vacancy={vacancy} />
        <VacancyBenefits vacancy={vacancy} />
        <VacancyDescription vacancy={vacancy} />
        <div className={styles.report}>
          <button type="button" className={styles.reportButton} onClick={onNotAvailable}>
            <Icon name="flag" size={18} />
            Vacature rapporteren
          </button>
        </div>
      </div>
    </article>
  );
}

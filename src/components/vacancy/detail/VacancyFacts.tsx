import type { ReactNode } from 'react';
import type { Vacancy } from '../../../types/vacancy';
import { formatSalary } from '../../../lib/format';
import { JOB_TYPE_LABELS } from '../../../lib/labels';
import { Icon, type IconName } from '../../common/Icon';
import { MetaTag } from '../MetaTag';
import { DetailSection } from './DetailSection';
import styles from './VacancyFacts.module.css';

/** "Vacaturegegevens": salaris, soort dienstverband en rooster als chips. */
export function VacancyFacts({ vacancy }: { vacancy: Vacancy }) {
  return (
    <DetailSection title="Vacaturegegevens">
      {vacancy.salary && (
        <Fact icon="money" title="Salaris">
          <MetaTag tone="strong">{formatSalary(vacancy.salary)}</MetaTag>
        </Fact>
      )}
      <Fact icon="briefcase" title="Soort dienstverband">
        {vacancy.jobTypes.map((t) => (
          <MetaTag key={t} tone="strong">
            {JOB_TYPE_LABELS[t]}
          </MetaTag>
        ))}
      </Fact>
      {vacancy.schedule.length > 0 && (
        <Fact icon="clock" title="Ploegendienst en rooster">
          {vacancy.schedule.map((s) => (
            <MetaTag key={s} tone="strong">
              {s}
            </MetaTag>
          ))}
        </Fact>
      )}
    </DetailSection>
  );
}

function Fact({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <div className={styles.fact}>
      <Icon name={icon} size={22} className={styles.icon} />
      <div>
        <h4 className={styles.title}>{title}</h4>
        <div className={styles.tags}>{children}</div>
      </div>
    </div>
  );
}

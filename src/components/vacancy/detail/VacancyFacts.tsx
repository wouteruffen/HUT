import type { ReactNode } from 'react';
import type { Vacancy } from '../../../types/vacancy';
import { formatLocation, formatSalary } from '../../../lib/format';
import { JOB_TYPE_LABELS } from '../../../lib/labels';
import { travelMinutes } from '../../../lib/vacancy';
import { Icon, type IconName } from '../../common/Icon';
import { DetailSection } from './DetailSection';
import styles from './VacancyFacts.module.css';

interface VacancyFactsProps {
  vacancy: Vacancy;
  onLocationClick: () => void;
}

/** "Vacaturedetails": salaris, dienstverband, werklocatie en reistijd als lijst met iconen. */
export function VacancyFacts({ vacancy, onLocationClick }: VacancyFactsProps) {
  const minutes = travelMinutes(vacancy);
  return (
    <DetailSection title="Vacaturedetails">
      <ul className={styles.list}>
        {vacancy.salary && <Fact icon="payments">{formatSalary(vacancy.salary)}</Fact>}
        <Fact icon="clockFilled">{vacancy.jobTypes.map((t) => JOB_TYPE_LABELS[t]).join(', ')}</Fact>
        <Fact icon="location">
          <button type="button" className={styles.link} onClick={onLocationClick}>
            {formatLocation(vacancy)}
          </button>
        </Fact>
        {minutes !== undefined && <Fact icon="car">{minutes} minuut reistijd</Fact>}
      </ul>
    </DetailSection>
  );
}

function Fact({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <li className={styles.fact}>
      <Icon name={icon} size={20} className={styles.icon} />
      <span>{children}</span>
    </li>
  );
}

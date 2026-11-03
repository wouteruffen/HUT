import type { Vacancy } from '../../../types/vacancy';
import { formatLocation } from '../../../lib/format';
import { Icon } from '../../common/Icon';
import { DetailSection } from './DetailSection';
import styles from './VacancyLocation.module.css';

export function VacancyLocation({ vacancy }: { vacancy: Vacancy }) {
  return (
    <DetailSection title="Locatie">
      <p className={styles.location}>
        <Icon name="location" size={20} />
        {formatLocation(vacancy)}
      </p>
    </DetailSection>
  );
}

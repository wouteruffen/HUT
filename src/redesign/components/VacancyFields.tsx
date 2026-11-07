import type { Vacancy } from '../../types/vacancy';
import { Icon, type IconName } from '../../components/common/Icon';
import { comparableFields } from '../lib/vacancyInfo';
import styles from './VacancyFields.module.css';

const ICONS: Record<string, IconName> = {
  Salaris: 'payments',
  Locatie: 'location',
  'Uren per week': 'clock',
  Dienstverband: 'briefcase',
};

interface VacancyFieldsProps {
  vacancy: Vacancy;
  /** Extra velden na de vaste vier (bijvoorbeeld opleiding op de detailpagina). */
  extra?: { label: string; value: string; missing?: boolean; icon?: IconName }[];
  compact?: boolean;
}

/**
 * De vaste, vergelijkbare velden van een vacature. Kaart en detail tonen ze in
 * dezelfde volgorde met dezelfde labels; ontbrekende informatie staat er als "Niet vermeld".
 */
export function VacancyFields({ vacancy, extra = [], compact = false }: VacancyFieldsProps) {
  const fields = [...comparableFields(vacancy).map((f) => ({ ...f, icon: ICONS[f.label] })), ...extra];
  return (
    <dl className={`${styles.fields} ${compact ? styles.compact : ''}`}>
      {fields.map((f) => (
        <div key={f.label} className={styles.row}>
          <dt className={styles.label}>
            {f.icon && <Icon name={f.icon} size={16} className={styles.icon} />}
            {f.label}
          </dt>
          <dd className={`${styles.value} ${f.missing ? styles.missing : ''}`}>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

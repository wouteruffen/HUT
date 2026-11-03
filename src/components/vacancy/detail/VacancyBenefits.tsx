import type { Vacancy } from '../../../types/vacancy';
import { DetailSection } from './DetailSection';
import styles from './VacancyBenefits.module.css';

export function VacancyBenefits({ vacancy }: { vacancy: Vacancy }) {
  if (vacancy.benefits.length === 0) return null;
  return (
    <DetailSection title="Arbeidsvoorwaarden" subtitle="Afgeleid van de volledige vacaturetekst">
      <ul className={styles.list}>
        {vacancy.benefits.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </DetailSection>
  );
}

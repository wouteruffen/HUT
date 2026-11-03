import type { Vacancy } from '../../types/vacancy';
import { VacancyCard } from '../vacancy/VacancyCard';
import styles from './ResultsList.module.css';

interface ResultsListProps {
  vacancies: Vacancy[];
  selectedId?: string;
  label: string;
  getHref: (vacancy: Vacancy) => string;
  isSaved: (id: string) => boolean;
  onActivate: (vacancy: Vacancy) => void;
  onToggleSave: (vacancy: Vacancy) => void;
  onNotInterested: (vacancy: Vacancy) => void;
}

/** Lijst met vacaturekaarten (zoekresultaten en "Vacatures voor jou"). */
export function ResultsList({
  vacancies,
  selectedId,
  label,
  getHref,
  isSaved,
  onActivate,
  onToggleSave,
  onNotInterested,
}: ResultsListProps) {
  return (
    <ul className={styles.list} aria-label={label}>
      {vacancies.map((v) => (
        <li key={v.id}>
          <VacancyCard
            vacancy={v}
            href={getHref(v)}
            selected={v.id === selectedId}
            saved={isSaved(v.id)}
            onActivate={onActivate}
            onToggleSave={onToggleSave}
            onNotInterested={onNotInterested}
          />
        </li>
      ))}
    </ul>
  );
}

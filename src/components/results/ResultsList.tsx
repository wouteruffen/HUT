import type { Vacancy } from '../../types/vacancy';
import { VacancyCard } from '../vacancy/VacancyCard';
import styles from './ResultsList.module.css';

interface ResultsListProps {
  vacancies: Vacancy[];
  selectedId?: string;
  highlightTerms: string[];
  getHref: (vacancy: Vacancy) => string;
  isSaved: (id: string) => boolean;
  onActivate: (vacancy: Vacancy) => void;
  onToggleSave: (vacancy: Vacancy) => void;
}

export function ResultsList({
  vacancies,
  selectedId,
  highlightTerms,
  getHref,
  isSaved,
  onActivate,
  onToggleSave,
}: ResultsListProps) {
  return (
    <ul className={styles.list} aria-label="Zoekresultaten">
      {vacancies.map((v) => (
        <li key={v.id}>
          <VacancyCard
            vacancy={v}
            href={getHref(v)}
            selected={v.id === selectedId}
            saved={isSaved(v.id)}
            highlightTerms={highlightTerms}
            onActivate={onActivate}
            onToggleSave={onToggleSave}
          />
        </li>
      ))}
    </ul>
  );
}

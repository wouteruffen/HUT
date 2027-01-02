import { Link } from 'react-router-dom';
import { R_VACANCIES } from '../data/vacancies';
import { countResults } from '../lib/search';
import { EMPTY_PRACTICAL, hasPractical, resultsUrl, type Journey, type RedesignState } from '../lib/state';
import styles from '../pages/explore.module.css';

interface VacancyCtaProps {
  /** Bouwt de zoekstatus voor dit vakgebied of deze functie. */
  results: (journey: Journey) => RedesignState;
  journey: Journey;
}

/** Hoofdactie naar de vacatures. Praktische voorkeuren tellen mee, met altijd een weg naar alles. */
export function VacancyCta({ results, journey }: VacancyCtaProps) {
  const all = results({ ...journey, practical: EMPTY_PRACTICAL });
  const total = countResults(R_VACANCIES, all);
  const matching = countResults(R_VACANCIES, results(journey));
  const limited = hasPractical(journey.practical) && matching < total;
  if (!limited) {
    return (
      <Link to={resultsUrl(results(journey))} className={styles.next}>
        Bekijk vacatures ({total})
      </Link>
    );
  }
  return (
    <>
      <Link to={resultsUrl(matching > 0 ? results(journey) : all)} className={styles.next}>
        {matching > 0 ? `Bekijk vacatures die bij je voorkeuren passen (${matching})` : `Bekijk alle vacatures (${total})`}
      </Link>
      {matching > 0 ? (
        <Link to={resultsUrl(all)} className={styles.back}>
          Bekijk alle vacatures ({total})
        </Link>
      ) : (
        <p className={styles.ctaNote}>Met je praktische voorkeuren (zoals plaats en uren) zijn er nu geen vacatures. Daarom zie je ze hier allemaal.</p>
      )}
    </>
  );
}

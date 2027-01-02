import { Link, useNavigate } from 'react-router-dom';
import type { Vacancy } from '../../types/vacancy';
import { useVacancyActions } from '../../hooks/useVacancyActions';
import { exampleVacancyUrl, type Journey } from '../lib/state';
import { RedesignCard } from './RedesignCard';
import styles from '../pages/explore.module.css';

interface ExampleVacanciesProps {
  vacancies: Vacancy[];
  journey: Journey;
  from: 'vakgebied' | 'functie';
  moreHref: string;
}

const EXAMPLE_COUNT = 3;

/** De nieuwste vacatures bij een vakgebied of functie, duidelijk los van de voorbeeldfuncties. */
export function ExampleVacancies({ vacancies, journey, from, moreHref }: ExampleVacanciesProps) {
  const navigate = useNavigate();
  const actions = useVacancyActions();
  const newest = [...vacancies].sort((a, b) => a.postedDaysAgo - b.postedDaysAgo).slice(0, EXAMPLE_COUNT);
  return (
    <section className={styles.block} aria-labelledby="voorbeelden">
      <h2 id="voorbeelden" className={styles.blockTitle}>
        Vacatures om een idee te krijgen
      </h2>
      <p className={styles.blockIntro}>Deze vacatures en bedrijven zijn verzonnen voor dit prototype.</p>
      <ul className={styles.examples}>
        {newest.map((v) => (
          <li key={v.id}>
            <RedesignCard
              vacancy={v}
              href={exampleVacancyUrl(v.id, journey, from)}
              headingLevel={3}
              saved={actions.isSaved(v.id)}
              onActivate={() => navigate(exampleVacancyUrl(v.id, journey, from))}
              onToggleSave={actions.toggleSave}
            />
          </li>
        ))}
      </ul>
      {vacancies.length > EXAMPLE_COUNT && (
        <Link to={moreHref} className={styles.moreLink}>
          Bekijk alle {vacancies.length} vacatures
        </Link>
      )}
    </section>
  );
}

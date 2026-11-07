import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { VACANCIES } from '../../data/vacancies';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useVacancyActions } from '../../hooks/useVacancyActions';
import { formatCount } from '../../lib/format';
import { Icon } from '../../components/common/Icon';
import { getDirection } from '../data/directions';
import { RedesignLayout } from '../components/RedesignLayout';
import { RedesignCard } from '../components/RedesignCard';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { describeDirection, vacanciesInDirection } from '../lib/suggest';
import {
  EMPTY_STATE,
  R_ROUTES,
  directionResultsUrl,
  directionUrl,
  exploreUrl,
  hasPrefs,
  parsePrefs,
  vacancyUrl,
  withDirection,
} from '../lib/state';
import styles from './explore.module.css';

const EXAMPLE_COUNT = 3;

/** Uitleg over één richting: werkzaamheden, opleiding, functies en verschillen (R02, R03). */
export function DirectionPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const actions = useVacancyActions();
  const prefs = parsePrefs(params);
  const direction = getDirection(params.get('id') ?? undefined);
  useDocumentTitle(direction ? `Richting: ${direction.name}` : 'Richting niet gevonden', REDESIGN_TITLE_SUFFIX);

  if (!direction) {
    return (
      <RedesignLayout>
        <div className={styles.page}>
          <h1 className={styles.title}>Deze richting bestaat niet.</h1>
          <p>
            <Link to={exploreUrl(prefs)}>Terug naar Ontdek wat bij je past</Link>
          </p>
        </div>
      </RedesignLayout>
    );
  }

  const suggestion = describeDirection(direction, prefs, VACANCIES);
  const vacancies = vacanciesInDirection(VACANCIES, direction.id).sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
  const listState = withDirection({ ...EMPTY_STATE, prefs }, direction.id);
  const exampleHref = (id: string) => `${vacancyUrl(listState, id)}&van=richting`;

  return (
    <RedesignLayout>
      <div className={styles.page}>
        <Link to={exploreUrl(prefs, 4)} className={styles.backLink}>
          <Icon name="arrowBack" size={20} />
          {hasPrefs(prefs) ? 'Terug naar je suggesties' : 'Terug naar Ontdek wat bij je past'}
        </Link>

        <header className={styles.directionHeader}>
          <p className={styles.eyebrow}>Richting</p>
          <h1 className={styles.title}>{direction.name}</h1>
          <p className={styles.lead}>{direction.summary}</p>
          {suggestion.reasons.length > 0 && (
            <p className={styles.reasonBox}>
              <strong>Waarom deze richting: </strong>
              {suggestion.reasons.join(' ')}
            </p>
          )}
          <div className={styles.headerActions}>
            <Link to={directionResultsUrl(direction.id, prefs)} className={styles.next}>
              Bekijk vacatures ({formatCount(vacancies.length, 'vacature', 'vacatures')})
            </Link>
            <Link to={exploreUrl(prefs, 1)} className={styles.back}>
              Pas je voorkeuren aan
            </Link>
          </div>
        </header>

        <div className={styles.infoGrid}>
          <section className={styles.infoBox}>
            <h2>Wat doe je op een werkdag?</h2>
            <ul>
              {direction.dailyActivities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>
          <section className={styles.infoBox}>
            <h2>Welke opleiding of ervaring heb je nodig?</h2>
            <p>{direction.education}</p>
            {suggestion.educationFitCount !== undefined && (
              <p className={styles.fitNote}>
                {suggestion.educationFitCount} van de {vacancies.length} vacatures vragen geen hoger niveau dan je opleiding.
              </p>
            )}
          </section>
        </div>

        <section className={styles.block} aria-labelledby="functies">
          <h2 id="functies" className={styles.blockTitle}>
            Functies binnen deze richting en hoe ze verschillen
          </h2>
          <ul className={styles.roles}>
            {direction.roles.map((r) => (
              <li key={r.id} className={styles.role}>
                <h3>{r.name}</h3>
                <p>{r.does}</p>
                <dl>
                  <dt>Opleiding</dt>
                  <dd>{r.education}</dd>
                  <dt>Verschil</dt>
                  <dd>{r.differs}</dd>
                </dl>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.block} aria-labelledby="voorbeelden">
          <h2 id="voorbeelden" className={styles.blockTitle}>
            Voorbeeldvacatures
          </h2>
          <ul className={styles.examples}>
            {vacancies.slice(0, EXAMPLE_COUNT).map((v) => (
              <li key={v.id}>
                <RedesignCard
                  vacancy={v}
                  href={exampleHref(v.id)}
                  headingLevel={3}
                  saved={actions.isSaved(v.id)}
                  onActivate={() => navigate(exampleHref(v.id))}
                  onToggleSave={actions.toggleSave}
                />
              </li>
            ))}
          </ul>
          {vacancies.length > EXAMPLE_COUNT && (
            <Link to={directionResultsUrl(direction.id, prefs)} className={styles.moreLink}>
              Bekijk alle {vacancies.length} vacatures in deze richting
            </Link>
          )}
        </section>

        <section className={styles.block} aria-labelledby="verwant">
          <h2 id="verwant" className={styles.blockTitle}>
            Past dit niet helemaal? Verwante richtingen
          </h2>
          <ul className={styles.altList}>
            {direction.related.map((r) => {
              const other = getDirection(r.id);
              if (!other) return null;
              return (
                <li key={r.id}>
                  <div>
                    <Link to={directionUrl(r.id, prefs)} className={styles.altName}>
                      {other.name}
                    </Link>
                    <span className={styles.altDiff}>Verschil: {r.difference}</span>
                  </div>
                  <Link to={directionResultsUrl(r.id, prefs)} className={styles.altVacancies}>
                    Bekijk vacatures
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <p className={styles.footerNote}>
          Liever zelf zoeken? <Link to={R_ROUTES.home}>Vacatures zoeken</Link>
          <br />
          De uitleg bij richtingen en functies is algemeen en vereenvoudigd, opgesteld voor dit prototype.
        </p>
      </div>
    </RedesignLayout>
  );
}

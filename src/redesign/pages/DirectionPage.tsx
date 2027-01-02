import { Link, useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getDirection } from '../data/directions';
import { entryRank } from '../data/entry';
import { R_VACANCIES } from '../data/vacancies';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ExampleVacancies } from '../components/ExampleVacancies';
import { RedesignLayout } from '../components/RedesignLayout';
import { RoleCard } from '../components/RoleCard';
import { SectorLinks } from '../components/SectorLinks';
import { VacancyCta } from '../components/VacancyCta';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { sectorsForDirection } from '../lib/catalog';
import { describeDirection, vacanciesInDirection } from '../lib/suggest';
import {
  EMPTY_PRACTICAL,
  RESULT_STEP,
  catalogUrl,
  directionResultsState,
  exploreUrl,
  hasPractical,
  hasPrefs,
  originLink,
  parseJourney,
  resultsUrl,
} from '../lib/state';
import { AlternativeItem, FooterNote } from './ExplorePage';
import styles from './explore.module.css';

/** Uitleg over één vakgebied: werkdag, functies, sectoren, vacatures en verschillen (R02, R03). */
export function DirectionPage() {
  const [params] = useSearchParams();
  const journey = parseJourney(params);
  const { prefs, practical } = journey;
  const direction = getDirection(params.get('id') ?? undefined);
  useDocumentTitle(direction ? `Vakgebied: ${direction.name}` : 'Vakgebied niet gevonden', REDESIGN_TITLE_SUFFIX);

  if (!direction) {
    return (
      <RedesignLayout>
        <div className={styles.page}>
          <h1 className={styles.title}>Dit vakgebied bestaat niet.</h1>
          <p className={styles.lead}>
            <Link to={catalogUrl('', undefined, journey)}>Bekijk alle vakgebieden</Link>
          </p>
        </div>
      </RedesignLayout>
    );
  }

  const suggestion = describeDirection(direction, prefs, R_VACANCIES);
  const roles = [...direction.roles].sort((a, b) => entryRank(a.entry) - entryRank(b.entry));

  return (
    <RedesignLayout>
      <div className={styles.page}>
        <Breadcrumbs trail={[originLink(journey)]} current={direction.name} />

        <header className={styles.directionHeader}>
          <p className={styles.eyebrow}>Vakgebied</p>
          <h1 className={styles.title}>{direction.name}</h1>
          <p className={styles.lead}>{direction.summary}</p>
          {(suggestion.reasons.length > 0 || suggestion.caution) && (
            <div className={styles.reasonBox}>
              <h2>Hoe dit aansluit bij je antwoorden</h2>
              <ul>
                {suggestion.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
                {suggestion.caution && <li>{suggestion.caution}</li>}
              </ul>
            </div>
          )}
          <div className={styles.headerActions}>
            <VacancyCta journey={journey} results={(j) => directionResultsState(direction.id, j)} />
            <Link to={exploreUrl(prefs, practical, hasPrefs(prefs) ? RESULT_STEP : 1)} className={styles.back}>
              {hasPrefs(prefs) ? 'Bekijk of wijzig je antwoorden' : 'Ontdek of dit bij je past'}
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
          </section>
        </div>

        <section className={styles.block} aria-labelledby="functies">
          <h2 id="functies" className={styles.blockTitle}>
            Voorbeelden van functies
          </h2>
          <p className={styles.blockIntro}>
            Dit zijn functies, geen vacatures. Functies waarin je het makkelijkst kunt beginnen, staan vooraan.
          </p>
          <ul className={styles.roles}>
            {roles.map((r) => (
              <li key={r.id}>
                <RoleCard role={r} journey={journey} />
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.block} aria-labelledby="sectoren">
          <h2 id="sectoren" className={styles.blockTitle}>
            In welke sectoren kun je dit werk doen?
          </h2>
          <p className={styles.blockIntro}>Een sector is het soort organisatie waar je werkt. Hetzelfde werk komt vaak in meerdere sectoren voor.</p>
          <SectorLinks
            sectors={sectorsForDirection(direction, R_VACANCIES, journey)}
            filtered={hasPractical(practical)}
            href={(id) => resultsUrl(directionResultsState(direction.id, journey, id))}
          />
        </section>

        <ExampleVacancies
          vacancies={vacanciesInDirection(R_VACANCIES, direction.id)}
          journey={journey}
          from="vakgebied"
          moreHref={resultsUrl(directionResultsState(direction.id, { ...journey, practical: EMPTY_PRACTICAL }))}
        />

        <section className={styles.block} aria-labelledby="verwant">
          <h2 id="verwant" className={styles.blockTitle}>
            Past dit niet helemaal? Verwante vakgebieden
          </h2>
          <ul className={styles.altList}>
            {direction.related.map((r) => (
              <AlternativeItem key={r.id} id={r.id} difference={r.difference} journey={journey} />
            ))}
          </ul>
        </section>

        <FooterNote />
      </div>
    </RedesignLayout>
  );
}

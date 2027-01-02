import { Link, useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ACTIVITY_SHORT, INTEREST_SHORT } from '../data/explore';
import { getDirection, getRole } from '../data/directions';
import { getEntry } from '../data/entry';
import { R_VACANCIES } from '../data/vacancies';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EntryBadge } from '../components/EntryBadge';
import { ExampleVacancies } from '../components/ExampleVacancies';
import { RedesignLayout } from '../components/RedesignLayout';
import { SectorLinks } from '../components/SectorLinks';
import { VacancyCta } from '../components/VacancyCta';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { sectorsForRole } from '../lib/catalog';
import {
  EMPTY_PRACTICAL,
  catalogUrl,
  directionUrl,
  hasPractical,
  originLink,
  parseJourney,
  resultsUrl,
  roleResultsState,
  roleUrl,
  stateFrom,
  withQuery,
} from '../lib/state';
import { roleOf } from '../lib/vacancyInfo';
import { FooterNote } from './ExplorePage';
import styles from './explore.module.css';

/** Uitleg over één functie: taken, hoe je begint, sectoren, andere titels en vacatures. */
export function RolePage() {
  const [params] = useSearchParams();
  const journey = parseJourney(params);
  const { prefs, practical } = journey;
  const entry = getRole(params.get('id') ?? undefined);
  useDocumentTitle(entry ? `Functie: ${entry.role.name}` : 'Functie niet gevonden', REDESIGN_TITLE_SUFFIX);

  if (!entry) {
    return (
      <RedesignLayout>
        <div className={styles.page}>
          <h1 className={styles.title}>Deze functie bestaat niet.</h1>
          <p className={styles.lead}>
            <Link to={catalogUrl('', undefined, journey)}>Zoek een functie in alle vakgebieden</Link>
          </p>
        </div>
      </RedesignLayout>
    );
  }

  const { role, direction } = entry;
  const sectors = sectorsForRole(entry, R_VACANCIES, journey);
  const siblings = direction.roles.filter((r) => r.id !== role.id);
  const alsoIn = (role.alsoIn ?? []).flatMap((id) => getDirection(id) ?? []);
  const traits = [
    ...role.likes.map((id) => ({ key: id, label: ACTIVITY_SHORT[id], chosen: prefs.activities.includes(id) })),
    ...(role.topics ?? direction.interests).map((id) => ({
      key: `onderwerp-${id}`,
      label: INTEREST_SHORT[id],
      chosen: prefs.interests.includes(id),
    })),
  ];

  return (
    <RedesignLayout>
      <div className={styles.page}>
        <Breadcrumbs
          trail={[originLink(journey), { to: directionUrl(direction.id, journey), label: direction.name }]}
          current={role.name}
        />

        <header className={styles.directionHeader}>
          <p className={styles.eyebrow}>Voorbeeldfunctie in {direction.name}</p>
          <h1 className={styles.title}>{role.name}</h1>
          <p className={styles.lead}>{role.does}</p>
          <div className={styles.headerActions}>
            <VacancyCta journey={journey} results={(j) => roleResultsState(role.id, j)} />
          </div>
        </header>

        <div className={styles.infoGrid}>
          <section className={styles.infoBox}>
            <h2>Wat doe je vaak?</h2>
            <ul>
              {role.tasks.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <section className={styles.infoBox}>
            <h2>Hoe kun je beginnen?</h2>
            <EntryBadge entry={role.entry} />
            <p className={styles.entryHelp}>{getEntry(role.entry).help}</p>
            <p className={styles.entryHelp}>
              <strong>Gebruikelijk:</strong> {role.education}
            </p>
          </section>
          <section className={styles.infoBox}>
            <h2>Dit kan bij je passen als je houdt van</h2>
            <ul>
              {traits.map((t) => (
                <li key={t.key}>
                  {t.label}
                  {t.chosen && <strong> (koos jij ook)</strong>}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className={styles.block} aria-labelledby="sectoren">
          <h2 id="sectoren" className={styles.blockTitle}>
            In welke sectoren kun je dit werk doen?
          </h2>
          <p className={styles.blockIntro}>
            {sectors.length > 1
              ? 'Dezelfde functie, bij verschillende soorten organisaties.'
              : 'Deze functie komt vooral in één soort organisatie voor.'}
          </p>
          <SectorLinks
            sectors={sectors}
            filtered={hasPractical(practical)}
            href={(id) => resultsUrl(roleResultsState(role.id, journey, id))}
          />
        </section>

        <ExampleVacancies
          vacancies={R_VACANCIES.filter((v) => roleOf(v) === role.id)}
          journey={journey}
          from="functie"
          moreHref={resultsUrl(roleResultsState(role.id, { ...journey, practical: EMPTY_PRACTICAL }))}
        />

        <section className={styles.block} aria-labelledby="termen">
          <h2 id="termen" className={styles.blockTitle}>
            Andere namen om op te zoeken
          </h2>
          <p className={styles.blockIntro}>Werkgevers gebruiken verschillende titels voor vergelijkbaar werk. Klik op een titel om vacatures te zoeken.</p>
          <ul className={styles.pills}>
            {role.terms.map((t) => (
              <li key={t}>
                <Link to={resultsUrl(withQuery(stateFrom(prefs, EMPTY_PRACTICAL), t, ''))} className={styles.pill}>
                  {t}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.block} aria-labelledby="vergelijkbaar">
          <h2 id="vergelijkbaar" className={styles.blockTitle}>
            Vergelijkbare functies
          </h2>
          {role.differs && <p className={styles.blockIntro}>{role.differs}</p>}
          <ul className={styles.altList}>
            {siblings.map((r) => (
              <li key={r.id}>
                <div>
                  <Link to={roleUrl(r.id, journey)} className={styles.altName}>
                    {r.name}
                  </Link>
                  <span className={styles.altDiff}>{r.does}</span>
                </div>
                <EntryBadge entry={r.entry} />
              </li>
            ))}
          </ul>
          {alsoIn.length > 0 && (
            <p className={styles.alsoIn}>
              Ook verwant aan het vakgebied{' '}
              {alsoIn.map((d, i) => (
                <span key={d.id}>
                  {i > 0 && ' en '}
                  <Link to={directionUrl(d.id, journey)}>{d.name}</Link>
                </span>
              ))}
              .
            </p>
          )}
        </section>

        <FooterNote />
      </div>
    </RedesignLayout>
  );
}

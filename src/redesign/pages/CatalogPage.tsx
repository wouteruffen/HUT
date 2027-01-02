import { useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatCount } from '../../lib/format';
import { DIRECTIONS, DIRECTION_GROUPS, ROLES } from '../data/directions';
import { SECTORS, getSector, isSectorId } from '../data/sectors';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FieldCard } from '../components/FieldCard';
import { FieldSearch } from '../components/FieldSearch';
import { RedesignLayout } from '../components/RedesignLayout';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { useUrlSearch } from '../hooks/useUrlSearch';
import { groupsForSector } from '../lib/catalog';
import { R_ROUTES, RESULT_STEP, exploreUrl, hasPrefs, parseCatalogState, parseJourney, type Journey } from '../lib/state';
import { FooterNote } from './ExplorePage';
import styles from './explore.module.css';

/** Alle vakgebieden, gegroepeerd, met zoeken en een sectorfilter. */
export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useUrlSearch();
  const { sector } = parseCatalogState(params);
  const { prefs, practical } = parseJourney(params);
  const journey: Journey = { prefs, practical, origin: { via: 'vakgebieden', search, sector } };
  const groups = groupsForSector(sector);
  const shown = groups.reduce((n, g) => n + g.directions.length, 0);
  useDocumentTitle('Alle vakgebieden', REDESIGN_TITLE_SUFFIX);

  const setSector = (value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (isSectorId(value)) next.set('insector', value);
    else next.delete('insector');
    setParams(next, { replace: true });
  };

  return (
    <RedesignLayout decorated>
      <div className={styles.page}>
        <Breadcrumbs
          trail={[
            { to: R_ROUTES.home, label: 'Startpagina' },
            ...(hasPrefs(prefs) ? [{ to: exploreUrl(prefs, practical, RESULT_STEP), label: 'Je suggesties' }] : []),
          ]}
          current="Alle vakgebieden"
        />
        <h1 className={styles.title}>Alle vakgebieden</h1>
        <p className={styles.lead}>
          {DIRECTIONS.length} vakgebieden in {DIRECTION_GROUPS.length} groepen, met samen {ROLES.length} voorbeeldfuncties.
        </p>
        <p className={styles.disclaimer}>
          Een <strong>vakgebied</strong> is het soort werk dat je doet. Een <strong>sector</strong> is het soort organisatie waar je
          werkt. Een kok kan bijvoorbeeld in een restaurant werken, maar ook in een ziekenhuis.
        </p>

        <div className={styles.catalogTools}>
          <label className={styles.sectorField}>
            <span>Sector</span>
            <select value={sector ?? ''} onChange={(e) => setSector(e.target.value)}>
              <option value="">Alle sectoren</option>
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <FieldSearch value={search} onChange={setSearch} journey={journey} sector={sector}>
            <p className={styles.catalogStatus} role="status">
              {sector
                ? `${formatCount(shown, 'vakgebied', 'vakgebieden')} met functies in de sector ‘${getSector(sector)?.name}’`
                : 'Gegroepeerd op soort werk'}
            </p>
            {groups.map((g) => (
              <section key={g.id} className={styles.group} aria-labelledby={`groep-${g.id}`}>
                <h2 id={`groep-${g.id}`} className={styles.groupTitle}>
                  {g.name}
                </h2>
                <ul className={styles.fieldGrid}>
                  {g.directions.map((d) => (
                    <li key={d.id}>
                      <FieldCard direction={d} journey={journey} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </FieldSearch>
        </div>

        <FooterNote />
      </div>
    </RedesignLayout>
  );
}

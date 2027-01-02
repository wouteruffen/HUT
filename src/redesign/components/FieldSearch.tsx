import { useId, useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { formatCount } from '../../lib/format';
import type { SectorId } from '../data/fieldTypes';
import { R_VACANCIES } from '../data/vacancies';
import { searchCatalog } from '../lib/catalog';
import { countResults } from '../lib/search';
import { EMPTY_STATE, resultsUrl, roleUrl, withQuery, type Journey } from '../lib/state';
import { EntryBadge } from './EntryBadge';
import { FieldCard } from './FieldCard';
import styles from './FieldSearch.module.css';

interface FieldSearchProps {
  value: string;
  onChange: (value: string) => void;
  journey: Journey;
  /** Alleen functies die in deze sector voorkomen. */
  sector?: SectorId;
  /** Maximaal aantal functies in de lijst; daarna een link naar alle resultaten. */
  maxRoles?: number;
  moreHref?: string;
  /** Wat er staat zolang er niet gezocht wordt. */
  children: ReactNode;
}

const MAX_FIELDS = 4;

/** Zoekt tijdens het typen in vakgebieden en voorbeeldfuncties. Vacatures zoek je met de zoekbalk bovenaan. */
export function FieldSearch({ value, onChange, journey, sector, maxRoles, moreHref, children }: FieldSearchProps) {
  const id = useId();
  const query = value.trim();
  const found = useMemo(() => {
    const result = searchCatalog(query);
    if (!sector) return result;
    return {
      directions: result.directions.filter((d) => d.roles.some((r) => r.sectors.includes(sector))),
      roles: result.roles.filter((r) => r.role.sectors.includes(sector)),
    };
  }, [query, sector]);
  const vacancyState = withQuery(EMPTY_STATE, query, '');
  const vacancyCount = useMemo(() => (query ? countResults(R_VACANCIES, vacancyState) : 0), [query]);
  const fields = found.directions.slice(0, MAX_FIELDS);
  const roles = maxRoles ? found.roles.slice(0, maxRoles) : found.roles;
  const nothing = found.directions.length === 0 && found.roles.length === 0;

  return (
    <>
      <form role="search" aria-label="Vakgebieden en functies zoeken" className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={id} className={styles.label}>
          Zoek een vakgebied of functie
        </label>
        <div className={styles.field}>
          <Icon name="search" size={22} className={styles.icon} />
          <input
            id={id}
            type="text"
            className={styles.input}
            value={value}
            placeholder="Bijvoorbeeld: dieren, kok of cybersecurity"
            autoComplete="off"
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (
            <button type="button" className={styles.clear} aria-label="Zoekterm wissen" onClick={() => onChange('')}>
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
      </form>

      <p className="visually-hidden" role="status">
        {query &&
          (nothing
            ? `Niets gevonden voor ${query}`
            : `${formatCount(found.directions.length, 'vakgebied', 'vakgebieden')} en ${formatCount(found.roles.length, 'functie', 'functies')} gevonden`)}
      </p>

      {!query ? (
        children
      ) : (
        <div className={styles.results}>
          {nothing && (
            <div className={styles.empty}>
              <h3 className={styles.groupTitle}>Geen vakgebied of functie gevonden voor ‘{query}’</h3>
              <p>
                Controleer de spelling of probeer een algemener woord, zoals ‘zorg’, ‘techniek’ of ‘kantoor’.
                {sector && ' Je zoekt nu binnen één sector; kies ‘Alle sectoren’ om overal te zoeken.'}
              </p>
            </div>
          )}

          {fields.length > 0 && (
            <section>
              <h3 className={styles.groupTitle}>Vakgebieden</h3>
              <ul className={styles.fields}>
                {fields.map((d) => (
                  <li key={d.id}>
                    <FieldCard direction={d} journey={journey} headingLevel={4} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {roles.length > 0 && (
            <section>
              <h3 className={styles.groupTitle}>Functies</h3>
              <ul className={styles.roles}>
                {roles.map(({ role, direction }) => (
                  <li key={role.id}>
                    <Link to={roleUrl(role.id, journey)} className={styles.role}>
                      <span className={styles.roleHead}>
                        <span className={styles.roleName}>{role.name}</span>
                        <EntryBadge entry={role.entry} />
                      </span>
                      <span className={styles.roleDoes}>{role.does}</span>
                      <span className={styles.roleField}>Vakgebied: {direction.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {roles.length < found.roles.length && moreHref && (
                <Link to={moreHref} className={styles.more}>
                  Bekijk alle {found.roles.length} functies voor ‘{query}’
                </Link>
              )}
            </section>
          )}

          <div className={styles.actions}>
            {vacancyCount > 0 && (
              <Link to={resultsUrl(vacancyState)} className={styles.action}>
                Zoek ‘{query}’ in alle vacatures ({vacancyCount})
              </Link>
            )}
            <button type="button" className={styles.action} onClick={() => onChange('')}>
              Terug naar het overzicht
            </button>
          </div>
        </div>
      )}
    </>
  );
}

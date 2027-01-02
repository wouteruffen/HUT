import { Link } from 'react-router-dom';
import type { Vacancy } from '../../types/vacancy';
import { Icon } from '../../components/common/Icon';
import { DetailSection } from '../../components/vacancy/detail/DetailSection';
import { VacancyDescription } from '../../components/vacancy/detail/VacancyDescription';
import { formatPosted } from '../../lib/format';
import { getDirection, type DirectionId } from '../data/directions';
import { ACTIVITY_SHORT } from '../data/explore';
import { getEntry } from '../data/entry';
import { educationFitText } from '../lib/education';
import { directionUrl, hasPrefs, roleUrl, type ExplorePrefs, type Journey } from '../lib/state';
import { quoteList } from '../lib/suggest';
import { NOT_MENTIONED, educationLabel, experienceLabel, getVacancyContext } from '../lib/vacancyInfo';
import { VacancyFields } from './VacancyFields';
import styles from './RedesignDetail.module.css';

interface RedesignDetailProps {
  vacancy: Vacancy;
  variant: 'pane' | 'page';
  titleHref?: string;
  saved: boolean;
  prefs: ExplorePrefs;
  /** Antwoorden en praktische voorkeuren, voor links naar uitleg. */
  journey: Journey;
  /** Link naar vacatures in een ander vakgebied (met behoud van de praktische filters). */
  relatedHref: (id: DirectionId) => string;
  onApply: (v: Vacancy) => void;
  onToggleSave: (v: Vacancy) => void;
}

export function RedesignDetail({ vacancy, variant, titleHref, saved, prefs, journey, relatedHref, onApply, onToggleSave }: RedesignDetailProps) {
  const Heading = variant === 'page' ? 'h1' : 'h2';
  const context = getVacancyContext(vacancy);
  const direction = context?.direction;
  const role = context?.role;
  const otherRoles = direction?.roles.filter((r) => r.id !== role?.id) ?? [];
  const matchedActivities = direction ? prefs.activities.filter((a) => direction.activities.includes(a)) : [];
  const education = educationLabel(vacancy);

  return (
    <article className={`${styles.detail} ${styles[variant]}`} aria-label={`${vacancy.title} bij ${vacancy.company}`}>
      <header className={styles.header}>
        <Heading className={styles.title}>
          {titleHref ? (
            <Link to={titleHref} className={styles.titleLink}>
              {vacancy.title}
              <span className="visually-hidden"> (op een eigen pagina openen)</span>
            </Link>
          ) : (
            vacancy.title
          )}
        </Heading>
        <p className={styles.company}>
          <span className={styles.companyLabel}>Werkgever</span>
          <span className={styles.companyName}>{vacancy.company}</span>
          {vacancy.companyRating !== undefined && (
            <span className={styles.rating}>
              {vacancy.companyRating.toLocaleString('nl-NL')} <Icon name="star" size={14} />
              <span className="visually-hidden"> van 5</span>
            </span>
          )}
        </p>
        <p className={styles.posted}>{formatPosted(vacancy.postedDaysAgo)}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.apply} onClick={() => onApply(vacancy)}>
            {vacancy.easyApply ? 'Snelsollicitatie' : 'Solliciteren op bedrijfswebsite'}
            {!vacancy.easyApply && <Icon name="external" size={18} />}
          </button>
          <button
            type="button"
            className={`${styles.save} ${saved ? styles.saveActive : ''}`}
            aria-pressed={saved}
            onClick={() => onToggleSave(vacancy)}
          >
            <Icon name={saved ? 'bookmarkSolid' : 'bookmarkOutline'} size={20} />
            {saved ? 'Opgeslagen' : 'Opslaan'}
          </button>
        </div>
      </header>

      <DetailSection title="In het kort">
        <VacancyFields
          vacancy={vacancy}
          extra={[
            { label: 'Opleiding', value: education, missing: education === NOT_MENTIONED, icon: 'gift' },
            { label: 'Ervaring', value: experienceLabel(vacancy), icon: 'people' },
          ]}
        />
      </DetailSection>

      <DetailSection title="Wat houdt deze functie in?">
        <div className={styles.explain}>
          {role && (
            <p className={styles.roleLead}>
              <strong>{role.name}: </strong>
              {role.does}
            </p>
          )}
          <h4>Wat doe je op een werkdag?</h4>
          <ul>
            {vacancy.tasks.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <h4>Wat heb je nodig?</h4>
          <ul>
            <li>
              Opleiding: <span className={education === NOT_MENTIONED ? styles.missing : undefined}>{education}</span>
            </li>
            <li>Ervaring: {experienceLabel(vacancy)}</li>
            {vacancy.profile.slice(0, 2).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {role && (
            <p className={styles.note}>
              In het algemeen voor deze functie: {getEntry(role.entry).label.toLowerCase()}. {role.education}
            </p>
          )}

          {role && (
            <>
              <h4>Verschil met verwante functies</h4>
              {role.differs && <p>{role.differs}</p>}
              {otherRoles.length > 0 && (
                <ul className={styles.roles}>
                  {otherRoles.map((r) => (
                    <li key={r.id}>
                      <strong>{r.name}</strong>: {r.does}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
          {direction && (
            <p className={styles.directionLink}>
              {context && (
                <>
                  <Link to={roleUrl(context.role.id, journey)}>Meer over de functie {context.role.name}</Link>.{' '}
                </>
              )}
              Vakgebied: <Link to={directionUrl(direction.id, journey)}>{direction.name}</Link>. Sector: {context?.sector.name}.
            </p>
          )}
        </div>
      </DetailSection>

      {hasPrefs(prefs) && direction && (
        <DetailSection title="Past dit bij jou?">
          <ul className={styles.fit}>
            {prefs.activities.length > 0 && (
              <li>
                {matchedActivities.length > 0 ? (
                  <>
                    <Icon name="check" size={18} className={styles.fitYes} />
                    Je doet graag {quoteList(matchedActivities.map((a) => ACTIVITY_SHORT[a]))}; dat komt in dit vakgebied vaak voor.
                  </>
                ) : (
                  <>
                    <Icon name="close" size={18} className={styles.fitNo} />
                    De activiteiten die je koos, komen in dit vakgebied minder voor.
                  </>
                )}
              </li>
            )}
            {prefs.education && (
              <li>
                <Icon name="gift" size={18} className={styles.fitInfo} />
                {educationFitText(vacancy, prefs.education)}
              </li>
            )}
          </ul>
        </DetailSection>
      )}

      {direction && (
        <DetailSection title="Liever iets anders?">
          <ul className={styles.related}>
            {direction.related.map((r) => {
              const other = getDirection(r.id);
              return other ? (
                <li key={r.id}>
                  <Link to={relatedHref(r.id)} className={styles.relatedLink}>
                    {other.name}
                  </Link>
                  <span className={styles.relatedDiff}>{r.difference}</span>
                </li>
              ) : null;
            })}
          </ul>
        </DetailSection>
      )}

      <VacancyDescription vacancy={vacancy} />
    </article>
  );
}

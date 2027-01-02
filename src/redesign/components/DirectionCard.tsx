import { Link } from 'react-router-dom';
import { formatCount } from '../../lib/format';
import { Icon } from '../../components/common/Icon';
import type { DirectionSuggestion } from '../lib/suggest';
import { EMPTY_PRACTICAL, directionResultsState, directionUrl, hasPractical, resultsUrl, roleUrl, type Journey } from '../lib/state';
import styles from './DirectionCard.module.css';

interface DirectionCardProps {
  suggestion: DirectionSuggestion;
  journey: Journey;
  onReject: () => void;
}

/** Suggestie van de keuzehulp: wat het is, waarom je het ziet en welke functies erbij horen (R01, R02). */
export function DirectionCard({ suggestion, journey, onReject }: DirectionCardProps) {
  const { direction, reasons, caution, vacancyCount, practicalCount, exampleRoles } = suggestion;
  const headingId = `vakgebied-${direction.id}`;
  // Past er niets bij de praktische voorkeuren? Dan leidt de knop naar alle vacatures, niet naar een lege pagina.
  const none = practicalCount === 0;
  const limited = hasPractical(journey.practical) && practicalCount < vacancyCount;
  const vacancyJourney = none ? { ...journey, practical: EMPTY_PRACTICAL } : journey;
  return (
    <article className={styles.card} aria-labelledby={headingId}>
      <h2 className={styles.name} id={headingId}>
        {direction.name}
      </h2>
      <p className={styles.summary}>{direction.summary}</p>

      {reasons.length > 0 && (
        <div className={styles.why}>
          <h3 className={styles.label}>Waarom je dit ziet</h3>
          <ul>
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      {caution && (
        <p className={styles.caution}>
          <strong>Goed om te weten:</strong> {caution}
        </p>
      )}

      <h3 className={styles.label}>Voorbeelden van functies</h3>
      <ul className={styles.roles}>
        {exampleRoles.map((r) => (
          <li key={r.id}>
            <Link to={roleUrl(r.id, journey)} className={styles.role}>
              {r.name}
            </Link>
            <span className={styles.does}>{r.does}</span>
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        <Link to={directionUrl(direction.id, journey)} className={styles.primary}>
          Verken dit vakgebied<span className="visually-hidden">: {direction.name}</span>
        </Link>
        <Link to={resultsUrl(directionResultsState(direction.id, vacancyJourney))} className={styles.secondary}>
          {none ? `Bekijk alle vacatures (${vacancyCount})` : `Bekijk vacatures (${practicalCount})`}<span className="visually-hidden"> in {direction.name}</span>
        </Link>
      </div>
      {limited && (
        <p className={styles.countNote}>
          {none
            ? 'Nu geen vacatures die bij je praktische voorkeuren passen.'
            : `${practicalCount} van de ${formatCount(vacancyCount, 'vacature', 'vacatures')} ${practicalCount === 1 ? 'past' : 'passen'} bij je praktische voorkeuren.`}
        </p>
      )}
      <button type="button" className={styles.reject} onClick={onReject}>
        <Icon name="close" size={18} />
        Past niet bij mij<span className="visually-hidden">: {direction.name} verbergen</span>
      </button>
    </article>
  );
}

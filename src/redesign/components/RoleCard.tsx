import { Link } from 'react-router-dom';
import { formatCount } from '../../lib/format';
import type { RoleProfile } from '../data/directions';
import { R_VACANCIES } from '../data/vacancies';
import { countResults } from '../lib/search';
import { resultsUrl, roleResultsState, roleUrl, type Journey } from '../lib/state';
import { EntryBadge } from './EntryBadge';
import styles from './RoleCard.module.css';

/** Voorbeeldfunctie: wat je doet, hoe je begint en waar je verder kunt kijken. Dit is geen vacature. */
export function RoleCard({ role, journey }: { role: RoleProfile; journey: Journey }) {
  const results = roleResultsState(role.id, journey);
  const count = countResults(R_VACANCIES, results);
  return (
    <article className={styles.card}>
      <EntryBadge entry={role.entry} />
      <h3 className={styles.name}>{role.name}</h3>
      <p className={styles.does}>{role.does}</p>
      <p className={styles.education}>{role.education}</p>
      <div className={styles.links}>
        <Link to={roleUrl(role.id, journey)}>
          Meer over deze functie<span className="visually-hidden">: {role.name}</span>
        </Link>
        <Link to={resultsUrl(results)}>
          {formatCount(count, 'vacature', 'vacatures')}
          <span className="visually-hidden"> voor {role.name}</span>
        </Link>
      </div>
    </article>
  );
}

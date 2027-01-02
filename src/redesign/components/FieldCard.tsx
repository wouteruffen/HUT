import { Link } from 'react-router-dom';
import { formatCount } from '../../lib/format';
import type { Direction } from '../data/directions';
import { R_VACANCIES } from '../data/vacancies';
import { rankRoles, vacanciesInDirection } from '../lib/suggest';
import { EMPTY_PREFS, directionUrl, type Journey } from '../lib/state';
import styles from './FieldCard.module.css';

interface FieldCardProps {
  direction: Direction;
  journey: Journey;
  headingLevel?: 3 | 4;
}

/** Vakgebied als kaart. De hele kaart is één link: groot klikdoel en één tabstop. */
export function FieldCard({ direction, journey, headingLevel = 3 }: FieldCardProps) {
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  const examples = rankRoles(direction, EMPTY_PREFS)
    .slice(0, 3)
    .map((r) => r.name)
    .join(', ');
  const count = vacanciesInDirection(R_VACANCIES, direction.id).length;
  return (
    <Link to={directionUrl(direction.id, journey)} className={styles.card}>
      <Heading className={styles.name}>{direction.name}</Heading>
      <p className={styles.examples}>Bijvoorbeeld: {examples}</p>
      <p className={styles.meta}>
        {formatCount(direction.roles.length, 'voorbeeldfunctie', 'voorbeeldfuncties')} · {formatCount(count, 'vacature', 'vacatures')}
      </p>
    </Link>
  );
}

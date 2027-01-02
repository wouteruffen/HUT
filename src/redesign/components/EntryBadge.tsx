import { getEntry } from '../data/entry';
import type { EntryLevel } from '../data/fieldTypes';
import styles from './EntryBadge.module.css';

/** Hoe je meestal in een functie begint, in een paar woorden. De uitleg staat er altijd als tekst bij. */
export function EntryBadge({ entry }: { entry: EntryLevel }) {
  return <span className={`${styles.badge} ${entry === 'starter' ? styles.starter : ''}`}>{getEntry(entry).label}</span>;
}

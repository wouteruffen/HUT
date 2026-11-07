import { formatCount } from '../../lib/format';
import type { AlternativeTerm } from '../lib/search';
import styles from './AlternativeTerms.module.css';

interface AlternativeTermsProps {
  query: string;
  total: number;
  terms: AlternativeTerm[];
  onChoose: (term: AlternativeTerm) => void;
}

/** Verwante zoektermen bij weinig of geen resultaten. Er verandert pas iets als de gebruiker er één kiest. */
export function AlternativeTerms({ query, total, terms, onChoose }: AlternativeTermsProps) {
  if (terms.length === 0) return null;
  return (
    <aside className={styles.box} aria-labelledby="alt-termen-titel">
      <h2 id="alt-termen-titel" className={styles.title}>
        {total === 0 ? `Geen vacatures voor ‘${query}’` : `Weinig vacatures voor ‘${query}’`}: probeer een andere zoekterm
      </h2>
      <p className={styles.help}>
        Je locatie en filters blijven staan. Je zoekopdracht verandert alleen als je zelf een zoekterm kiest.
      </p>
      <ul className={styles.list}>
        {terms.map((t) => (
          <li key={t.term}>
            <button type="button" className={styles.term} onClick={() => onChoose(t)}>
              Zoek op ‘{t.term}’ <span className={styles.count}>{formatCount(t.count, 'vacature', 'vacatures')}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

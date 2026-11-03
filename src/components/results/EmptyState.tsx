import styles from './EmptyState.module.css';

export type EmptyStateKind = 'no-results' | 'filtered-out' | 'unknown-location';

interface EmptyStateProps {
  kind: EmptyStateKind;
  query: string;
  location: string;
  onClearFilters: () => void;
}

const SEARCH_TIPS = [
  'Controleer of alle woorden goed zijn gespeld.',
  'Probeer een andere of algemenere zoekterm.',
  'Gebruik een synoniem, bijvoorbeeld "ontwikkelaar" in plaats van "developer".',
  'Zoek in een grotere omgeving of laat het locatieveld leeg.',
];

export function EmptyState({ kind, query, location, onClearFilters }: EmptyStateProps) {
  if (kind === 'filtered-out') {
    return (
      <div className={styles.empty}>
        <h2 className={styles.title}>Er zijn geen vacatures die aan alle gekozen filters voldoen.</h2>
        <p>Verwijder een of meer filters om meer resultaten te zien.</p>
        <button type="button" className={styles.button} onClick={onClearFilters}>
          Alle filters wissen
        </button>
      </div>
    );
  }

  if (kind === 'unknown-location') {
    return (
      <div className={styles.empty}>
        <h2 className={styles.title}>We konden de locatie ‘{location}’ niet vinden.</h2>
        <p>Vul een plaatsnaam of provincie in, of typ ‘op afstand’ om vacatures te vinden waarbij je thuis kunt werken.</p>
      </div>
    );
  }

  return (
    <div className={styles.empty}>
      <h2 className={styles.title}>
        {query ? (
          <>De zoekopdracht ‘{query}’ heeft geen overeenkomsten met vacatures opgeleverd.</>
        ) : (
          <>Er zijn geen vacatures gevonden{location ? ` in ${location}` : ''}.</>
        )}
      </h2>
      <p className={styles.tipsTitle}>Zoektips:</p>
      <ul className={styles.tips}>
        {SEARCH_TIPS.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </div>
  );
}

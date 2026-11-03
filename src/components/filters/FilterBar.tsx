import type { Facet } from '../../lib/search';
import { FilterPill } from './FilterPill';
import styles from './FilterBar.module.css';

export type FacetId = Facet['id'];

interface FilterBarProps {
  facets: Facet[];
  /** Volgorde van de filterknoppen; ids die niet in de lijst staan worden niet getoond. */
  order: FacetId[];
  onSelect: (id: FacetId, value: string) => void;
  onClear: (id: FacetId) => void;
  onClearAll: () => void;
}

export function FilterBar({ facets, order, onSelect, onClear, onClearAll }: FilterBarProps) {
  const byId = new Map(facets.map((f) => [f.id, f]));
  const visible = order
    .map((id) => byId.get(id))
    .filter((f): f is Facet => f !== undefined && (f.options.length > 0 || f.selected.length > 0));
  const activeCount = facets.filter((f) => f.selected.length > 0).length;

  if (visible.length === 0) return null;

  return (
    <div className={styles.bar} role="region" aria-label="Filters">
      <ul className={styles.list}>
        {visible.map((facet) => (
          <li key={facet.id}>
            <FilterPill
              label={facet.label}
              options={facet.options}
              selected={facet.selected}
              selection={facet.selection}
              defaultValue={facet.defaultValue}
              onSelect={(value) => onSelect(facet.id, value)}
              onClear={() => onClear(facet.id)}
            />
          </li>
        ))}
        {activeCount > 0 && (
          <li>
            <button type="button" className={styles.clearAll} onClick={onClearAll}>
              Alle filters wissen
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

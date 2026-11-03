import { useId, useState, type FormEvent } from 'react';
import { Icon, type IconName } from '../common/Icon';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  initialQuery?: string;
  initialLocation?: string;
  onSearch: (query: string, location: string) => void;
  /** 'large' op de startpagina, 'default' boven de zoekresultaten. */
  size?: 'large' | 'default';
}

export const SEARCH_LABELS = {
  queryLabel: 'Wat',
  queryPlaceholder: 'Functie, trefwoorden of bedrijf',
  locationLabel: 'Waar',
  locationPlaceholder: "Plaats, provincie of 'op afstand'",
  submit: 'Vacatures zoeken',
};

/**
 * Zoekbalk met twee velden en één knop. Houdt eigen invoerstatus bij; geef een
 * `key` mee om de velden te resetten wanneer de zoekopdracht van buitenaf verandert.
 */
export function SearchBar({ initialQuery = '', initialLocation = '', onSearch, size = 'default' }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(query.trim(), location.trim());
  };

  return (
    <form role="search" className={`${styles.bar} ${size === 'large' ? styles.large : ''}`} onSubmit={submit}>
      <SearchField
        icon="search"
        label={SEARCH_LABELS.queryLabel}
        placeholder={SEARCH_LABELS.queryPlaceholder}
        value={query}
        onChange={setQuery}
        clearLabel="Zoekterm wissen"
      />
      <span className={styles.divider} aria-hidden="true" />
      <SearchField
        icon="location"
        label={SEARCH_LABELS.locationLabel}
        placeholder={SEARCH_LABELS.locationPlaceholder}
        value={location}
        onChange={setLocation}
        clearLabel="Locatie wissen"
      />
      <button type="submit" className={styles.submit}>
        {SEARCH_LABELS.submit}
      </button>
    </form>
  );
}

interface SearchFieldProps {
  icon: IconName;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  clearLabel: string;
}

function SearchField({ icon, label, placeholder, value, onChange, clearLabel }: SearchFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <Icon name={icon} size={22} className={styles.fieldIcon} />
      <input
        id={id}
        type="text"
        className={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
      {value && (
        <button type="button" className={styles.clear} onClick={() => onChange('')} aria-label={clearLabel}>
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  );
}

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Icon, type IconName } from '../common/Icon';
import styles from './SearchBar.module.css';

export interface SearchSuggestions {
  /** Getoond onder "Wat" ("Suggesties zoeken"). */
  query: string[];
  /** Getoond onder "Waar". */
  location: string[];
}

interface SearchBarProps {
  initialQuery?: string;
  initialLocation?: string;
  onSearch: (query: string, location: string) => void;
  /** Optioneel: uitklaplijst met suggesties onder beide velden (alleen het origineel gebruikt dit). */
  suggestions?: SearchSuggestions;
}

export const SEARCH_LABELS = {
  queryLabel: 'Wat',
  queryPlaceholder: 'Functie, trefwoorden of bedrijf',
  locationLabel: 'Waar',
  locationPlaceholder: "Plaats, provincie of 'op afstand'",
  submit: 'Vacatures zoeken',
};

/** Maximaal aantal suggesties in de lijst. */
const MAX_SUGGESTIONS = 10;

/**
 * Zoekbalk met twee velden en één knop. Houdt eigen invoerstatus bij; geef een
 * `key` mee om de velden te resetten wanneer de zoekopdracht van buitenaf verandert.
 */
export function SearchBar({ initialQuery = '', initialLocation = '', onSearch, suggestions }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(query.trim(), location.trim());
  };

  return (
    <form role="search" className={styles.bar} onSubmit={submit}>
      <SearchField
        icon="search"
        label={SEARCH_LABELS.queryLabel}
        placeholder={SEARCH_LABELS.queryPlaceholder}
        value={query}
        onChange={setQuery}
        clearLabel="Zoekterm wissen"
        suggestions={suggestions?.query}
        suggestionsTitle="Suggesties zoeken"
        suggestionIcon="search"
      />
      <span className={styles.divider} aria-hidden="true" />
      <SearchField
        icon="locationOutline"
        label={SEARCH_LABELS.locationLabel}
        placeholder={SEARCH_LABELS.locationPlaceholder}
        value={location}
        onChange={setLocation}
        clearLabel="Locatie wissen"
        suggestions={suggestions?.location}
        suggestionIcon="locationOutline"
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
  suggestions?: string[];
  suggestionsTitle?: string;
  suggestionIcon: IconName;
}

function SearchField({
  icon,
  label,
  placeholder,
  value,
  onChange,
  clearLabel,
  suggestions,
  suggestionsTitle,
  suggestionIcon,
}: SearchFieldProps) {
  const id = useId();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  // Leeg veld: de vaste lijst. Bij typen: suggesties die de tekst bevatten (begin van een woord eerst).
  const needle = value.trim().toLowerCase();
  const items = (suggestions ?? [])
    .filter((s) => !needle || (s.toLowerCase().includes(needle) && s.toLowerCase() !== needle))
    .sort((a, b) => (needle ? Number(!a.toLowerCase().startsWith(needle)) - Number(!b.toLowerCase().startsWith(needle)) : 0))
    .slice(0, MAX_SUGGESTIONS);
  const showList = open && items.length > 0;

  const choose = (item: string) => {
    onChange(item);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'Enter' && showList && active >= 0) {
      e.preventDefault();
      choose(items[active]);
    }
  };

  return (
    <div className={styles.field}>
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <Icon name={icon} size={24} className={styles.fieldIcon} />
      <input
        ref={inputRef}
        id={id}
        type="text"
        className={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => suggestions && setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        autoComplete="off"
        role={suggestions ? 'combobox' : undefined}
        aria-expanded={suggestions ? showList : undefined}
        aria-controls={suggestions ? listId : undefined}
        aria-autocomplete={suggestions ? 'list' : undefined}
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
      />
      {value && (
        <button type="button" className={styles.clear} onClick={() => onChange('')} aria-label={clearLabel}>
          <Icon name="close" size={18} />
        </button>
      )}
      {showList && (
        <div className={styles.suggestions}>
          {suggestionsTitle && !needle && <p className={styles.suggestionsTitle}>{suggestionsTitle}</p>}
          <ul id={listId} role="listbox" aria-label={suggestionsTitle ?? label}>
            {items.map((item, i) => (
              <li
                key={item}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={`${styles.suggestion} ${i === active ? styles.suggestionActive : ''}`}
                // mousedown i.p.v. click: gebeurt vóór de blur van het veld.
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(item);
                }}
              >
                <Icon name={suggestionIcon} size={20} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { CITIES, PROVINCES } from '../../data/locations';
import { resolveLocation, type FacetOption } from '../../lib/search';
import { formatNumber } from '../../lib/format';
import { Icon } from '../../components/common/Icon';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { SPLIT_VIEW_MEDIA_QUERY } from '../../config/search';
import { getDirection } from '../data/directions';
import { MORE_FILTER_IDS, R_FILTERS, type RFilterId } from '../lib/filters';
import type { RFacets } from '../lib/search';
import type { RedesignState } from '../lib/state';
import styles from './FilterPanel.module.css';

interface FilterPanelProps {
  state: RedesignState;
  facets: RFacets;
  activeCount: number;
  onLocation: (location: string) => void;
  onRadius: (km: number) => void;
  onToggle: (id: RFilterId, value: string) => void;
  onSetSingle: (id: RFilterId, value: string | undefined) => void;
}

/**
 * Praktische voorkeuren, altijd zichtbaar met een eigen label (R04). Elke optie toont
 * hoeveel vacatures je overhoudt als je hem kiest.
 */
export function FilterPanel({ state, facets, activeCount, onLocation, onRadius, onToggle, onSetSingle }: FilterPanelProps) {
  const wide = useMediaQuery(SPLIT_VIEW_MEDIA_QUERY);
  const [openOnNarrow, setOpenOnNarrow] = useState(false);
  const moreActive = MORE_FILTER_IDS.filter((id) => (state.filters[id]?.length ?? 0) > 0).length + (state.filters.direction ? 1 : 0) + (state.filters.role ? 1 : 0);
  // Functies kies je binnen een vakgebied; een lijst met alle functies zou te lang zijn.
  const fieldRoles = getDirection(state.filters.direction?.[0])?.roles.map((r) => r.id);
  const [showMore, setShowMore] = useState(moreActive > 0);
  const panelId = useId();
  const moreId = useId();
  const open = wide || openOnNarrow;

  return (
    <section className={styles.panel} aria-labelledby={`${panelId}-title`}>
      <div className={styles.head}>
        {wide ? (
          <h2 className={styles.title} id={`${panelId}-title`}>
            Praktische voorkeuren
          </h2>
        ) : (
          <h2 className={styles.title} id={`${panelId}-title`}>
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-controls={`${panelId}-body`}
              onClick={() => setOpenOnNarrow((o) => !o)}
            >
              <span>
                Filters aanpassen{activeCount > 0 ? ` (${activeCount} actief)` : ''}
                <span className={styles.toggleHint}>Locatie, afstand, uren per week, dienstverband</span>
              </span>
              <Icon name="chevronDown" size={22} className={open ? styles.chevronOpen : undefined} />
            </button>
          </h2>
        )}
        {open && (
          <button
            type="button"
            className={styles.moreToggle}
            aria-expanded={showMore}
            aria-controls={moreId}
            onClick={() => setShowMore((s) => !s)}
          >
            {showMore ? 'Minder filters' : `Meer filters${moreActive > 0 ? ` (${moreActive})` : ''}`}
            <Icon name="chevronDown" size={18} className={showMore ? styles.chevronOpen : undefined} />
          </button>
        )}
      </div>

      {open && (
        <div id={`${panelId}-body`}>
          <div className={styles.grid}>
            <LocationField value={state.location} onApply={onLocation} />
            <RadiusField state={state} facets={facets} onRadius={onRadius} />
            <ChipGroup id="hours" facets={facets} selected={state.filters.hours ?? []} onToggle={onToggle} hint="Je kunt meerdere kiezen." />
            <ChipGroup
              id="contract"
              facets={facets}
              selected={state.filters.contract ?? []}
              onToggle={onToggle}
              highlight
              hint="Soort contract. Je kunt meerdere kiezen."
              extra={
                <label className={styles.exclude}>
                  <input
                    type="checkbox"
                    checked={(state.filters.internship ?? []).includes('uitsluiten')}
                    onChange={() => onToggle('internship', 'uitsluiten')}
                  />
                  <span>Stages uitsluiten</span>
                  <span className={styles.chipCount} aria-label={`${facets.internship[0].count} vacatures`}>
                    {formatNumber(facets.internship[0].count)}
                  </span>
                </label>
              }
            />
          </div>

          {showMore && (
            <div className={styles.more} id={moreId}>
              <SelectFilter id="direction" options={facets.direction} value={state.filters.direction?.[0]} onChange={(v) => onSetSingle('direction', v)} />
              {fieldRoles && (
                <SelectFilter
                  id="role"
                  options={facets.role.filter((o) => fieldRoles.includes(o.value))}
                  value={state.filters.role?.[0]}
                  onChange={(v) => onSetSingle('role', v)}
                />
              )}
              {MORE_FILTER_IDS.map((id) => (
                <SelectFilter key={id} id={id} options={facets[id]} value={state.filters[id]?.[0]} onChange={(v) => onSetSingle(id, v)} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/* ---------- Locatie ---------- */

const LOCATION_SUGGESTIONS = [...new Set(['Op afstand', ...CITIES.map((c) => c.name), ...PROVINCES])];

export function LocationField({ value, onApply }: { value: string; onApply: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    setDraft(value);
  }, [value]);
  const id = useId();
  const listId = useId();
  const commit = () => {
    if (draft.trim() !== value) onApply(draft.trim());
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    commit();
  };
  return (
    <form className={styles.field} onSubmit={submit}>
      <label htmlFor={id} className={styles.label}>
        <Icon name="location" size={18} /> Locatie
      </label>
      <div className={styles.locationRow}>
        <input
          id={id}
          className={styles.input}
          type="text"
          list={listId}
          value={draft}
          placeholder="Plaats of provincie"
          autoComplete="off"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          aria-describedby={`${id}-hint`}
        />
        {value && (
          <button
            type="button"
            className={styles.inputClear}
            aria-label="Locatie wissen"
            onClick={() => {
              setDraft('');
              onApply('');
            }}
          >
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      <datalist id={listId}>
        {LOCATION_SUGGESTIONS.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <p className={styles.hint} id={`${id}-hint`}>
        {resolveLocation(value).kind === 'unknown'
          ? `We kennen ‘${value}’ niet. Kies een plaats of provincie uit de lijst.`
          : value
            ? 'Wijzig en druk op Enter.'
            : 'Leeg = heel Nederland.'}
      </p>
    </form>
  );
}

/* ---------- Afstand ---------- */

export function RadiusField({ state, facets, onRadius }: { state: RedesignState; facets: RFacets; onRadius: (km: number) => void }) {
  const id = useId();
  const location = resolveLocation(state.location);
  const enabled = location.kind === 'city';
  const hint = enabled
    ? `Vanaf ${location.city.name}.`
    : location.kind === 'remote'
      ? 'Niet van toepassing bij ‘op afstand’.'
      : location.kind === 'province'
        ? 'Je zoekt in de hele provincie.'
        : 'Vul eerst een plaats in bij Locatie.';
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        <Icon name="car" size={18} /> Afstand
      </label>
      <select
        id={id}
        className={styles.select}
        value={String(state.radius)}
        disabled={!enabled}
        aria-describedby={`${id}-hint`}
        onChange={(e) => onRadius(Number(e.target.value))}
      >
        {facets.radius.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
            {enabled ? ` (${formatNumber(o.count)})` : ''}
          </option>
        ))}
      </select>
      <p className={styles.hint} id={`${id}-hint`}>
        {hint}
      </p>
    </div>
  );
}

/* ---------- Uren per week / Dienstverband ---------- */

interface ChipGroupProps {
  id: 'hours' | 'contract';
  facets: RFacets;
  selected: string[];
  onToggle: (id: RFilterId, value: string) => void;
  hint: string;
  highlight?: boolean;
  extra?: ReactNode;
}

export function ChipGroup({ id, facets, selected, onToggle, hint, highlight = false, extra }: ChipGroupProps) {
  const def = R_FILTERS[id];
  const hintId = useId();
  return (
    <fieldset className={`${styles.field} ${styles.fieldset} ${highlight ? styles.highlight : ''}`} aria-describedby={hintId}>
      <legend className={styles.label}>
        <Icon name={id === 'hours' ? 'clock' : 'briefcase'} size={18} /> {def.label}
      </legend>
      <ul className={styles.chips}>
        {facets[id].map((o) => {
          const checked = selected.includes(o.value);
          return (
            <li key={o.value}>
              <label className={`${styles.chip} ${checked ? styles.chipChecked : ''} ${o.count === 0 && !checked ? styles.chipEmpty : ''}`}>
                <input
                  type="checkbox"
                  className={styles.chipInput}
                  checked={checked}
                  onChange={() => onToggle(id, o.value)}
                />
                {checked && <Icon name="check" size={16} />}
                <span>{o.label}</span>
                <span className={styles.chipCount} aria-label={`${o.count} vacatures`}>
                  {formatNumber(o.count)}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className={styles.hint} id={hintId}>
        {hint}
      </p>
      {extra}
    </fieldset>
  );
}

/* ---------- Meer filters ---------- */

function SelectFilter({
  id,
  options,
  value,
  onChange,
}: {
  id: RFilterId;
  options: FacetOption[];
  value: string | undefined;
  onChange: (v: string | undefined) => void;
}) {
  const selectId = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={selectId} className={styles.label}>
        {R_FILTERS[id].label}
      </label>
      <select
        id={selectId}
        className={`${styles.select} ${value ? styles.selectActive : ''}`}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || undefined)}
      >
        <option value="">Alle</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label} ({formatNumber(o.count)})
          </option>
        ))}
      </select>
    </div>
  );
}

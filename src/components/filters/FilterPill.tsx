import { useEffect, useId, useRef, useState } from 'react';
import type { FacetOption } from '../../lib/search';
import { formatNumber } from '../../lib/format';
import { Icon } from '../common/Icon';
import styles from './FilterPill.module.css';

export interface FilterPillProps {
  label: string;
  options: FacetOption[];
  selected: string[];
  selection: 'single' | 'multi';
  defaultValue?: string;
  onSelect: (value: string) => void;
  onClear: () => void;
}

/** Eén filterknop met uitklapmenu. Een actieve knop toont de gekozen waarde. */
export function FilterPill({ label, options, selected, selection, defaultValue, onSelect, onClear }: FilterPillProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const active = selected.length > 0;
  const selectedLabels = options.filter((o) => selected.includes(o.value)).map((o) => o.label);
  const pillLabel = !active
    ? label
    : selection === 'single'
      ? (selectedLabels[0] ?? selected[0])
      : `${label} (${selected.length})`;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const choose = (value: string) => {
    onSelect(value);
    if (selection === 'single') {
      setOpen(false);
      buttonRef.current?.focus();
    }
  };

  const clear = () => {
    onClear();
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.pill} ${active ? styles.pillActive : ''} ${open ? styles.pillOpen : ''}`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={active ? `${label}: ${selectedLabels.join(', ') || selected.join(', ')}` : label}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={styles.pillLabel}>{pillLabel}</span>
        <Icon name="chevronDown" size={18} className={styles.chevron} />
      </button>

      {open && (
        <div className={styles.dropdown} id={menuId} role="group" aria-label={label}>
          <ul className={styles.options}>
            {options.map((option) => {
              const checked =
                selected.includes(option.value) || (!active && defaultValue !== undefined && option.value === defaultValue);
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    className={`${styles.option} ${checked ? styles.optionChecked : ''}`}
                    aria-pressed={checked}
                    onClick={() => choose(option.value)}
                  >
                    <span className={styles.check}>{checked && <Icon name="check" size={18} />}</span>
                    <span className={styles.optionLabel}>{option.label}</span>
                    <span className={styles.count}>({formatNumber(option.count)})</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {active && (
            <div className={styles.footer}>
              <button type="button" className={styles.clear} onClick={clear}>
                Filter wissen
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

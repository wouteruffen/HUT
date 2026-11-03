import { useEffect, useRef, type ReactNode } from 'react';
import styles from './VacancyPane.module.css';

interface VacancyPaneProps {
  /** Bij een andere vacature springt het paneel terug naar boven. */
  vacancyId: string;
  children: ReactNode;
}

/** Het vaste paneel rechts van de resultatenlijst, met eigen scrollgebied. */
export function VacancyPane({ vacancyId, children }: VacancyPaneProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [vacancyId]);

  return (
    <aside className={styles.pane} aria-label="Geselecteerde vacature">
      <div className={styles.scroll} ref={ref}>
        {children}
      </div>
    </aside>
  );
}

import type { ReactNode } from 'react';
import styles from './SplitView.module.css';

interface SplitViewProps {
  /** Linkerkolom: kaarten (en op de startpagina de welkomstkop). */
  list: ReactNode;
  /** Rechterkolom: het vacaturepaneel. Leeg op smalle schermen. */
  pane?: ReactNode;
}

/** Tweekoloms-indeling van startpagina en zoekresultaten (lijst 481px, paneel vult de rest). */
export function SplitView({ list, pane }: SplitViewProps) {
  return (
    <div className={`${styles.layout} ${pane ? styles.split : ''}`}>
      <div className={styles.list}>{list}</div>
      {pane}
    </div>
  );
}

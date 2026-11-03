import type { ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeTone = 'apply' | 'new' | 'response';

/** Gekleurd label boven de kaarttitel ("Eenvoudig solliciteren", "nieuw", ...). */
export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}

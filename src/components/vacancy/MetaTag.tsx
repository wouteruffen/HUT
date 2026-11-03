import type { ReactNode } from 'react';
import { Icon } from '../common/Icon';
import styles from './MetaTag.module.css';

interface MetaTagProps {
  children: ReactNode;
  /** 'match': groen met vinkje (sluit aan bij je voorkeuren). */
  tone?: 'default' | 'match';
  /** Aantal extra waarden dat niet wordt getoond ("Fulltime +2"). */
  more?: number;
}

/** Chip met een kenmerk (salaris, dienstverband, uren, arbeidsvoorwaarde). */
export function MetaTag({ children, tone = 'default', more }: MetaTagProps) {
  return (
    <span className={`${styles.tag} ${tone === 'match' ? styles.match : ''}`}>
      {tone === 'match' && <Icon name="check" size={14} />}
      {children}
      {more !== undefined && more > 0 && <span className={styles.more}>+{more}</span>}
    </span>
  );
}

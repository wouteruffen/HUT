import type { ReactNode } from 'react';
import { Icon, type IconName } from '../common/Icon';
import styles from './MetaTag.module.css';

interface MetaTagProps {
  children: ReactNode;
  icon?: IconName;
  /** 'strong' voor de salarischip, 'default' voor overige kenmerken. */
  tone?: 'default' | 'strong';
}

/** Grijze chip met een kenmerk (salaris, dienstverband, rooster). */
export function MetaTag({ children, icon, tone = 'default' }: MetaTagProps) {
  return (
    <span className={`${styles.tag} ${tone === 'strong' ? styles.strong : ''}`}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </span>
  );
}

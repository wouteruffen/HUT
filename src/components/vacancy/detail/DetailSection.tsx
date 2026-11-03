import type { ReactNode } from 'react';
import styles from './DetailSection.module.css';

interface DetailSectionProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/** Een blok in de vacaturedetails met een kop en een scheidingslijn erboven. */
export function DetailSection({ title, subtitle, children }: DetailSectionProps) {
  return (
    <section className={styles.section}>
      <h3 className={styles.title}>{title}</h3>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      <div className={styles.body}>{children}</div>
    </section>
  );
}

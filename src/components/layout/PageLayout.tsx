import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Header } from './Header';
import styles from './PageLayout.module.css';

interface PageLayoutProps {
  children: ReactNode;
  /** Toont de lichtblauwe cirkel linksboven (startpagina). */
  decorated?: boolean;
}

export function PageLayout({ children, decorated = false }: PageLayoutProps) {
  return (
    <div className={styles.page}>
      {decorated && <div className={styles.circle} aria-hidden="true" />}
      <Header />
      <main className={styles.main}>{children}</main>
      <Footer />
    </div>
  );
}

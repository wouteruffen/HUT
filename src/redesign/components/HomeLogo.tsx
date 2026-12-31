import { useState } from 'react';
import { Logo } from '../../components/layout/Logo';
import styles from './HomeLogo.module.css';

/**
 * Officieel logobestand, als het in `public/brand/` staat. Ontbreekt het, dan valt de startpagina
 * terug op het woordmerk van het project (zelfde component als in de header, maar groot).
 */
const LOGO_SRC = '/brand/indeed-logo.svg';

/** Groot, gecentreerd Indeed-logo onder de zoekbalk op de startpagina van het redesign. */
export function HomeLogo() {
  const [fileMissing, setFileMissing] = useState(false);

  return (
    <div className={styles.wrap}>
      {fileMissing ? (
        <span className={styles.wordmark}>
          <Logo />
        </span>
      ) : (
        <img
          className={styles.image}
          src={LOGO_SRC}
          alt=""
          draggable={false}
          onError={() => setFileMissing(true)}
        />
      )}
    </div>
  );
}

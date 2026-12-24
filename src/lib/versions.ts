import { R_ROUTES } from '../redesign/lib/state';

/** Startscherm van de app: kies welke versie je wilt bekijken. */
export const VERSION_CHOICE_PATH = '/';

interface VersionBase {
  label: string;
  /** Korte toelichting onder de knop op de voorbeeldkaart. */
  note: string;
  /**
   * Echte screenshot van de versie (in `public/previews/`), als achtergrond van de kaart.
   * Zonder screenshot krijgt de kaart een effen donkere achtergrond.
   */
  preview?: string;
}

/**
 * De twee versies op het keuzescherm, in deze volgorde. Een `href` is een externe
 * site (gewone link, zelfde tabblad); een `path` is een route binnen deze app.
 *
 * Screenshots: echte opnames van elke versie, ±1200 CSS px breed en hoger dan breed, zodat ze een
 * schermhelft vullen. Ontbreekt het bestand, dan blijft die helft donker (met een waarschuwing in de
 * console tijdens ontwikkeling).
 */
export const VERSIONS: readonly (VersionBase & ({ href: string } | { path: string }))[] = [
  { label: 'Voor – Origineel', note: 'nl.indeed.com', href: 'https://nl.indeed.com/', preview: '/previews/origineel.jpg' },
  { label: 'Na – Redesign', note: 'Prototype', path: R_ROUTES.home, preview: '/previews/redesign.jpg' },
];

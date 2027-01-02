import type { EntryLevel } from './fieldTypes';

export interface EntryInfo {
  id: EntryLevel;
  label: string;
  /** Uitleg in gewone taal; de precieze route staat per functie in `education`. */
  help: string;
}

/** Volgorde: van direct toegankelijk naar "daar groei je naartoe". */
export const ENTRY_LEVELS: EntryInfo[] = [
  {
    id: 'starter',
    label: 'Geschikt om te starten',
    help: 'Meestal is geen specifiek diploma nodig. Je leert veel tijdens het werk.',
  },
  {
    id: 'opleiding',
    label: 'Opleiding gebruikelijk',
    help: 'Werkgevers vragen meestal een passende opleiding. Met die opleiding kun je vaak als starter beginnen.',
  },
  {
    id: 'verplicht',
    label: 'Diploma of certificaat verplicht',
    help: 'Dit werk vraagt een specifiek diploma, rijbewijs of certificaat. Zonder kun je meestal niet zelfstandig aan de slag.',
  },
  {
    id: 'registratie',
    label: 'Registratie verplicht',
    help: 'Je hebt een diploma én een inschrijving in een officieel register of een officiële aanstelling nodig.',
  },
  {
    id: 'ervaring',
    label: 'Werkervaring nodig',
    help: 'Meestal geen eerste baan. Je groeit hiernaartoe vanuit een andere functie.',
  },
];

const byId = new Map(ENTRY_LEVELS.map((e) => [e.id, e]));

export const getEntry = (id: EntryLevel): EntryInfo => byId.get(id)!;
export const entryRank = (id: EntryLevel): number => ENTRY_LEVELS.findIndex((e) => e.id === id);

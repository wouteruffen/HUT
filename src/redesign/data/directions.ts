import type { Direction, DirectionGroupId, DirectionId, RoleProfile } from './fieldTypes';
import { ICT_FIELDS } from './fields/ict';
import { CREATIVE_FIELDS } from './fields/creatief';
import { CUSTOMER_FIELDS } from './fields/klanten';
import { OFFICE_FIELDS } from './fields/kantoor';
import { PEOPLE_FIELDS } from './fields/mensen';
import { TECHNICAL_FIELDS } from './fields/techniek';
import { PRACTICAL_FIELDS } from './fields/praktisch';
import { NATURE_FIELDS } from './fields/natuur';

export type * from './fieldTypes';

/**
 * Vakgebieden voor de keuzehulp en voor "Kies direct een vakgebied", geordend in groepen.
 *
 * DEMONSTRATIE-INHOUD: de beschrijvingen zijn algemene, vereenvoudigde teksten die voor dit
 * prototype zijn geschreven. Ze zijn geen officiële beroepsinformatie; opleidingseisen kunnen
 * veranderen. De koppeling met vacatures staat in `vacancies.ts`. Welk vakgebied bij
 * welke antwoorden past, staat per vakgebied in `activities`, `interests` en `environments`
 * (transparante, handmatige koppeling; zie `lib/suggest.ts`).
 */
export interface DirectionGroup {
  id: DirectionGroupId;
  name: string;
  directions: Direction[];
}

export const DIRECTION_GROUPS: DirectionGroup[] = [
  { id: 'mensen', name: 'Zorg, welzijn en onderwijs', directions: PEOPLE_FIELDS },
  { id: 'techniek-bouw', name: 'Techniek, bouw en energie', directions: TECHNICAL_FIELDS },
  { id: 'klanten', name: 'Klanten, winkel en gastvrijheid', directions: CUSTOMER_FIELDS },
  { id: 'kantoor', name: 'Kantoor, recht en overheid', directions: OFFICE_FIELDS },
  { id: 'ict-data', name: 'ICT en data', directions: ICT_FIELDS },
  { id: 'creatief', name: 'Creatief, media en cultuur', directions: CREATIVE_FIELDS },
  { id: 'vervoer-veiligheid', name: 'Vervoer, veiligheid en schoonmaak', directions: PRACTICAL_FIELDS },
  { id: 'natuur-onderzoek', name: 'Natuur en onderzoek', directions: NATURE_FIELDS },
];

export const DIRECTIONS: Direction[] = DIRECTION_GROUPS.flatMap((g) => g.directions);

const byId = new Map(DIRECTIONS.map((d) => [d.id, d]));

export function getDirection(id: string | undefined): Direction | undefined {
  return id ? byId.get(id as DirectionId) : undefined;
}

export function isDirectionId(id: string): id is DirectionId {
  return byId.has(id as DirectionId);
}

/* ---------- Functies ---------- */

export interface RoleEntry {
  role: RoleProfile;
  direction: Direction;
}

export const ROLES: RoleEntry[] = DIRECTIONS.flatMap((direction) => direction.roles.map((role) => ({ role, direction })));

const roleById = new Map(ROLES.map((r) => [r.role.id, r]));

export function getRole(id: string | undefined): RoleEntry | undefined {
  return id ? roleById.get(id) : undefined;
}

/**
 * Gevarieerde voorbeelden: één uit elke groep, dus heel verschillend werk.
 * Gebruikt als iemand alle vragen overslaat en als eerste selectie op de startpagina.
 */
export const VARIED_EXAMPLE_IDS: DirectionId[] = [
  'zorg',
  'techniek',
  'horeca',
  'administratie',
  'ict-beheer',
  'marketing',
  'logistiek',
  'natuur',
];

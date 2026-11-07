import type { Vacancy } from '../../types/vacancy';
import { EDUCATION_SHORT, type EducationId } from '../data/explore';

/** Rangorde van opleidingsniveaus (vereenvoudigd). */
const RANK: Record<EducationId, number> = { basis: 0, mbo: 1, hbo: 2, wo: 3 };

export interface EducationRequirement {
  /** 'none': geen eis vermeld; 'level': mbo/hbo/wo; 'certificate': diploma, rijbewijs of certificaat. */
  kind: 'none' | 'level' | 'certificate';
  /** Laagste genoemde niveau ("MBO-4 of HBO" → mbo). */
  level?: Exclude<EducationId, 'basis'>;
  required: boolean;
  text?: string;
}

/** Leest de opleidingseis uit de vacaturetekst, bijvoorbeeld "MBO-4 of HBO (Gewenst)". */
export function parseEducation(v: Pick<Vacancy, 'education'>): EducationRequirement {
  const text = v.education?.trim();
  if (!text) return { kind: 'none', required: false };
  const required = /vereist/i.test(text);
  const levels: Exclude<EducationId, 'basis'>[] = [];
  if (/\bmbo/i.test(text)) levels.push('mbo');
  if (/\bhbo/i.test(text)) levels.push('hbo');
  if (/\bwo\b/i.test(text)) levels.push('wo');
  if (levels.length === 0) return { kind: 'certificate', required, text };
  const level = levels.sort((a, b) => RANK[a] - RANK[b])[0];
  return { kind: 'level', level, required, text };
}

export type EducationFit = 'past' | 'gewenst' | 'hoger' | 'certificaat' | 'geen-eis';

/** Vergelijkt de opleidingseis van een vacature met het opgegeven niveau. */
export function educationFit(v: Pick<Vacancy, 'education'>, education: EducationId): EducationFit {
  const req = parseEducation(v);
  if (req.kind === 'none') return 'geen-eis';
  if (req.kind === 'certificate') return 'certificaat';
  if (RANK[education] >= RANK[req.level!]) return 'past';
  return req.required ? 'hoger' : 'gewenst';
}

/** Alles behalve een vereist hoger niveau telt als haalbaar. */
export function fitsEducation(v: Pick<Vacancy, 'education'>, education: EducationId | undefined): boolean {
  return education === undefined || educationFit(v, education) !== 'hoger';
}

/** Korte uitleg voor op de vacaturepagina. */
export function educationFitText(v: Pick<Vacancy, 'education'>, education: EducationId): string {
  const yours = EDUCATION_SHORT[education];
  switch (educationFit(v, education)) {
    case 'past':
      return `Past bij de opleiding die je opgaf (${yours}).`;
    case 'gewenst':
      return `De werkgever noemt een hoger niveau als wens, niet als eis. Je gaf op: ${yours}.`;
    case 'hoger':
      return `Deze vacature vraagt een hoger opleidingsniveau dan je opgaf (${yours}).`;
    case 'certificaat':
      return 'Vraagt een specifiek diploma, rijbewijs of certificaat (zie hierboven).';
    case 'geen-eis':
      return 'De werkgever noemt geen opleidingseis.';
  }
}

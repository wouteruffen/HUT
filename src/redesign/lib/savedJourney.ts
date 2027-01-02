import { hasPractical, hasPrefs, parseExploreState, serializeExploreState, type ExploreState } from './state';

/**
 * Onthoudt de laatste antwoorden van de keuzehulp binnen dit tabblad (geen account nodig).
 * De URL blijft leidend; dit is alleen voor "Ga verder met je antwoorden".
 */
const KEY = 'hut-prototype:redesign:keuzehulp';

const hasAnswers = (s: ExploreState) => hasPrefs(s.prefs) || hasPractical(s.practical);

/** Bewaart de nieuwe status. Wist iemand zelf het laatste antwoord, dan verdwijnt ook de bewaarde versie. */
export function rememberJourney(before: ExploreState, after: ExploreState): void {
  try {
    if (hasAnswers(after)) sessionStorage.setItem(KEY, serializeExploreState({ ...after, editing: false }).toString());
    else if (hasAnswers(before)) sessionStorage.removeItem(KEY);
  } catch {
    // Opslag kan geblokkeerd zijn; de keuzehulp werkt dan gewoon zonder deze functie.
  }
}

export function loadJourney(): ExploreState | undefined {
  try {
    const saved = sessionStorage.getItem(KEY);
    return saved ? parseExploreState(new URLSearchParams(saved)) : undefined;
  } catch {
    return undefined;
  }
}

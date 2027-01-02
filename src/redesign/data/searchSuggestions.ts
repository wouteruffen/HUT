import type { SearchSuggestions } from '../../components/search/SearchBar';
import { SEARCH_SUGGESTIONS } from '../../data/searchSuggestions';
import { ROLES } from './directions';

/** Suggesties in de zoekbalk van het redesign: de gewone lijst, en bij typen ook alle voorbeeldfuncties. */
export const R_SEARCH_SUGGESTIONS: SearchSuggestions = {
  ...SEARCH_SUGGESTIONS,
  query: [
    ...SEARCH_SUGGESTIONS.query,
    ...ROLES.map(({ role }) => role.name).filter((n) => !SEARCH_SUGGESTIONS.query.includes(n.toLowerCase())),
  ],
};

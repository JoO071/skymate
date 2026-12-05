export const PHRASE_CATEGORIES = ["Travel", "Work", "Study", "Others"] as const;
export type PhraseCategory = typeof PHRASE_CATEGORIES[number];
export interface SavedPhrase { id: string; original: string; translated: string; category: PhraseCategory; language: string }
export function validPhrase(phrase: SavedPhrase) {
  return Boolean(phrase.original.trim() && phrase.translated.trim() && PHRASE_CATEGORIES.includes(phrase.category));
}
export function savePhrase(phrases: SavedPhrase[], phrase: SavedPhrase) {
  if (!validPhrase(phrase)) return phrases;
  const normalized = { ...phrase, original: phrase.original.trim(), translated: phrase.translated.trim() };
  return phrases.some((p) => p.id === phrase.id) ? phrases.map((p) => p.id === phrase.id ? normalized : p) : [normalized, ...phrases];
}
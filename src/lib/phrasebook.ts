import type { PhraseCategory, SavedPhrase } from "../store/appStore";

export const PHRASE_CATEGORIES: PhraseCategory[] = ["Travel", "Work", "Study", "Others"];

export function validPhrase(phrase: SavedPhrase) {
  return Boolean(phrase.original.trim() && phrase.translated.trim() && PHRASE_CATEGORIES.includes(phrase.category));
}

import { bestMonths } from "../data";

export const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

export const monthsOf = (lang: "en" | "ar") => (lang === "ar" ? MONTHS_AR : MONTHS_EN);

/** True when this destination has a best-months list in the guide. */
export const hasSeasonGuide = (id: string) => Boolean(bestMonths[id]?.length);

/** 1-based month; true when the guide lists it as a good month. */
export const favorableMonth = (id: string, month: number) => (bestMonths[id] ?? []).includes(month);

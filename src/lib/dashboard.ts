import { formatUsd, toUsd } from "./data";
import { adminDataCall } from "./skymate-backend.functions";
import { skyMateCall } from "./skymate-backend.functions";
import type { SkyMateAction } from "./skymate-actions";

/** The shapes the SkyMate API returns, as the dashboard reads them. */
export interface AdminUser {
  id?: number;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  emailConfirmed?: boolean;
  createdAt?: string;
}
export interface AdminTrip {
  id: number;
  destination?: string | null;
  budget?: number;
  currency?: string | null;
  daysNumber?: number;
  travellersCount?: number;
  startDate?: string;
  endDate?: string;
  pace?: string;
}
export interface AdminPreference { id: number; type?: string | null; interest?: string | null; pace?: string | null }
export interface AdminAccount { user: AdminUser; roles: string[]; trips: AdminTrip[]; preferences: AdminPreference[] }
export interface AdminConversation { id: number; title?: string | null; createdAtUtc?: string | null; updatedAtUtc?: string | null }
export interface AdminMessage { id: number; role: string; content?: string | null; isHelpful?: boolean | null }
export interface KnowledgeEntry { id: number; title?: string | null; content?: string | null; isActive?: boolean }

async function run<T>(action: SkyMateAction): Promise<T> {
  const result = await skyMateCall({ data: action });
  if (!result.ok) throw new Error(result.error);
  return (result.data && result.data !== "null" ? JSON.parse(result.data) : null) as T;
}

export const loadAccount = () => run<AdminAccount>({ op: "load" });
export const loadTrip = (id: number) => run<AdminTrip>({ op: "trip", id });
export const loadConversations = () => run<AdminConversation[]>({ op: "conversations" });
export const loadMessages = (id: number) => run<AdminMessage[]>({ op: "conversationMessages", id });

/** Knowledge base entries. Throws with a `role` flag when the account has no Admin role. */
export class RoleError extends Error {}
export async function loadKnowledge(): Promise<KnowledgeEntry[]> {
  const result = await adminDataCall({ data: { op: "knowledgeEntries" } });
  if (!result.ok) throw result.role ? new RoleError(result.error) : new Error(result.error);
  const data = result.data && result.data !== "null" ? JSON.parse(result.data) : [];
  return Array.isArray(data) ? (data as KnowledgeEntry[]) : [];
}

export async function loadTrainingData(onlyHelpful: boolean): Promise<unknown> {
  const result = await adminDataCall({ data: { op: "trainingData", onlyHelpful } });
  if (!result.ok) throw result.role ? new RoleError(result.error) : new Error(result.error);
  return result.data && result.data !== "null" ? JSON.parse(result.data) : null;
}

export const fullName = (user: AdminUser | null | undefined) =>
  [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.email || "SkyMate account";

export const dateOnly = (value?: string | null) => (value ? value.slice(0, 10) : "—");
/** A trip record keeps its own currency; the dashboard shows every budget in dollars. */
export const money = (trip: AdminTrip) => (trip.budget === undefined || trip.budget === null ? "—" : formatUsd(toUsd(trip.budget, trip.currency)));

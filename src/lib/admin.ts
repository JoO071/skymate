import { adminCall } from "./skymate-backend.functions";
import type { AdminAction } from "./skymate-actions";

/** One knowledge-base entry as the admin API returns it. */
export interface KnowledgeEntry {
  id: number;
  title: string | null;
  content: string | null;
  isActive: boolean;
}
export interface SeedResult { added: number; alreadyPresent: number }
export interface AdminSession { email?: string | null; roles?: string[] | null }

export type AdminFailure = { error: string; status: "auth" | "forbidden" | "error" };

async function run<T>(action: AdminAction): Promise<T> {
  const result = await adminCall({ data: action });
  if (!result.ok) throw Object.assign(new Error(result.error), { status: result.status });
  return (result.data && result.data !== "null" ? JSON.parse(result.data) : null) as T;
}

export const adminLogin = (email: string, password: string) => run<null>({ op: "adminLogin", email, password });
export const adminSession = () => run<AdminSession | null>({ op: "adminSession" });
export const listEntries = () => run<KnowledgeEntry[]>({ op: "adminKnowledgeList" });
export const getEntry = (id: number) => run<KnowledgeEntry>({ op: "adminKnowledgeGet", id });
export const createEntry = (title: string, content: string, isActive: boolean) => run<KnowledgeEntry>({ op: "adminKnowledgeCreate", title, content, isActive });
export const updateEntry = (id: number, title: string, content: string, isActive: boolean) => run<KnowledgeEntry>({ op: "adminKnowledgeUpdate", id, title, content, isActive });
export const deactivateEntry = (id: number) => run<null>({ op: "adminKnowledgeDeactivate", id });
export const seedDefaults = () => run<SeedResult>({ op: "adminSeedDefaults" });
export const exportTraining = (onlyHelpful: boolean) => run<unknown>({ op: "adminTrainingExport", onlyHelpful });

export const isAdminSession = (session: AdminSession | null) => Boolean(session?.roles?.some((role) => /admin/i.test(role)));
export const failureStatus = (error: unknown): AdminFailure["status"] =>
  (error as { status?: AdminFailure["status"] })?.status ?? "error";

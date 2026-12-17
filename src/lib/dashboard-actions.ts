import { z } from "zod";

/** The admin-only reads the dashboard makes. They use the signed-in account's own session. */
export const adminDataAction = z.discriminatedUnion("op", [
  z.object({ op: z.literal("knowledgeEntries") }),
  z.object({ op: z.literal("trainingData"), onlyHelpful: z.boolean() }),
]);

export type AdminDataAction = z.infer<typeof adminDataAction>;

export function adminDataPath(a: AdminDataAction): string {
  return a.op === "knowledgeEntries" ? "/admin/assistant/knowledge-base" : `/admin/assistant/training-data/export?onlyHelpful=${a.onlyHelpful}`;
}

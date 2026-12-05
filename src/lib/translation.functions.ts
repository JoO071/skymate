import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { translationInstructions, translationRequestSchema } from "./translation-rules";

export const translateOnline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => translationRequestSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.from === data.to) return { text: data.text, mode: "live" as const };
    const { runAiText } = await import("./ai.server");
    const result = await runAiText(translationInstructions(data.from, data.to), [{ role: "user", content: data.text }], false);
    if (!result.text.trim()) throw new Error("Translation returned no text. Please try again.");
    return { text: result.text.trim(), mode: "live" as const };
  });
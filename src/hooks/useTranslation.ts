import { useState } from "react";
import { onlineTranslate, TranslationUnavailableError } from "@/lib/online-translate";
import { demoTranslator, type TranslateRequest, type TranslateResult } from "@/lib/translator";

export function useTranslation() {
  const [offline, setOffline] = useState(false);
  const [mode, setMode] = useState<"demo" | "live" | null>(null);
  async function translate(input: TranslateRequest): Promise<TranslateResult> {
    setMode(null);
    if (offline || (typeof navigator !== "undefined" && navigator.onLine === false)) {
      const result = await demoTranslator.translate(input).catch((error: unknown) => {
        throw new TranslationUnavailableError(
          "offline",
          error instanceof Error ? error.message : undefined,
        );
      });
      setMode(result.mode);
      return result;
    }
    try {
      const result = await onlineTranslate(input);
      setMode(result.mode);
      return result;
    } catch (error) {
      // The built-in phrasebook still answers the common travel phrases when every online service refuses.
      try {
        const result = await demoTranslator.translate(input);
        setMode(result.mode);
        return result;
      } catch {
        throw error;
      }
    }
  }
  return { translate, offline, setOffline, mode };
}

import { useState } from "react";
import { googleTranslate } from "@/lib/google-translate";
import { demoTranslator, type TranslateRequest, type TranslateResult } from "@/lib/translator";

export function useTranslation() {
  const [offline, setOffline] = useState(false);
  const [mode, setMode] = useState<"demo" | "live" | null>(null);
  async function translate(input: TranslateRequest): Promise<TranslateResult> {
    setMode(null);
    let result: TranslateResult;
    if (offline || !navigator.onLine) {
      result = await demoTranslator.translate(input);
    } else {
      try { result = await googleTranslate(input); }
      catch {
        try { result = await demoTranslator.translate(input); }
        catch { throw new Error("Google Translate is not reachable right now. Try the offline phrases, or try again in a moment."); }
      }
    }
    setMode(result.mode);
    return result;
  }
  return { translate, offline, setOffline, mode };
}

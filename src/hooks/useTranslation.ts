import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useAuth } from "./useAuth";
import { translateOnline } from "@/lib/translation.functions";
import { googleTranslate } from "@/lib/google-translate";
import { demoTranslator, type TranslateRequest, type TranslateResult } from "@/lib/translator";

export function useTranslation() {
  const { user, ready } = useAuth();
  const online = useServerFn(translateOnline);
  const [offline, setOffline] = useState(false);
  const [mode, setMode] = useState<"demo" | "live" | null>(null);
  async function translate(input: TranslateRequest): Promise<TranslateResult> {
    setMode(null);
    let result: TranslateResult;
    if (offline || !navigator.onLine) {
      result = await demoTranslator.translate(input);
    } else {
      try { result = await googleTranslate(input); }
      catch (error) {
        void error;
        try { if (!user) throw error; result = await online({ data: input }); }
        catch { try { result = await demoTranslator.translate(input); } catch { throw new Error(user ? "Online translation is unavailable right now. Please try again." : "Google Translate is not reachable right now. Sign in to use the backup AI translation, or try Offline phrases."); } }
      }
    }
    setMode(result.mode);
    return result;
  }
  return { translate, offline, setOffline, mode, user, ready };
}
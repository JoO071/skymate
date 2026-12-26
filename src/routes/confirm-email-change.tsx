import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, KeyRound, Loader2, XCircle } from "lucide-react";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { useAuth } from "@/hooks/useAuth";
import { t } from "@/lib/i18n";

/**
 * The page the "confirm your new email" link lands on. The email change is only finished here:
 * the API takes the account id, the new address and the code that went to the new inbox.
 * The address and code travel in the link, and the account id comes from the signed-in session
 * (or from the link itself when the backend includes it), so the page also works as a plain form
 * when a link is broken and someone has to type the code.
 */
export const Route = createFileRoute("/confirm-email-change")({
  validateSearch: (search: Record<string, unknown>): { email: string; token: string; userId?: number } => {
    const userId = Number(search["userId"]);
    return {
      email: typeof search["email"] === "string" ? search["email"] : "",
      token: typeof search["token"] === "string" ? search["token"] : "",
      ...(Number.isInteger(userId) && userId > 0 ? { userId } : {}),
    };
  },
  head: () => ({ meta: [
    { title: t("Confirm your new email — SkyMate") }, { name: "description", content: t("Finish changing the email address on your SkyMate account.") },
    { name: "robots", content: "noindex" },
  ] }),
  component: ConfirmEmailChange,
});

function ConfirmEmailChange() {
  const call = useServerFn(skyMateCall);
  const { email: linkEmail = "", token: linkToken = "", userId: linkUserId } = Route.useSearch();
  const { user, ready } = useAuth();
  const [email, setEmail] = useState(linkEmail);
  const [code, setCode] = useState(linkToken);
  const [state, setState] = useState<"idle" | "busy" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [backTo, setBackTo] = useState("/backend");
  const autoTried = useRef(false);
  const accountId = user?.id ?? linkUserId ?? null;

  useEffect(() => { setBackTo(window.location.pathname + window.location.search); }, []);

  const confirm = useCallback(async (address: string, value: string) => {
    if (!accountId) { setState("error"); setMessage(t("Sign in to the SkyMate account you are changing, then open this link again.")); return; }
    setBusy(true);
    setState("busy");
    try {
      const result = await call({ data: { op: "confirmEmailChange", userId: accountId, newEmail: address.trim(), token: value.trim() } });
      if (result.ok) { setState("ok"); setMessage(t("Your new email is confirmed. Sign in with it from now on.")); }
      else { setState("error"); setMessage(result.error); }
    } catch { setState("error"); setMessage(t("We could not reach SkyMate. Please try again.")); }
    finally { setBusy(false); }
  }, [accountId, call]);

  // A link that carries both the address and the code finishes on arrival; a broken link leaves the form.
  useEffect(() => {
    if (autoTried.current || !ready) return;
    if (!linkEmail || !linkToken || !accountId) return;
    autoTried.current = true;
    void confirm(linkEmail, linkToken);
  }, [ready, accountId, linkEmail, linkToken, confirm]);

  return <main className="grid min-h-screen place-items-center bg-background px-5 py-10"><section className="w-full max-w-md rounded-3xl bg-card p-8 shadow-lift lg:max-w-xl lg:p-10">
    <div className="text-center"><SkyMateLogo />
      <div className="mt-8">
        {state === "ok" ? <CheckCircle2 className="mx-auto h-10 w-10 text-teal lg:h-12 lg:w-12" />
          : state === "error" ? <XCircle className="mx-auto h-10 w-10 text-destructive lg:h-12 lg:w-12" />
          : state === "busy" ? <Loader2 className="mx-auto h-10 w-10 animate-spin text-teal lg:h-12 lg:w-12" aria-label={t("Checking your link")} />
          : <KeyRound className="mx-auto h-10 w-10 text-teal lg:h-12 lg:w-12" />}
      </div>
      <h1 className="mt-4 text-2xl lg:text-3xl">{state === "ok" ? t("New email confirmed") : t("Confirm your new email")}</h1>
      {message && <p className="mt-2 text-sm text-muted-foreground">{message}</p>}
    </div>
    {state !== "ok" && <form className="mt-6 space-y-3 text-start" onSubmit={(event) => { event.preventDefault(); void confirm(email, code); }}>
      <label className="block text-sm font-semibold">{t("New email")}<Input dir="ltr" type="email" inputMode="email" autoComplete="email" aria-label={t("New email")} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 rounded-xl" /></label>
      <label className="block text-sm font-semibold">{t("Code from the new inbox")}<Input dir="ltr" autoComplete="one-time-code" aria-label={t("Code from the new inbox")} value={code} onChange={(event) => setCode(event.target.value)} className="mt-2 h-12 rounded-xl" /></label>
      <Button type="submit" disabled={busy || !email.trim() || !code.trim()} className="h-12 w-full rounded-xl">{busy && <Loader2 className="animate-spin" />}{t("Confirm new email")}</Button>
      {ready && !user && !linkUserId && <p className="text-center text-sm text-muted-foreground">{t("Sign in to the SkyMate account you are changing, then open this link again.")}</p>}
      {ready && !user && <Button asChild variant="outline" className="h-12 w-full rounded-xl"><Link to="/auth" search={{ next: backTo }}>{t("Sign in")}</Link></Button>}
    </form>}
    <Button asChild variant="ghost" className="mt-4 w-full"><Link to={user ? "/backend" : "/auth"}>{t("Back to account")}</Link></Button>
  </section></main>;
}

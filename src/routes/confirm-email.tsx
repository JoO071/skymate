import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import { Button } from "@/components/ui/button";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/confirm-email")({
  validateSearch: (search: Record<string, unknown>): { email: string; token: string } => ({
    email: typeof search["email"] === "string" ? search["email"] : "",
    token: typeof search["token"] === "string" ? search["token"] : "",
  }),
  head: () => ({ meta: [
    { title: t("Confirm your email — SkyMate") }, { name: "description", content: t("Confirm the email address on your SkyMate account.") },
    { name: "robots", content: "noindex" },
  ] }),
  component: ConfirmEmail,
});

function ConfirmEmail() {
  const call = useServerFn(skyMateCall);
  const search = Route.useSearch();
  // The API's email link carries the code in the URL fragment, which the router never sees.
  const [{ email, token }] = useState(() => {
    if (search.email && search.token) return { email: search.email, token: search.token };
    if (typeof window === "undefined") return { email: search.email ?? "", token: search.token ?? "" };
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    return { email: search.email || hash.get("email") || "", token: search.token || hash.get("token") || "" };
  });
  const [state, setState] = useState<"waiting" | "ok" | "error">("waiting");
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!email || !token) { setState("error"); setMessage("This link is missing the account email or the confirmation code."); return; }
    let alive = true;
    call({ data: { op: "confirmEmail", email, token } }).then((result) => {
      if (!alive) return;
      if (result.ok) { setState("ok"); setMessage("Your email is confirmed. You can log in now."); }
      else { setState("error"); setMessage(result.error); }
    }).catch(() => { if (alive) { setState("error"); setMessage("We could not reach SkyMate. Please try the link again."); } });
    return () => { alive = false; };
  }, [call, email, token]);

  return <main className="grid min-h-screen place-items-center bg-background px-5 py-10"><section className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-lift">
    <SkyMateLogo />
    <div className="mt-8">
      {state === "waiting" && <Loader2 className="mx-auto h-10 w-10 animate-spin text-teal" aria-label={t("Checking your link")} />}
      {state === "ok" && <CheckCircle2 className="mx-auto h-10 w-10 text-teal" />}
      {state === "error" && <XCircle className="mx-auto h-10 w-10 text-destructive" />}
    </div>
    <h1 className="mt-4 text-2xl">{state === "ok" ? t("Email confirmed") : state === "error" ? t("Confirmation failed") : t("Confirming your email")}</h1>
    {message && <p className="mt-2 text-sm text-muted-foreground">{message}</p>}
    <Button asChild className="mt-6 w-full"><Link to="/auth">{state === "ok" ? t("Log in") : t("Back to account")}</Link></Button>
  </section></main>;
}

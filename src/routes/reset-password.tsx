import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { validatePasswordReset, type AuthErrors } from "@/lib/auth-rules";
import { AuthLanguagePicker } from "@/components/AuthLanguagePicker";
import { authErrorText, useAuthLanguage } from "@/lib/auth-language";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>): { email: string; token: string; lang?: "en" | "ar" } => {
    const lang = search["lang"] === "ar" ? "ar" : search["lang"] === "en" ? "en" : undefined;
    const rest = {
      email: typeof search["email"] === "string" ? search["email"] : "",
      token: typeof search["token"] === "string" ? search["token"] : "",
    };
    return lang ? { ...rest, lang } : rest;
  },
  head: () => ({ meta: [
    { title: t("Set a new password — SkyMate") }, { name: "description", content: t("Choose a secure new password for your SkyMate account.") },
    { property: "og:title", content: t("Reset password — SkyMate") }, { property: "og:description", content: t("Choose a secure new password.") },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const call = useServerFn(skyMateCall);
  const { email = "", token = "", lang: languageParam } = Route.useSearch();
  const { language, text: t, setLanguage } = useAuthLanguage();
  // The picker is a plain link so a tap works before React has hydrated; the page applies the choice here.
  useEffect(() => { if (languageParam && languageParam !== language) setLanguage(languageParam); }, [languageParam, language, setLanguage]);
  const langHref = (code: "en" | "ar") => {
    const params = new URLSearchParams({ lang: code });
    if (email) params.set("email", email);
    if (token) params.set("token", token);
    return `/reset-password?${params.toString()}`;
  };
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const ready = Boolean(email && token);

  return <main lang={language} dir={language === "ar" ? "rtl" : "ltr"} className="grid min-h-screen place-items-center bg-background px-5 py-10"><form noValidate className="w-full max-w-md rounded-3xl bg-card p-6 shadow-lift sm:p-8" onSubmit={async (e) => {
    e.preventDefault();
    const nextErrors = validatePasswordReset(password, confirm);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      const result = await call({ data: { op: "resetPassword", email, token, newPassword: password, confirmPassword: confirm } });
      if (!result.ok) throw new Error(result.error);
      toast.success(t("Password updated. Welcome back to SkyMate."));
      void navigate({ to: "/auth" });
    } catch (error) { toast.error(authErrorText(error instanceof Error ? error.message : t("Something went wrong."), language)); }
    finally { setBusy(false); }
  }}>
    <div className="mb-6 flex justify-end"><AuthLanguagePicker language={language} onChange={setLanguage} hrefs={{ en: langHref("en"), ar: langHref("ar") }} /></div><SkyMateLogo /><p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-teal">{t("Account recovery")}</p><h1 className="mt-2 text-3xl">{t("Choose a new password")}</h1>
    {!ready ? <>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("Open the reset link from your email to choose a new password. The link carries the code for your account.")}</p>
      <Button asChild className="mt-6 h-12 w-full rounded-xl"><Link to="/reset-code" search={{ email }}>{t("I have a reset code")}</Link></Button>
      <Button asChild variant="outline" className="mt-2 h-12 w-full rounded-xl"><Link to="/auth">{t("Back to log in")}</Link></Button>
    </> : <>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("Use at least 12 characters. A unique phrase with numbers and symbols works best.")}</p>
      <p className="mt-3 rounded-xl bg-muted p-3 text-xs text-muted-foreground" dir="ltr">{email}</p>
      <label className="mt-4 block text-sm font-semibold">{t("New password")}<div className="relative mt-2"><Input type={show ? "text" : "password"} autoComplete="new-password" aria-label={t("New password")} aria-invalid={Boolean(errors.password)} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl pe-12" /><Button type="button" size="icon" variant="ghost" aria-label={show ? t("Hide password") : t("Show password")} onClick={() => setShow((value) => !value)} className="absolute end-1 top-1 h-10 w-10">{show ? <EyeOff /> : <Eye />}</Button></div>{errors.password && <span role="alert" className="mt-1 block text-xs text-destructive">{authErrorText(errors.password, language)}</span>}</label>
      <label className="mt-4 block text-sm font-semibold">{t("Confirm new password")}<Input type={show ? "text" : "password"} autoComplete="new-password" aria-label={t("Confirm new password")} aria-invalid={Boolean(errors.confirmPassword)} value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-2 h-12 rounded-xl" />{errors.confirmPassword && <span role="alert" className="mt-1 block text-xs text-destructive">{authErrorText(errors.confirmPassword, language)}</span>}</label>
      <Button type="submit" disabled={busy} className="mt-6 h-12 w-full rounded-xl">{busy && <Loader2 className="animate-spin" />}{t("Save new password")}</Button>
      <Link to="/auth" className="mt-4 block text-center text-sm font-semibold text-teal hover:underline">{t("Back to log in")}</Link>
    </>}
  </form></main>;
}

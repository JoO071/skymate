import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import { validatePasswordReset, type AuthErrors } from "@/lib/auth-rules";
import { AuthLanguagePicker } from "@/components/AuthLanguagePicker";
import { authErrorText, useAuthLanguage } from "@/lib/auth-language";

/**
 * The password-reset code, on a page of its own. The emailed link carries the code, but a link can
 * break (mail clients cut it, the tab is gone, it is opened on another device). This page takes the
 * address and the code by hand and calls the same reset operation as the link page.
 */
export const Route = createFileRoute("/reset-code")({
  validateSearch: (search: Record<string, unknown>): { email: string; lang?: "en" | "ar" } => {
    const lang = search["lang"] === "ar" ? "ar" : search["lang"] === "en" ? "en" : undefined;
    const email = typeof search["email"] === "string" ? search["email"] : "";
    return lang ? { email, lang } : { email };
  },
  head: () => ({ meta: [
    { title: "Set a new password — SkyMate" }, { name: "description", content: "Use the code from your SkyMate email to choose a new password." },
    { name: "robots", content: "noindex" },
  ] }),
  component: ResetCode,
});

function ResetCode() {
  const navigate = useNavigate();
  const call = useServerFn(skyMateCall);
  const { email: emailParam = "", lang: languageParam } = Route.useSearch();
  const { language, text: t, setLanguage } = useAuthLanguage();
  useEffect(() => { if (languageParam && languageParam !== language) setLanguage(languageParam); }, [languageParam, language, setLanguage]);
  const [email, setEmail] = useState(emailParam);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});

  const langHref = (value: "en" | "ar") => {
    const params = new URLSearchParams({ lang: value });
    if (emailParam) params.set("email", emailParam);
    return `/reset-code?${params.toString()}`;
  };

  return <main lang={language} dir={language === "ar" ? "rtl" : "ltr"} className="grid min-h-screen place-items-center bg-background px-5 py-10">
    <form noValidate className="w-full max-w-md rounded-3xl bg-card p-6 shadow-lift sm:p-8 lg:max-w-xl lg:p-10" onSubmit={async (event) => {
      event.preventDefault();
      const nextErrors = validatePasswordReset(password, confirm);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) return;
      setBusy(true);
      try {
        const result = await call({ data: { op: "resetPassword", email: email.trim(), token: code.trim(), newPassword: password, confirmPassword: confirm } });
        if (!result.ok) throw new Error(result.error);
        toast.success(t("Password updated. Welcome back to SkyMate."));
        void navigate({ to: "/auth" });
      } catch (error) { toast.error(authErrorText(error instanceof Error ? error.message : t("Something went wrong."), language)); }
      finally { setBusy(false); }
    }}>
      <div className="mb-6 flex justify-end"><AuthLanguagePicker language={language} onChange={setLanguage} hrefs={{ en: langHref("en"), ar: langHref("ar") }} /></div>
      <SkyMateLogo />
      <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-teal">{t("Account recovery")}</p>
      <h1 className="mt-2 text-3xl lg:text-4xl">{t("Use the code from your email")}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("Type the address and the reset code from the email, then choose a new password. The code works once.")}</p>
      <label className="mt-4 block text-sm font-semibold">{t("Email address")}<Input dir="ltr" type="email" inputMode="email" autoComplete="email" aria-label={t("Email address")} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 rounded-xl" /></label>
      <label className="mt-4 block text-sm font-semibold">{t("Reset code")}<Input dir="ltr" autoComplete="one-time-code" aria-label={t("Reset code")} value={code} onChange={(event) => setCode(event.target.value)} className="mt-2 h-12 rounded-xl" /></label>
      <label className="mt-4 block text-sm font-semibold">{t("New password")}<div className="relative mt-2"><Input type={show ? "text" : "password"} autoComplete="new-password" aria-label={t("New password")} aria-invalid={Boolean(errors.password)} value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 rounded-xl pe-12" /><Button type="button" size="icon" variant="ghost" aria-label={show ? t("Hide password") : t("Show password")} onClick={() => setShow((value) => !value)} className="absolute end-1 top-1 h-10 w-10">{show ? <EyeOff /> : <Eye />}</Button></div>{errors.password && <span role="alert" className="mt-1 block text-xs text-destructive">{authErrorText(errors.password, language)}</span>}</label>
      <label className="mt-4 block text-sm font-semibold">{t("Confirm new password")}<Input type={show ? "text" : "password"} autoComplete="new-password" aria-label={t("Confirm new password")} aria-invalid={Boolean(errors.confirmPassword)} value={confirm} onChange={(event) => setConfirm(event.target.value)} className="mt-2 h-12 rounded-xl" />{errors.confirmPassword && <span role="alert" className="mt-1 block text-xs text-destructive">{authErrorText(errors.confirmPassword, language)}</span>}</label>
      <Button type="submit" disabled={busy || !email.trim() || !code.trim()} className="mt-6 h-12 w-full rounded-xl">{busy ? <Loader2 className="animate-spin" /> : <KeyRound />}{t("Save new password")}</Button>
      <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">{t("Use at least 12 characters. A unique phrase with numbers and symbols works best.")}</p>
      <Link to="/auth" className="mt-4 block text-center text-sm font-semibold text-teal hover:underline">{t("Back to log in")}</Link>
    </form>
  </main>;
}

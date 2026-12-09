import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2, LockKeyhole, MapPinned, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import { endSession, setSession, type SessionUser } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Img } from "@/components/ui-bits";
import { SkyMateLogo, SkyMateMark } from "@/components/SkyMateLogo";
import { useAuth } from "@/hooks/useAuth";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { clearSessionPreference, passwordScore, setSessionPreference, validateAuthForm, type AuthErrors, type AuthMode } from "@/lib/auth-rules";
import { actions } from "@/lib/store";
import { DESTINATIONS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AuthLanguagePicker } from "@/components/AuthLanguagePicker";
import { authErrorText, useAuthLanguage } from "@/lib/auth-language";
import { googleClientId, mountGoogleButton } from "@/lib/google-signin";
import { t } from "@/lib/i18n";

const authHero = DESTINATIONS.find((d) => d.id === "udaipur") ?? DESTINATIONS[0];

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => ({ next: oauthReturnPath(search["next"]) }),
  head: () => ({ meta: [
    { title: t("Your next chapter — SkyMate") },
    { name: "description", content: t("Sign in or create your SkyMate account for trip planning, saved trips and travel tools.") },
    { property: "og:title", content: t("Your next chapter — SkyMate") },
    { property: "og:description", content: t("Your plans, places and possibilities are right here.") },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ...(authHero?.image.startsWith("https://") ? [{ property: "og:image", content: authHero.image }, { name: "twitter:image", content: authHero.image }] : []),
  ] }),
  component: AuthPage,
});

function Field({ label, error, children }: { label: string; error: string | undefined; children: ReactNode }) {
  const { language } = useAuthLanguage();
  return <label className="block text-sm font-semibold text-foreground">{label}<div className="mt-2">{children}</div>{error && <span role="alert" className="mt-1.5 block text-xs font-medium text-destructive">{authErrorText(error, language)}</span>}</label>;
}

function AuthPage() {
  const navigate = useNavigate();
  const { language, text: t, setLanguage } = useAuthLanguage();
  const { next = "/" } = Route.useSearch();
  const { user } = useAuth();
  const call = useServerFn(skyMateCall);
  const [mode, setMode] = useState<AuthMode>("in");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failedEmail, setFailedEmail] = useState("");
  const [resent, setResent] = useState(false);
  // A sign-up or reset failure used to reach the visitor only as a toast that disappears after a
  // few seconds; the API's own message now stays on the form until they change something.
  const [formError, setFormError] = useState("");
  // Empty until the team's client ID is configured; the page then shows no Google control at all.
  const [googleId] = useState(() => googleClientId());
  const [googleError, setGoogleError] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);
  // Google renders its own button into this slot: it runs from a real tap, so it keeps working on a
  // second press, after a reload and on phones, where a programmatic prompt does not.
  const googleSlot = useRef<HTMLDivElement | null>(null);
  const [googleAttempt, setGoogleAttempt] = useState(0);
  const googleCredential = useRef<(credential: string) => void>(() => {});
  const [errors, setErrors] = useState<AuthErrors>({});

  useEffect(() => { if (user && next !== "/") window.location.assign(next); }, [user, next]);

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode); setErrors({}); setPassword(""); setConfirmPassword(""); setAcceptedTerms(false); setFailedEmail(""); setResent(false); setFormError("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateAuthForm({ mode, email, password, fullName, confirmPassword, acceptedTerms });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setFormError("");
    setBusy(true);
    try {
      if (mode === "forgot") {
        const result = await call({ data: { op: "forgotPassword", email: email.trim() } });
        if (!result.ok) throw new Error(result.error);
        toast.success(t("Check your email for a secure reset link."));
      } else if (mode === "up") {
        const parts = fullName.trim().split(/\s+/);
        const firstName = parts[0] ?? fullName.trim();
        const lastName = parts.slice(1).join(" ") || firstName;
        const result = await call({ data: { op: "register", firstName, lastName, email: email.trim(), password, confirmPassword } });
        if (!result.ok) throw new Error(result.error);
        setSessionPreference(remember);
        actions.update({ name: fullName.trim() });
        const signedIn = await call({ data: { op: "login", email: email.trim(), password } });
        if (signedIn.ok && signedIn.data && signedIn.data !== "null") {
          setSession({ user: JSON.parse(signedIn.data) as SessionUser });
          toast.success(t("Your account is ready. Welcome to SkyMate."));
          if (next !== "/") window.location.assign(next); else void navigate({ to: "/" });
        } else {
          toast.success(t("Your account is created. Confirm it from your email, then log in."));
          changeMode("in");
        }
      } else {
        const result = await call({ data: { op: "login", email: email.trim(), password, remember } });
        if (!result.ok) throw new Error(result.error);
        setSessionPreference(remember);
        setSession({ user: JSON.parse(result.data) as SessionUser });
        if (next !== "/") window.location.assign(next); else void navigate({ to: "/" });
      }
    } catch (err) {
      const message = authErrorText(err instanceof Error ? err.message : t("Something went wrong. Please try again."), language);
      if (mode === "in") setFailedEmail(email.trim());
      else setFormError(message ?? t("Something went wrong. Please try again."));
      toast.error(message);
    }
    finally { setBusy(false); }
  };

  const handleGoogleCredential = async (idToken: string) => {
    if (googleBusy) return;
    setGoogleError("");
    setGoogleBusy(true);
    try {
      const result = await call({ data: { op: "googleLogin", idToken, remember } });
      if (!result.ok) throw new Error(result.error);
      setSessionPreference(remember);
      setSession({ user: JSON.parse(result.data) as SessionUser });
      if (next !== "/") window.location.assign(next); else void navigate({ to: "/" });
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      setGoogleError(authErrorText(raw, language) ?? t(raw || "Something went wrong. Please try again."));
    } finally { setGoogleBusy(false); }
  };
  googleCredential.current = (credential) => void handleGoogleCredential(credential);

  useEffect(() => {
    if (!googleId) return;
    const element = googleSlot.current;
    if (!element) return;
    let handle: { destroy: () => void } | null = null;
    let cancelled = false;
    setGoogleError("");
    mountGoogleButton({
      clientId: googleId,
      element,
      locale: language,
      onCredential: (credential) => googleCredential.current(credential),
      onError: (message) => setGoogleError(authErrorText(message, language) ?? t(message)),
    })
      .then((mounted) => { if (cancelled) mounted.destroy(); else handle = mounted; })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "";
        setGoogleError(authErrorText(message, language) ?? t("Google sign-in could not load. Check your connection and try again."));
      });
    return () => { cancelled = true; handle?.destroy(); };
  }, [googleId, language, googleAttempt]);

  if (user) return <main lang={language} dir={language === "ar" ? "rtl" : "ltr"} className="grid min-h-screen place-items-center bg-background px-5"><section className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-lift"><div className="mb-6 flex justify-center"><AuthLanguagePicker language={language} onChange={setLanguage} /></div><SkyMateMark className="mx-auto h-14 w-14" /><p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal">{t('Welcome back')}</p><h1 className="mt-2 text-3xl">{t("You're signed in")}</h1><p className="mt-2 text-sm text-muted-foreground">{user.email}</p><div className="mt-6 grid gap-2"><Button asChild><Link to="/">{t('Continue to SkyMate')}<ArrowRight /></Link></Button><Button variant="outline" onClick={() => { clearSessionPreference(); void endSession(); }}>{t('Sign out')}</Button></div></section></main>;

  if (!authHero) return null;
  const strength = passwordScore(password);
  const title = mode === "up" ? t("Make room for your next journey") : mode === "forgot" ? t("Find your way back") : t("Welcome back, traveller");
  const subtitle = mode === "up" ? t("Create your account to shape plans, save conversations and share discoveries.") : mode === "forgot" ? t("Enter your account email and we'll send you a secure reset link.") : t("Your plans, places and possibilities are right here.");

  return <div lang={language} dir={language === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-background lg:grid lg:grid-cols-[1.05fr_0.95fr]">
    <section className="relative hidden min-h-screen overflow-hidden lg:block">
      <Img src={authHero.image} alt={`${authHero.name}, ${authHero.region}`} gradient={authHero.gradient} className="absolute inset-0 h-full" eager />
      <div className="absolute inset-0 bg-scrim" />
      <div className="absolute inset-0 flex flex-col justify-between p-10 text-on-image xl:p-14">
        <Link to="/" aria-label="SkyMate home"><SkyMateLogo /></Link>
        <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[0.24em] text-sun">{t('The world is waiting')}</p><h2 className="mt-4 text-5xl font-semibold leading-[1.05] xl:text-6xl">{t('Collect moments,')}<br />{t('not just pins.')}</h2><p className="mt-5 max-w-md text-base leading-7 opacity-85">{t('From a saved idea to a day-by-day journey, SkyMate keeps every part of your adventure within reach.')}</p><div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold"><span className="flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur"><MapPinned className="h-4 w-4" />{t('24 curated destinations')}</span><span className="flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur"><ShieldCheck className="h-4 w-4" />{t('Private on-device journal')}</span></div></div>
      </div>
    </section>

    <main className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-14 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-3"><AuthLanguagePicker language={language} onChange={setLanguage} /><Link to="/" className="ms-auto inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{t('Back to exploring')}</Link></div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        <Link to="/" aria-label="SkyMate home" className="mb-8 inline-flex lg:hidden"><SkyMateLogo /></Link>
        <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">{t('Your next chapter')}</p><h1 className="mt-3 text-4xl font-semibold leading-tight">{title}</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">{subtitle}</p></div>
        {googleId && <div className="mb-6">
          {/* Our own button is what the page shows; Google's real button sits on top of it, invisible,
              so every tap goes through Google's own control. That keeps the design and still opens
              Google's window on the second and third press, after a sign-in and after a reload. */}
          <div className="relative">
            <div aria-hidden="true" className="pointer-events-none flex h-13 w-full items-center justify-center gap-2 rounded-xl border border-input bg-card text-sm font-semibold text-foreground shadow-sm">
              <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.86.92 7.51 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              {t("Continue with Google")}
            </div>
            <div ref={googleSlot} data-testid="google-button" className="absolute inset-0 z-10 overflow-hidden opacity-0 [&_iframe]:!h-full [&_iframe]:!w-full" />
          </div>
          {googleBusy && <p role="status" className="mt-2 text-xs text-muted-foreground">{t("Signing you in with Google…")}</p>}
          {googleError && <div role="alert" className="mt-3 rounded-xl bg-secondary p-3 text-sm"><p className="text-destructive">{googleError}</p><Button type="button" variant="ghost" size="sm" className="mt-2 px-0 text-teal" onClick={() => { setGoogleError(""); setGoogleAttempt((value) => value + 1); }}>{t("Try again")}</Button></div>}
        </div>}
        <form noValidate onSubmit={(e) => void submit(e)} className="space-y-4">
          {mode === "up" && <Field label={t("Full name")} error={errors.fullName}><Input autoComplete="name" aria-label={t("Full name")} aria-invalid={Boolean(errors.fullName)} placeholder={t("Enter your name")} value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-12 rounded-xl bg-card px-4" /></Field>}
          <Field label={t("Email address")} error={errors.email}><Input dir="ltr" type="email" inputMode="email" autoComplete="email" aria-label={t("Email address")} aria-invalid={Boolean(errors.email)} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-card px-4" /></Field>
          {mode !== "forgot" && <Field label={t("Password")} error={errors.password}><div className="relative"><Input type={showPassword ? "text" : "password"} autoComplete={mode === "up" ? "new-password" : "current-password"} aria-label={t("Password")} aria-invalid={Boolean(errors.password)} placeholder={mode === "up" ? t("At least 12 characters") : t("Your password")} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl bg-card px-4 pe-12" /><Button type="button" size="icon" variant="ghost" aria-label={showPassword ? t("Hide password") : t("Show password")} onClick={() => setShowPassword((value) => !value)} className="absolute end-1 top-1 h-10 w-10">{showPassword ? <EyeOff /> : <Eye />}</Button></div></Field>}
          {mode === "up" && <>
            {password && <div className="rounded-xl bg-muted p-3"><div className="flex gap-1" aria-label={`Password strength ${strength} of 4`}>{[1, 2, 3, 4].map((step) => <span key={step} className={cn("h-1.5 flex-1 rounded-full", step <= strength ? strength < 3 ? "bg-sun" : "bg-teal" : "bg-border")} />)}</div><p className="mt-2 text-xs text-muted-foreground">{t('Mix upper and lower case, numbers and symbols for a stronger password.')}</p></div>}
            <Field label={t("Confirm password")} error={errors.confirmPassword}><Input type={showPassword ? "text" : "password"} autoComplete="new-password" aria-label={t("Confirm password")} aria-invalid={Boolean(errors.confirmPassword)} placeholder={t("Type your password again")} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-12 rounded-xl bg-card px-4" /></Field>
          </>}
          {mode === "in" && failedEmail && <div role="status" className="rounded-xl bg-secondary p-3 text-sm">
            <p>{t("Could not sign in. If the account is new, confirm it from the email we sent, or send the confirmation again.")}</p>
            <button type="button" disabled={busy || resent} className="mt-2 min-h-11 font-semibold text-teal underline disabled:opacity-60" onClick={async () => { setBusy(true); try { const r = await call({ data: { op: "resendConfirmation", email: failedEmail } }); if (r.ok) { setResent(true); toast.success(t("If that account exists, a new confirmation email is on its way.")); } } finally { setBusy(false); } }}>{resent ? t("Confirmation sent") : t("Send the confirmation email again")}</button>
          </div>}
          {mode === "in" && <div className="flex flex-wrap items-center justify-between gap-2"><label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-primary" />{t('Keep me signed in')}</label><button type="button" onClick={() => changeMode("forgot")} className="min-h-11 text-sm font-semibold text-teal hover:underline">{t('Forgot password?')}</button></div>}
          {mode === "up" && <div><label className="flex cursor-pointer items-start gap-3 text-sm leading-6"><input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-primary" /><span>{t('I agree to the ')}<Link to="/terms" className="font-semibold text-teal underline">{t('Terms')}</Link>{t(' and ')}<Link to="/privacy" className="font-semibold text-teal underline">{t('Privacy Policy')}</Link>{t(".")}</span></label>{errors.terms && <p role="alert" className="mt-1 text-xs text-destructive">{authErrorText(errors.terms, language)}</p>}<p className="mt-2 pl-7 text-xs leading-5 text-muted-foreground">{t('Your travel journal stays on your device. Account conversations are private to you.')}</p></div>}
          {mode === "up" && <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-primary" />{t('Keep me signed in on this device')}</label>}
          {mode !== "in" && formError && <div role="alert" className="rounded-xl bg-secondary p-3 text-sm"><p className="text-destructive">{formError}</p></div>}
          <Button type="submit" size="lg" disabled={busy} className="h-13 w-full rounded-xl">{busy ? <Loader2 className="animate-spin" /> : mode === "up" ? <Check /> : <LockKeyhole />}{busy ? t("Please wait…") : mode === "up" ? t("Create my account") : mode === "forgot" ? t("Send reset link") : t("Log in to SkyMate")}</Button>
        </form>
        <div className="mt-6 text-center text-sm text-muted-foreground">{mode === "in" ? <>{t('New to SkyMate? ')}<button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => changeMode("up")}>{t('Create an account')}</button></> : mode === "up" ? <>{t('Already have an account? ')}<button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => changeMode("in")}>{t('Log in')}</button></> : <button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => changeMode("in")}>{t('Back to log in')}</button>}</div>
      </div>
      <p className="text-center text-xs text-muted-foreground">{t('By continuing, you agree to thoughtful, safe travel. ')}<Link to="/privacy" className="underline">{t('How we protect your data')}</Link></p>
    </main>
  </div>;
}

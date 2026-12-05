import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Compass, Eye, EyeOff, Loader2, LockKeyhole, MapPinned, ShieldCheck } from "lucide-react";
import { authMode, requestPasswordReset, resetPassword, sendVerificationCode, verifyCode, type AuthMode } from "../api/client";
import { getDestination, places } from "../data";
import { useI18n } from "../i18n";
import { useAuth } from "../hooks/useAuth";
import { LanguageSwitch } from "../components/layout/LanguageSwitch";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/fields";
import { Photo } from "../components/ui/Photo";

type Step = "signin" | "register" | "verify" | "forgot" | "reset";

/**
 * Login, register, email code verification and password reset.
 *
 * When the SkyMate API answers, sign-in and sign-up go through it. The email-code and
 * password-reset steps have no endpoint yet, so on the server they are skipped and the
 * page says so; offline the whole flow runs on this device.
 */
export function AuthPage() {
  const { m, fill } = useI18n();
  const navigate = useNavigate();
  const { user, signIn, signUp, signInWithGoogle, signOut } = useAuth();
  const [step, setStep] = useState<Step>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<AuthMode>("device");

  useEffect(() => {
    let alive = true;
    void authMode().then((next) => { if (alive) setMode(next); });
    return () => { alive = false; };
  }, []);

  const onServer = mode === "server";

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (cause) {
      setError(cause instanceof Error && cause.message ? cause.message : m.auth.wrongCode);
    } finally {
      setBusy(false);
    }
  };
  const go = (next: Step) => {
    setStep(next);
    setError("");
    setNote("");
    setCode("");
  };
  const done = () => navigate("/"); // the header greets the user by name

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      if (step === "signin") {
        await signIn(email, password);
        done();
      } else if (step === "register") {
        if (onServer) {
          await signUp(name, email, password);
          done();
          return;
        }
        await sendVerificationCode(email);
        setNote(m.auth.codeSent);
        setStep("verify");
      } else if (step === "verify") {
        if (!(await verifyCode(email, code))) return setError(m.auth.wrongCode);
        await signUp(name, email, password);
        done();
      } else if (step === "forgot") {
        if (onServer) return setNote(m.auth.noReset);
        await requestPasswordReset(email);
        setNote(m.auth.codeSent);
        setStep("reset");
      } else if (step === "reset") {
        if (!(await verifyCode(email, code))) return setError(m.auth.wrongCode);
        if (password !== confirm) return setError(m.auth.passwordsDiffer);
        await resetPassword({ email, code, password });
        setPassword("");
        setConfirm("");
        setStep("signin");
        setNote(m.auth.resetDone);
      }
    });
  };

  const resend = () => run(async () => {
    await (step === "verify" ? sendVerificationCode(email) : requestPasswordReset(email));
    setNote(m.auth.codeSent);
  });

  const titles: Record<Step, [string, string]> = {
    signin: [m.auth.signinTitle, m.auth.signinSubtitle],
    register: [m.auth.registerTitle, m.auth.registerSubtitle],
    verify: [m.auth.verifyTitle, fill(m.auth.verifySubtitle, { email })],
    forgot: [m.auth.forgotTitle, fill(m.auth.forgotSubtitle, { email })],
    reset: [m.auth.resetTitle, fill(m.auth.resetSubtitle, { email })],
  };
  const [title, subtitle] = titles[step];
  const needsCode = step === "verify" || step === "reset";
  const needsEmail = step === "signin" || step === "register" || step === "forgot";
  const needsPassword = step === "signin" || step === "register";
  const submitLabel = { signin: m.auth.submitSignIn, register: m.auth.submitRegister, verify: m.auth.verify, forgot: m.auth.sendCode, reset: m.auth.savePassword }[step];
  const hero = getDestination("udaipur");

  if (user) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-5">
        <section className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-lift">
          <div className="mb-6 flex justify-center"><LanguageSwitch /></div>
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sun text-sun-foreground"><Compass className="h-7 w-7" /></span>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal">{m.auth.signedIn}</p>
          <h1 className="mt-2 text-3xl">{fill(m.auth.welcome, { name: user.name })}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{fill(m.auth.signedInAs, { email: user.email })}</p>
          <div className="mt-6 grid gap-2">
            <Button asChild><Link to="/">{m.nav.home}</Link></Button>
            <Button variant="outline" onClick={signOut}>{m.auth.signOut}</Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      {hero && (
        <section className="relative hidden min-h-screen overflow-hidden lg:block">
          <Photo src={hero.image} alt={`${hero.name}, ${hero.region}`} gradient={hero.gradient} className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-scrim" />
          <div className="absolute inset-0 flex flex-col justify-between p-10 text-on-image xl:p-14">
            <Link to="/" aria-label={m.appName} className="inline-flex items-center gap-2 font-display text-xl font-semibold">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sun text-sun-foreground"><Compass className="h-5 w-5" /></span>
              {m.appName}
            </Link>
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-sun">{m.auth.eyebrow}</p>
              <h2 className="mt-4 text-5xl font-semibold leading-[1.05] xl:text-6xl">
                {m.auth.heroLine1}<br />{m.auth.heroLine2}
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 opacity-85">{m.auth.heroText}</p>
              <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold">
                <span className="flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur"><MapPinned className="h-4 w-4" />{fill(m.auth.chipPlaces, { count: places.length })}</span>
                <span className="flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur"><ShieldCheck className="h-4 w-4" />{m.auth.chipJournal}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <main className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-10 xl:px-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <LanguageSwitch />
          <Link to="/" className="ms-auto inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="rtl-flip h-4 w-4" />{m.auth.backToExploring}
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">{m.auth.eyebrow}</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight">{title}</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{subtitle}</p>
          </div>

          {needsPassword && !onServer && (
            <>
              <Button type="button" variant="outline" size="lg" className="w-full gap-3 rounded-xl" disabled={busy} onClick={() => run(async () => { await signInWithGoogle(); done(); })}>
                <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
                  <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.4-4.7 7l7.3 5.7c4.3-4 6.8-9.9 6.8-17.2z" />
                  <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
                  <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.7 2.3-8.6 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
                </svg>
                {m.auth.google}
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">{m.auth.googleDemo}</p>
              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />{m.auth.orEmail}<span className="h-px flex-1 bg-border" />
              </div>
            </>
          )}

          <form onSubmit={submit} className="space-y-4">
            {step === "register" && (
              <label className="block text-sm font-semibold">
                {m.auth.name}
                <Input required autoComplete="name" className="mt-2 h-12 rounded-xl bg-card px-4" value={name} onChange={(e) => setName(e.target.value)} />
              </label>
            )}
            {needsEmail && (
              <label className="block text-sm font-semibold">
                {step === "register" ? m.auth.gmail : m.auth.email}
                <Input required type="email" dir="ltr" autoComplete="email" placeholder="you@example.com" className="mt-2 h-12 rounded-xl bg-card px-4" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
            )}
            {needsCode && (
              <label className="block text-sm font-semibold">
                {m.auth.code}
                <Input required inputMode="numeric" dir="ltr" maxLength={6} placeholder="••••••" className="mt-2 h-12 rounded-xl bg-card px-4 text-center text-lg tracking-[0.5em]" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
              </label>
            )}
            {(needsPassword || step === "reset") && (
              <label className="block text-sm font-semibold">
                {step === "reset" ? m.auth.newPassword : m.auth.password}
                <div className="relative mt-2">
                  <Input required type={showPassword ? "text" : "password"} minLength={step === "signin" ? 6 : 8} autoComplete={step === "signin" ? "current-password" : "new-password"} className="h-12 rounded-xl bg-card px-4 pe-12" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <Button type="button" size="icon" variant="ghost" aria-label={showPassword ? m.auth.hidePassword : m.auth.showPassword} onClick={() => setShowPassword((v) => !v)} className="absolute end-1 top-1 h-10 w-10">
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </label>
            )}
            {step === "reset" && (
              <label className="block text-sm font-semibold">
                {m.auth.confirmPassword}
                <Input required type={showPassword ? "text" : "password"} minLength={8} autoComplete="new-password" className="mt-2 h-12 rounded-xl bg-card px-4" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </label>
            )}

            {step === "signin" && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={() => go("forgot")} className="min-h-11 text-sm font-semibold text-teal hover:underline">{m.auth.forgot}</button>
              </div>
            )}

            {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
            {note && <p role="status" className="text-sm font-medium text-teal">{note}</p>}

            <Button type="submit" size="lg" disabled={busy} className="w-full rounded-xl">
              {busy ? <Loader2 className="animate-spin" /> : step === "register" ? <Check /> : <LockKeyhole />}
              {busy ? m.auth.pleaseWait : submitLabel}
            </Button>
          </form>

          {needsPassword && onServer && <p className="mt-4 text-xs text-muted-foreground">{m.auth.noGoogle}</p>}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 text-sm text-muted-foreground">
            {needsCode && <button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={resend} disabled={busy}>{m.auth.resend}</button>}
            {step === "signin" && <><span>{m.auth.newHere}</span><button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => go("register")}>{m.auth.register}</button></>}
            {step === "register" && <><span>{m.auth.alreadyHere}</span><button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => go("signin")}>{m.auth.signIn}</button></>}
            {step !== "signin" && step !== "register" && <button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => go("signin")}>{m.auth.backToSignIn}</button>}
          </div>

          <p className="mt-4 text-xs text-muted-foreground">{onServer ? m.auth.mockServer : m.auth.mock}</p>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          {m.auth.footerNote} <Link to="/legal" className="underline">{m.auth.footerLink}</Link>
        </p>
      </main>
    </div>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2, LockKeyhole, MapPinned, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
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

const authHero = DESTINATIONS.find((d) => d.id === "udaipur") ?? DESTINATIONS[0];

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => ({ next: oauthReturnPath(search["next"]) }),
  head: () => ({ meta: [
    { title: "Your next chapter — SkyMate" },
    { name: "description", content: "Sign in or create your SkyMate account for AI trip planning, saved conversations and community discoveries." },
    { property: "og:title", content: "Your next chapter — SkyMate" },
    { property: "og:description", content: "Your plans, places and possibilities are right here." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ...(authHero?.image.startsWith("https://") ? [{ property: "og:image", content: authHero.image }, { name: "twitter:image", content: authHero.image }] : []),
  ] }),
  component: AuthPage,
});

const GoogleG = () => <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;

function Field({ label, error, children }: { label: string; error: string | undefined; children: ReactNode }) {
  const { language } = useAuthLanguage();
  return <label className="block text-sm font-semibold text-foreground">{label}<div className="mt-2">{children}</div>{error && <span role="alert" className="mt-1.5 block text-xs font-medium text-destructive">{authErrorText(error, language)}</span>}</label>;
}

function AuthPage() {
  const navigate = useNavigate();
  const { language, text: t, setLanguage } = useAuthLanguage();
  const { next = "/" } = Route.useSearch();
  const { user } = useAuth();
  const [mode, setMode] = useState<AuthMode>("in");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});

  useEffect(() => { if (user && next !== "/") window.location.assign(next); }, [user, next]);

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode); setErrors({}); setPassword(""); setConfirmPassword(""); setAcceptedTerms(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateAuthForm({ mode, email, password, fullName, confirmPassword, acceptedTerms });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        toast.success(t("Check your email for a secure reset link.", "راجع بريدك الإلكتروني للحصول على رابط استعادة آمن."));
      } else if (mode === "up") {
        const { error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: fullName.trim() }, emailRedirectTo: new URL(next, window.location.origin).href } });
        if (error) throw error;
        setSessionPreference(remember);
        actions.update({ name: fullName.trim() });
        toast.success(t("Your account is created. Check your email to confirm it.", "تم إنشاء حسابك. افتح بريدك الإلكتروني لتأكيده."));
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setSessionPreference(remember);
        if (next !== "/") window.location.assign(next); else void navigate({ to: "/" });
      }
    } catch (err) { toast.error(authErrorText(err instanceof Error ? err.message : "Something went wrong. Please try again.", language)); }
    finally { setBusy(false); }
  };

  const social = async (provider: "google" | "lovable") => {
    setBusy(true);
    try {
      setSessionPreference(true);
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: new URL(next, window.location.origin).href });
      if (result.error) { toast.error(authErrorText(result.error.message ?? "Sign-in failed", language)); return; }
      if (result.redirected) return;
      if (next !== "/") window.location.assign(next); else void navigate({ to: "/" });
    } catch (err) { toast.error(authErrorText(err instanceof Error ? err.message : "Social sign-in is unavailable right now.", language)); }
    finally { setBusy(false); }
  };

  if (user) return <main lang={language} dir={language === "ar" ? "rtl" : "ltr"} className="grid min-h-screen place-items-center bg-background px-5"><section className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-lift"><div className="mb-6 flex justify-center"><AuthLanguagePicker language={language} onChange={setLanguage} /></div><SkyMateMark className="mx-auto h-14 w-14" /><p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal">{t('Welcome back', 'أهلًا بعودتك')}</p><h1 className="mt-2 text-3xl">{t("You're signed in", 'تم تسجيل دخولك')}</h1><p className="mt-2 text-sm text-muted-foreground">{user.email}</p><div className="mt-6 grid gap-2"><Button asChild><Link to="/">{t('Continue to SkyMate', 'المتابعة إلى SkyMate')}<ArrowRight /></Link></Button><Button variant="outline" onClick={() => { clearSessionPreference(); void supabase.auth.signOut(); }}>{t('Sign out', 'تسجيل الخروج')}</Button></div></section></main>;

  if (!authHero) return null;
  const strength = passwordScore(password);
  const title = mode === "up" ? t("Make room for your next journey", "ابدأ رحلتك القادمة") : mode === "forgot" ? t("Find your way back", "استعد حسابك") : t("Welcome back, traveller", "أهلًا بعودتك، يا مسافر");
  const subtitle = mode === "up" ? t("Create your account to shape plans, save conversations and share discoveries.", "أنشئ حسابك لتخطيط الرحلات وحفظ المحادثات ومشاركة اكتشافاتك.") : mode === "forgot" ? t("Enter your account email and we'll send you a secure reset link.", "أدخل بريد حسابك وسنرسل لك رابطًا آمنًا لاستعادة كلمة المرور.") : t("Your plans, places and possibilities are right here.", "خططك وأماكنك المفضلة ورحلتك القادمة في مكان واحد.");

  return <div lang={language} dir={language === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-background lg:grid lg:grid-cols-[1.05fr_0.95fr]">
    <section className="relative hidden min-h-screen overflow-hidden lg:block">
      <Img src={authHero.image} alt={`${authHero.name}, ${authHero.region}`} gradient={authHero.gradient} className="absolute inset-0 h-full" eager />
      <div className="absolute inset-0 bg-scrim" />
      <div className="absolute inset-0 flex flex-col justify-between p-10 text-on-image xl:p-14">
        <Link to="/" aria-label="SkyMate home"><SkyMateLogo /></Link>
        <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[0.24em] text-sun">{t('The world is waiting', 'العالم في انتظارك')}</p><h2 className="mt-4 text-5xl font-semibold leading-[1.05] xl:text-6xl">{t('Collect moments,', 'اجمع اللحظات،')}<br />{t('not just pins.', 'وليس الأماكن فقط.')}</h2><p className="mt-5 max-w-md text-base leading-7 opacity-85">{t('From a saved idea to a day-by-day journey, SkyMate keeps every part of your adventure within reach.', 'من فكرة محفوظة إلى خطة يومية، كل تفاصيل مغامرتك قريبة منك مع SkyMate.')}</p><div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold"><span className="flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur"><MapPinned className="h-4 w-4" />{t('24 curated destinations', 'وجهات مختارة بعناية')}</span><span className="flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur"><ShieldCheck className="h-4 w-4" />{t('Private on-device journal', 'مذكرات خاصة على جهازك')}</span></div></div>
      </div>
    </section>

    <main className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-14 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-3"><AuthLanguagePicker language={language} onChange={setLanguage} /><Link to="/" className="ms-auto inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />{t('Back to exploring', 'العودة للاستكشاف')}</Link></div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">{t('Your next chapter', 'رحلتك القادمة')}</p><h1 className="mt-3 text-4xl font-semibold leading-tight">{title}</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">{subtitle}</p></div>
        {mode !== "forgot" && <>
          <div className="grid gap-2 sm:grid-cols-2"><Button type="button" variant="outline" className="h-12 rounded-xl" disabled={busy} onClick={() => void social("google")}><GoogleG />Google</Button><Button type="button" variant="outline" className="h-12 rounded-xl" disabled={busy} onClick={() => void social("lovable")}><LovableMark />Lovable</Button></div>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />{t('OR CONTINUE WITH EMAIL', 'أو المتابعة بالبريد الإلكتروني')}<span className="h-px flex-1 bg-border" /></div>
        </>}
        <form noValidate onSubmit={(e) => void submit(e)} className="space-y-4">
          {mode === "up" && <Field label={t("Full name", "الاسم الكامل")} error={errors.fullName}><Input autoComplete="name" aria-label={t("Full name", "الاسم الكامل")} aria-invalid={Boolean(errors.fullName)} placeholder="Ahmed Tarek" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-12 rounded-xl bg-card px-4" /></Field>}
          <Field label={t("Email address", "البريد الإلكتروني")} error={errors.email}><Input dir="ltr" type="email" inputMode="email" autoComplete="email" aria-label={t("Email address", "البريد الإلكتروني")} aria-invalid={Boolean(errors.email)} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-card px-4" /></Field>
          {mode !== "forgot" && <Field label={t("Password", "كلمة المرور")} error={errors.password}><div className="relative"><Input type={showPassword ? "text" : "password"} autoComplete={mode === "up" ? "new-password" : "current-password"} aria-label={t("Password", "كلمة المرور")} aria-invalid={Boolean(errors.password)} placeholder={mode === "up" ? t("At least 12 characters", "12 حرفًا على الأقل") : t("Your password", "كلمة المرور")} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl bg-card px-4 pe-12" /><Button type="button" size="icon" variant="ghost" aria-label={showPassword ? t("Hide password", "إخفاء كلمة المرور") : t("Show password", "إظهار كلمة المرور")} onClick={() => setShowPassword((value) => !value)} className="absolute end-1 top-1 h-10 w-10">{showPassword ? <EyeOff /> : <Eye />}</Button></div></Field>}
          {mode === "up" && <>
            {password && <div className="rounded-xl bg-muted p-3"><div className="flex gap-1" aria-label={`Password strength ${strength} of 4`}>{[1, 2, 3, 4].map((step) => <span key={step} className={cn("h-1.5 flex-1 rounded-full", step <= strength ? strength < 3 ? "bg-sun" : "bg-teal" : "bg-border")} />)}</div><p className="mt-2 text-xs text-muted-foreground">{t('Mix upper and lower case, numbers and symbols for a stronger password.', 'استخدم حروفًا وأرقامًا ورموزًا لكلمة مرور أقوى.')}</p></div>}
            <Field label={t("Confirm password", "تأكيد كلمة المرور")} error={errors.confirmPassword}><Input type={showPassword ? "text" : "password"} autoComplete="new-password" aria-label={t("Confirm password", "تأكيد كلمة المرور")} aria-invalid={Boolean(errors.confirmPassword)} placeholder={t("Type your password again", "أعد إدخال كلمة المرور")} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-12 rounded-xl bg-card px-4" /></Field>
          </>}
          {mode === "in" && <div className="flex flex-wrap items-center justify-between gap-2"><label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-primary" />{t('Keep me signed in', 'تذكر تسجيل دخولي')}</label><button type="button" onClick={() => changeMode("forgot")} className="min-h-11 text-sm font-semibold text-teal hover:underline">{t('Forgot password?', 'نسيت كلمة المرور؟')}</button></div>}
          {mode === "up" && <div><label className="flex cursor-pointer items-start gap-3 text-sm leading-6"><input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-primary" /><span>{t('I agree to the ', 'أوافق على ')}<Link to="/terms" className="font-semibold text-teal underline">{t('Terms', 'الشروط')}</Link>{t(' and ', ' و')}<Link to="/privacy" className="font-semibold text-teal underline">{t('Privacy Policy', 'سياسة الخصوصية')}</Link>{t(".", ".")}</span></label>{errors.terms && <p role="alert" className="mt-1 text-xs text-destructive">{authErrorText(errors.terms, language)}</p>}<p className="mt-2 pl-7 text-xs leading-5 text-muted-foreground">{t('Your travel journal stays on your device. Account conversations are private to you.', 'مذكرات رحلاتك تبقى على جهازك. محادثات حسابك خاصة بك.')}</p></div>}
          {mode === "up" && <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-primary" />{t('Keep me signed in on this device', 'تذكر دخولي على هذا الجهاز')}</label>}
          <Button type="submit" size="lg" disabled={busy} className="h-13 w-full rounded-xl">{busy ? <Loader2 className="animate-spin" /> : mode === "up" ? <Check /> : <LockKeyhole />}{busy ? t("Please wait…", "يرجى الانتظار…") : mode === "up" ? t("Create my account", "إنشاء حسابي") : mode === "forgot" ? t("Send reset link", "إرسال رابط الاستعادة") : t("Log in to SkyMate", "دخول إلى SkyMate")}</Button>
        </form>
        <div className="mt-6 text-center text-sm text-muted-foreground">{mode === "in" ? <>{t('New to SkyMate? ', 'جديد في SkyMate؟ ')}<button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => changeMode("up")}>{t('Create an account', 'إنشاء حساب')}</button></> : mode === "up" ? <>{t('Already have an account? ', 'لديك حساب بالفعل؟ ')}<button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => changeMode("in")}>{t('Log in', 'تسجيل الدخول')}</button></> : <button type="button" className="min-h-11 font-bold text-teal hover:underline" onClick={() => changeMode("in")}>{t('Back to log in', 'العودة لتسجيل الدخول')}</button>}</div>
      </div>
      <p className="text-center text-xs text-muted-foreground">{t('By continuing, you agree to thoughtful, safe travel. ', 'بالاستمرار، أنت توافق على السفر المسؤول والآمن. ')}<Link to="/privacy" className="underline">{t('How we protect your data', 'كيف نحمي بياناتك')}</Link></p>
    </main>
  </div>;
}

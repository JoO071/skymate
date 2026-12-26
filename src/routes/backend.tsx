import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Loader2, Unplug, Trash2, Plus, Send, ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/ui-bits";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import type { SkyMateAction } from "@/lib/skymate-actions";
import { GoogleButton } from "@/components/GoogleButton";
import { formatUsd, toUsd } from "@/lib/data";
import { t, useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/backend")({ head: () => ({ meta: [
  { title: t("SkyMate account — SkyMate") }, { name: "description", content: t("Your SkyMate account: profile, trips, preferences and security.") },
  { property: "og:title", content: t("SkyMate account") }, { property: "og:description", content: t("Your SkyMate account in the web app.") }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
] }), component: Backend });

type User = { id?: number; firstName?: string | null; lastName?: string | null; email?: string | null; phoneNumber?: string | null; emailConfirmed?: boolean };
type Trip = { id: number; destination?: string | null; budget?: number; currency?: string | null; daysNumber?: number; travellersCount?: number; startDate?: string; pace?: string };
type Pref = { id: number; type?: string | null; interest?: string | null; pace?: string | null };
type Account = { user: User; roles: string[]; trips: Trip[]; preferences: Pref[] };
type Chat = { id: number; title?: string | null; updatedAtUtc?: string | null };
type Message = { id: number; role: string; content?: string | null; isHelpful?: boolean | null };
type FieldDef = [name: string, label: string, type?: string];

function useSkyMate() {
  const call = useServerFn(skyMateCall);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const run = useCallback(async (action: SkyMateAction, success?: string) => {
    setBusy(true); setError(""); setNotice("");
    try { const r = await call({ data: action }); if (!r.ok) { setError(r.error); return null; } if (success) setNotice(success); return { ok: true as const, data: JSON.parse(r.data) as unknown }; }
    catch { setError("Please check the form and try again."); return null; }
    finally { setBusy(false); }
  }, [call]);
  return { run, busy, error, notice };
}

function MiniForm({ fields, submit, busy, onSubmit, initial }: { fields: FieldDef[]; submit: string; busy: boolean; onSubmit: (v: Record<string, string>) => Promise<unknown>; initial?: Record<string, string> }) {
  const [v, setV] = useState<Record<string, string>>(initial ?? {});
  return <form className="grid gap-3 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); const ok = await onSubmit(v); if (ok) setV(initial ?? {}); }}>
    {fields.map(([name, label, type]) => <label key={name} className="block min-w-0 text-sm">{label}{type === "textarea" ? <Textarea required value={v[name] ?? ""} onChange={(e) => setV({ ...v, [name]: e.target.value })} /> : <Input required type={type ?? "text"} autoComplete={type === "password" ? "off" : undefined} value={v[name] ?? ""} onChange={(e) => setV({ ...v, [name]: e.target.value })} />}</label>)}
    <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />}{submit}</Button></div>
  </form>;
}
const Section = ({ title, children }: { title: string; children: ReactNode }) => <section className="space-y-3 border-t pt-5"><h2 className="text-xl">{title}</h2>{children}</section>;

function Backend() {
  const { run, busy, error, notice } = useSkyMate();
  const [account, setAccount] = useState<Account | null>(null), [checked, setChecked] = useState(false);
  const reload = useCallback(async () => { const r = await run({ op: "load" }); setAccount(r ? (r.data as Account) : null); setChecked(true); }, [run]);
  useEffect(() => { void reload(); }, [reload]);
  const status = <div aria-live="polite">{error && checked && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}{notice && <p className="rounded-xl bg-primary/10 p-3 text-sm">{notice}</p>}</div>;
  return <div className="mx-auto max-w-3xl space-y-6"><PageHeader eyebrow={t("Mobile & web")} title={t("SkyMate account")} />
    <p className="text-sm text-muted-foreground">{t("Your account on the SkyMate server. The web app signs in with the same account, and your local journal is never uploaded.")}</p>
    {!checked ? <Loader2 className="animate-spin" aria-label={t("Loading")} /> : !account ? <SignedOut run={run} busy={busy} onConnected={reload} status={status} /> : <SignedIn account={account} run={run} busy={busy} reload={reload} status={status} onLeave={() => setAccount(null)} />}
  </div>;
}

type Run = ReturnType<typeof useSkyMate>["run"];
function SignedOut({ run, busy, onConnected, status }: { run: Run; busy: boolean; onConnected: () => Promise<void>; status: ReactNode }) {
  return <Tabs defaultValue="login"><TabsList className="no-scrollbar h-auto w-full justify-start overflow-x-auto"><TabsTrigger value="login">{t("Sign in")}</TabsTrigger><TabsTrigger value="register">{t("Create account")}</TabsTrigger><TabsTrigger value="confirm">{t("Confirm email")}</TabsTrigger><TabsTrigger value="reset">{t("Forgot password")}</TabsTrigger></TabsList>
    <div className="mt-4">{status}</div>
    <TabsContent value="login" className="pt-2"><MiniForm busy={busy} submit="Connect SkyMate" fields={[["email", t("Email"), "email"], ["password", t("Password"), "password"]]} onSubmit={async (v) => { const r = await run({ op: "login", email: v["email"] ?? "", password: v["password"] ?? "" }); if (r) await onConnected(); return r; }} /></TabsContent>
    <TabsContent value="register" className="pt-2"><MiniForm busy={busy} submit="Create SkyMate account" fields={[["firstName", t("First name")], ["lastName", t("Last name")], ["email", t("Email"), "email"], ["password", t("Password"), "password"], ["confirmPassword", t("Confirm password"), "password"]]} onSubmit={(v) => run({ op: "register", firstName: v["firstName"] ?? "", lastName: v["lastName"] ?? "", email: v["email"] ?? "", password: v["password"] ?? "", confirmPassword: v["confirmPassword"] ?? "" }, "Account created. Check your email for the confirmation code, then use Confirm email.")} /></TabsContent>
    <TabsContent value="confirm" className="space-y-6 pt-2"><MiniForm busy={busy} submit="Confirm email" fields={[["email", t("Email"), "email"], ["token", t("Code from the email")]]} onSubmit={(v) => run({ op: "confirmEmail", email: v["email"] ?? "", token: v["token"] ?? "" }, "Email confirmed. You can sign in now.")} />
      <MiniForm busy={busy} submit="Resend code" fields={[["email", t("Email"), "email"]]} onSubmit={(v) => run({ op: "resendConfirmation", email: v["email"] ?? "" }, "If the account exists, a new code was sent.")} /></TabsContent>
    <TabsContent value="reset" className="space-y-6 pt-2"><MiniForm busy={busy} submit="Send reset code" fields={[["email", t("Email"), "email"]]} onSubmit={(v) => run({ op: "forgotPassword", email: v["email"] ?? "" }, "If the account exists, a reset code was sent.")} />
      <MiniForm busy={busy} submit="Set new password" fields={[["email", t("Email"), "email"], ["token", t("Reset code")], ["newPassword", t("New password"), "password"], ["confirmPassword", t("Confirm password"), "password"]]} onSubmit={(v) => run({ op: "resetPassword", email: v["email"] ?? "", token: v["token"] ?? "", newPassword: v["newPassword"] ?? "", confirmPassword: v["confirmPassword"] ?? "" }, "Password changed. Sign in with the new password.")} /></TabsContent>
  </Tabs>;
}

function SignedIn({ account, run, busy, reload, status, onLeave }: { account: Account; run: Run; busy: boolean; reload: () => Promise<void>; status: ReactNode; onLeave: () => void }) {
  const u = account.user;
  const { language } = useLanguage();
  // One Google control per page: Google keeps a single callback, so the same button serves the
  // "link Google" job and the "delete with Google" confirmation, whichever one is armed.
  const [googleIntent, setGoogleIntent] = useState<"link" | "delete">("link");
  const [googleError, setGoogleError] = useState("");
  const act = async (a: SkyMateAction, msg?: string) => { const r = await run(a, msg); if (r) await reload(); return r; };
  const google = async (idToken: string) => {
    setGoogleError("");
    if (googleIntent === "delete") {
      if (!window.confirm(t("Delete your SkyMate account permanently?"))) return;
      const r = await run({ op: "deleteAccount", googleIdToken: idToken });
      if (r) onLeave();
      return;
    }
    const r = await run({ op: "googleLink", idToken }, "Google is linked to this account. You can now sign in with Google.");
    if (r) setGoogleIntent("link");
  };
  return <>
    <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-y py-4"><div className="min-w-0"><h2 className="truncate text-xl">{[u.firstName, u.lastName].filter(Boolean).join(" ") || t("SkyMate account")}</h2><p className="truncate text-sm text-muted-foreground">{u.email}{u.emailConfirmed === false && t(" · email not confirmed")}{account.roles.length > 0 && ` · ${account.roles.join(", ")}`}</p></div><Button variant="outline" disabled={busy} onClick={async () => { await run({ op: "logout" }); onLeave(); }}><Unplug />{t("Disconnect")}</Button></section>
    {status}
    <Tabs defaultValue="profile"><TabsList className="no-scrollbar h-auto w-full justify-start overflow-x-auto"><TabsTrigger value="trips">{t("Trips")}</TabsTrigger><TabsTrigger value="conversations">{t("Conversations")}</TabsTrigger><TabsTrigger value="profile">{t("Profile")}</TabsTrigger><TabsTrigger value="security">{t("Security")}</TabsTrigger></TabsList>
      <TabsContent value="trips" className="pt-4"><Trips trips={account.trips} run={run} /></TabsContent>
      <TabsContent value="conversations" className="pt-4"><Conversations run={run} busy={busy} /></TabsContent>
      <TabsContent value="profile" className="space-y-6 pt-4">
        <Section title={t("Name")}><MiniForm key={`${u.firstName}${u.lastName}`} busy={busy} submit="Save name" initial={{ firstName: u.firstName ?? "", lastName: u.lastName ?? "" }} fields={[["firstName", t("First name")], ["lastName", t("Last name")]]} onSubmit={(v) => act({ op: "updateProfile", firstName: v["firstName"] ?? "", lastName: v["lastName"] ?? "" }, "Profile saved.")} /></Section>
        <Section title={t("Phone number")}><p className="text-sm text-muted-foreground">{u.phoneNumber || t("No phone number saved.")}</p><MiniForm busy={busy} submit="Save phone" fields={[["phoneNumber", t("Phone (+country code)"), "tel"]]} onSubmit={(v) => act({ op: "setPhone", phoneNumber: v["phoneNumber"] ?? "" }, "Phone saved.")} />{u.phoneNumber && <Button variant="outline" disabled={busy} onClick={() => void act({ op: "removePhone" }, "Phone removed.")}><Trash2 />{t("Remove phone")}</Button>}</Section>
        <Section title={t("Travel preferences")}>{account.preferences.map((p) => <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b py-2"><p className="min-w-0 truncate text-sm">{p.type} · {p.interest} · {p.pace}</p><Button size="icon" variant="ghost" aria-label={`Delete preference ${p.interest}`} disabled={busy} onClick={() => void act({ op: "deletePreference", id: p.id })}><Trash2 /></Button></div>)}
          <MiniForm busy={busy} submit="Add preference" fields={[["type", t("Type (e.g. Leisure)")], ["interest", t("Interest (e.g. History)")], ["pace", t("Pace (Relaxed, Balanced, Packed)")]]} onSubmit={(v) => act({ op: "savePreference", type: v["type"] ?? "", interest: v["interest"] ?? "", pace: v["pace"] ?? "" }, "Preference added.")} /></Section>
      </TabsContent>
      <TabsContent value="security" className="space-y-6 pt-4">
        <Section title={t("Change password")}><MiniForm busy={busy} submit="Change password" fields={[["currentPassword", t("Current password"), "password"], ["newPassword", t("New password"), "password"], ["confirmPassword", t("Confirm new password"), "password"]]} onSubmit={(v) => run({ op: "changePassword", currentPassword: v["currentPassword"] ?? "", newPassword: v["newPassword"] ?? "", confirmPassword: v["confirmPassword"] ?? "" }, "Password changed.")} /></Section>
        <Section title={t("Change email")}><MiniForm busy={busy} submit="Send confirmation" fields={[["newEmail", t("New email"), "email"], ["currentPassword", t("Current password"), "password"]]} onSubmit={(v) => run({ op: "changeEmail", newEmail: v["newEmail"] ?? "", currentPassword: v["currentPassword"] ?? "" }, "Check the new inbox for the confirmation code.")} />
          <MiniForm busy={busy} submit="Confirm new email" fields={[["newEmail", t("New email"), "email"], ["token", t("Code from the email")]]} onSubmit={(v) => act({ op: "confirmEmailChange", userId: u.id ?? 0, newEmail: v["newEmail"] ?? "", token: v["token"] ?? "" }, "Email updated.")} />
          <p className="text-sm text-muted-foreground">{t("The same confirmation has its own page, so the code can be typed there too.")} <Link to="/confirm-email-change" search={{ email: "", token: "" }} className="font-semibold text-teal hover:underline">{t("Open the confirmation page")}</Link></p></Section>
        <Section title={t("Google sign-in")}>
          {googleIntent === "link" ? <>
            <p className="text-sm text-muted-foreground">{t("Link Google to this account so you can sign in with one tap next time. Your email and password keep working.")}</p>
            <GoogleButton language={language} onToken={(token) => void google(token)} onError={(message) => setGoogleError(t(message))} />
          </> : <p className="text-sm text-muted-foreground">{t("The deletion is waiting for your Google confirmation below.")}</p>}
          {googleError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{googleError}</p>}
        </Section>
        <Section title={t("Sessions")}><Button variant="outline" disabled={busy} onClick={async () => { if (await run({ op: "logoutAll" })) onLeave(); }}><Unplug />{t("Sign out on all devices")}</Button></Section>
        <Section title={t("Delete SkyMate account")}><p className="text-sm text-muted-foreground">{t("Permanently deletes the account and its server data. This device's journal stays.")}</p><MiniForm busy={busy} submit="Delete permanently" fields={[["password", t("Password to confirm"), "password"]]} onSubmit={async (v) => { if (!window.confirm(t("Delete your SkyMate account permanently?"))) return null; const r = await run({ op: "deleteAccount", password: v["password"] ?? "" }); if (r) onLeave(); return r; }} />
          <div className="space-y-2 border-t pt-4">
            <p className="text-sm text-muted-foreground">{t("No password on this account? If you created it with Google, confirm the deletion with Google instead.")}</p>
            {googleIntent === "delete" ? <>
              <p className="text-sm text-destructive">{t("Tap Continue with Google to delete the account. Nothing is deleted until you do.")}</p>
              <GoogleButton language={language} onToken={(token) => void google(token)} onError={(message) => setGoogleError(t(message))} />
              <Button type="button" variant="ghost" disabled={busy} onClick={() => { setGoogleError(""); setGoogleIntent("link"); }}>{t("Cancel")}</Button>
            </> : <Button type="button" variant="outline" disabled={busy} onClick={() => { setGoogleError(""); setGoogleIntent("delete"); }}><Trash2 />{t("Delete with Google instead")}</Button>}
          </div>
        </Section>
      </TabsContent>
    </Tabs>
  </>;
}

function Conversations({ run, busy }: { run: Run; busy: boolean }) {
  const [list, setList] = useState<Chat[] | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const load = useCallback(async () => { const r = await run({ op: "conversations" }); setList(r ? (r.data as Chat[]) : []); }, [run]);
  const open = useCallback(async (id: number) => { const r = await run({ op: "conversationMessages", id }); if (r) { setOpenId(id); setMessages(r.data as Message[]); } }, [run]);
  // POST /conversations/{id}/messages/{messageId}/feedback — the assistant's reply rating.
  const rate = useCallback(async (message: Message, isHelpful: boolean) => {
    if (openId === null) return;
    if (await run({ op: "messageFeedback", id: openId, messageId: message.id, isHelpful })) {
      setMessages((current) => current.map((m) => (m.id === message.id ? { ...m, isHelpful } : m)));
    }
  }, [openId, run]);
  useEffect(() => { void load(); }, [load]);
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled={busy} onClick={async () => { const r = await run({ op: "newConversation" }); if (r) { await load(); const chat = r.data as Chat | null; if (chat?.id) await open(chat.id); } }}><Plus />{t("New conversation")}</Button>
      <span className="text-sm text-muted-foreground">{t("Chat with the SkyMate assistant on your account.")}</span>
    </div>
    {list === null ? <p className="text-sm text-muted-foreground">{t("Loading conversations…")}</p>
      : list.length === 0 ? <p className="text-sm text-muted-foreground">{t("No conversations yet. Start one to chat with the SkyMate assistant.")}</p>
      : <div className="flex flex-wrap gap-2">{list.map((chat) => <span key={chat.id} className="inline-flex items-center"><Button variant={openId === chat.id ? "secondary" : "outline"} disabled={busy} onClick={() => void open(chat.id)}>{chat.title || `${t("Conversation")} ${chat.id}`}</Button><Button size="icon" variant="ghost" aria-label={`${t("Delete")} ${chat.title || chat.id}`} disabled={busy} onClick={async () => { if (!window.confirm(t("Delete this conversation?"))) return; if (await run({ op: "deleteConversation", id: chat.id })) { if (openId === chat.id) { setOpenId(null); setMessages([]); } await load(); } }}><Trash2 /></Button></span>)}</div>}
    {openId !== null && <div className="space-y-3">
      <div aria-live="polite" className="space-y-3">{messages.map((m) => <article key={m.id} className="border-s-2 ps-4"><p className="text-xs font-semibold text-muted-foreground">{m.role === "User" ? t("You") : "SkyMate"}</p><p dir="auto" className="whitespace-pre-wrap break-words">{m.content}</p>
        {m.role !== "User" && <div className="mt-1 flex items-center gap-1">
          <Button size="icon" variant={m.isHelpful === true ? "secondary" : "ghost"} aria-label={t("Helpful")} aria-pressed={m.isHelpful === true} disabled={busy} onClick={() => void rate(m, true)}><ThumbsUp /></Button>
          <Button size="icon" variant={m.isHelpful === false ? "secondary" : "ghost"} aria-label={t("Not helpful")} aria-pressed={m.isHelpful === false} disabled={busy} onClick={() => void rate(m, false)}><ThumbsDown /></Button>
        </div>}
      </article>)}</div>
      <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); if (!draft.trim()) return; if (await run({ op: "sendChatMessage", id: openId, content: draft })) { setDraft(""); await open(openId); } }}>
        <Textarea aria-label={t("Message SkyMate")} dir="auto" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("Ask SkyMate…")} />
        <Button type="submit" disabled={busy || !draft.trim()}>{busy ? <Loader2 className="animate-spin" /> : <Send />}{t("Send")}</Button>
      </form>
    </div>}
  </div>;
}

function Trips({ trips, run }: { trips: Trip[]; run: Run }) {
  const [detail, setDetail] = useState<Trip | null>(null);
  if (!trips.length) return <p className="text-sm text-muted-foreground">{t("No trips in this SkyMate account yet. Trips are created in the mobile app.")}</p>;
  return <div className="space-y-2">{trips.map((trip) => <button key={trip.id} type="button" className="block w-full rounded-xl border p-3 text-left hover:bg-muted" onClick={async () => { const r = await run({ op: "trip", id: trip.id }); if (r) setDetail(r.data as Trip); }}><h3 className="text-lg">{trip.destination}</h3><p className="text-sm text-muted-foreground">{trip.startDate?.slice(0, 10)} · {trip.daysNumber}{t("days ·")} {trip.travellersCount ?? 1}{t("travellers ·")} {formatUsd(toUsd(trip.budget ?? 0, trip.currency))} · {trip.pace}</p>{detail?.id === trip.id && <p className="mt-2 text-xs">{t("Trip #")}{detail.id}{t("loaded from SkyMate · pace")} {detail.pace ?? "not set"}</p>}</button>)}</div>;
}

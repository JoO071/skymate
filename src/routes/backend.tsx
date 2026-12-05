import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Loader2, Unplug, Send, Plus, Trash2, ThumbsUp, ThumbsDown, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/ui-bits";
import { skyMateCall } from "@/lib/skymate-backend.functions";
import type { SkyMateAction } from "@/lib/skymate-actions";

export const Route = createFileRoute("/backend")({ head: () => ({ meta: [
  { title: "SkyMate account — SkyMate" }, { name: "description", content: "Your SkyMate mobile account: profile, trips, assistant conversations, security and admin tools." },
  { property: "og:title", content: "SkyMate account" }, { property: "og:description", content: "Your SkyMate mobile account in the web app." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
] }), component: Backend });

type User = { id?: number; firstName?: string | null; lastName?: string | null; email?: string | null; phoneNumber?: string | null; emailConfirmed?: boolean };
type Trip = { id: number; destination?: string | null; budget?: number; currency?: string | null; daysNumber?: number; travellersCount?: number; startDate?: string; pace?: string };
type Chat = { id: number; title?: string | null; tripId?: number | null; updatedAtUtc?: string };
type Pref = { id: number; type?: string | null; interest?: string | null; pace?: string | null };
type Msg = { id: number; role: "User" | "Assistant"; content?: string | null; isHelpful?: boolean | null };
type Kb = { id: number; title?: string | null; content?: string | null; isActive?: boolean };
type Account = { user: User; roles: string[]; trips: Trip[]; chats: Chat[]; preferences: Pref[] };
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
  return <div className="mx-auto max-w-3xl space-y-6"><PageHeader eyebrow="Mobile & web" title="SkyMate account" />
    <p className="text-sm text-muted-foreground">Your account on the SkyMate mobile server. It is separate from your web sign-in, and your local journal is never uploaded.</p>
    {!checked ? <Loader2 className="animate-spin" aria-label="Loading" /> : !account ? <SignedOut run={run} busy={busy} onConnected={reload} status={status} /> : <SignedIn account={account} run={run} busy={busy} reload={reload} status={status} onLeave={() => setAccount(null)} />}
  </div>;
}

type Run = ReturnType<typeof useSkyMate>["run"];
function SignedOut({ run, busy, onConnected, status }: { run: Run; busy: boolean; onConnected: () => Promise<void>; status: ReactNode }) {
  return <Tabs defaultValue="login"><TabsList className="no-scrollbar h-auto w-full justify-start overflow-x-auto"><TabsTrigger value="login">Sign in</TabsTrigger><TabsTrigger value="register">Create account</TabsTrigger><TabsTrigger value="confirm">Confirm email</TabsTrigger><TabsTrigger value="reset">Forgot password</TabsTrigger></TabsList>
    <div className="mt-4">{status}</div>
    <TabsContent value="login" className="pt-2"><MiniForm busy={busy} submit="Connect SkyMate" fields={[["email", "Email", "email"], ["password", "Password", "password"]]} onSubmit={async (v) => { const r = await run({ op: "login", email: v["email"] ?? "", password: v["password"] ?? "" }); if (r) await onConnected(); return r; }} /></TabsContent>
    <TabsContent value="register" className="pt-2"><MiniForm busy={busy} submit="Create SkyMate account" fields={[["firstName", "First name"], ["lastName", "Last name"], ["email", "Email", "email"], ["password", "Password", "password"], ["confirmPassword", "Confirm password", "password"]]} onSubmit={(v) => run({ op: "register", firstName: v["firstName"] ?? "", lastName: v["lastName"] ?? "", email: v["email"] ?? "", password: v["password"] ?? "", confirmPassword: v["confirmPassword"] ?? "" }, "Account created. Check your email for the confirmation code, then use Confirm email.")} /></TabsContent>
    <TabsContent value="confirm" className="space-y-6 pt-2"><MiniForm busy={busy} submit="Confirm email" fields={[["email", "Email", "email"], ["token", "Code from the email"]]} onSubmit={(v) => run({ op: "confirmEmail", email: v["email"] ?? "", token: v["token"] ?? "" }, "Email confirmed. You can sign in now.")} />
      <MiniForm busy={busy} submit="Resend code" fields={[["email", "Email", "email"]]} onSubmit={(v) => run({ op: "resendConfirmation", email: v["email"] ?? "" }, "If the account exists, a new code was sent.")} /></TabsContent>
    <TabsContent value="reset" className="space-y-6 pt-2"><MiniForm busy={busy} submit="Send reset code" fields={[["email", "Email", "email"]]} onSubmit={(v) => run({ op: "forgotPassword", email: v["email"] ?? "" }, "If the account exists, a reset code was sent.")} />
      <MiniForm busy={busy} submit="Set new password" fields={[["email", "Email", "email"], ["token", "Reset code"], ["newPassword", "New password", "password"], ["confirmPassword", "Confirm password", "password"]]} onSubmit={(v) => run({ op: "resetPassword", email: v["email"] ?? "", token: v["token"] ?? "", newPassword: v["newPassword"] ?? "", confirmPassword: v["confirmPassword"] ?? "" }, "Password changed. Sign in with the new password.")} /></TabsContent>
  </Tabs>;
}

function SignedIn({ account, run, busy, reload, status, onLeave }: { account: Account; run: Run; busy: boolean; reload: () => Promise<void>; status: ReactNode; onLeave: () => void }) {
  const u = account.user, admin = account.roles.some((r) => /admin/i.test(r));
  const act = async (a: SkyMateAction, msg?: string) => { const r = await run(a, msg); if (r) await reload(); return r; };
  return <>
    <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-y py-4"><div className="min-w-0"><h2 className="truncate text-xl">{[u.firstName, u.lastName].filter(Boolean).join(" ") || "SkyMate account"}</h2><p className="truncate text-sm text-muted-foreground">{u.email}{u.emailConfirmed === false && " · email not confirmed"}{account.roles.length > 0 && ` · ${account.roles.join(", ")}`}</p></div><Button variant="outline" disabled={busy} onClick={async () => { await run({ op: "logout" }); onLeave(); }}><Unplug />Disconnect</Button></section>
    {status}
    <Tabs defaultValue="chats"><TabsList className="no-scrollbar h-auto w-full justify-start overflow-x-auto"><TabsTrigger value="chats">Assistant</TabsTrigger><TabsTrigger value="trips">Trips</TabsTrigger><TabsTrigger value="profile">Profile</TabsTrigger><TabsTrigger value="security">Security</TabsTrigger>{admin && <TabsTrigger value="admin">Admin</TabsTrigger>}</TabsList>
      <TabsContent value="chats" className="pt-4"><Chats account={account} run={run} busy={busy} reload={reload} /></TabsContent>
      <TabsContent value="trips" className="pt-4"><Trips trips={account.trips} run={run} /></TabsContent>
      <TabsContent value="profile" className="space-y-6 pt-4">
        <Section title="Name"><MiniForm key={`${u.firstName}${u.lastName}`} busy={busy} submit="Save name" initial={{ firstName: u.firstName ?? "", lastName: u.lastName ?? "" }} fields={[["firstName", "First name"], ["lastName", "Last name"]]} onSubmit={(v) => act({ op: "updateProfile", firstName: v["firstName"] ?? "", lastName: v["lastName"] ?? "" }, "Profile saved.")} /></Section>
        <Section title="Phone number"><p className="text-sm text-muted-foreground">{u.phoneNumber || "No phone number saved."}</p><MiniForm busy={busy} submit="Save phone" fields={[["phoneNumber", "Phone (+country code)", "tel"]]} onSubmit={(v) => act({ op: "setPhone", phoneNumber: v["phoneNumber"] ?? "" }, "Phone saved.")} />{u.phoneNumber && <Button variant="outline" disabled={busy} onClick={() => void act({ op: "removePhone" }, "Phone removed.")}><Trash2 />Remove phone</Button>}</Section>
        <Section title="Travel preferences">{account.preferences.map((p) => <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b py-2"><p className="min-w-0 truncate text-sm">{p.type} · {p.interest} · {p.pace}</p><Button size="icon" variant="ghost" aria-label={`Delete preference ${p.interest}`} disabled={busy} onClick={() => void act({ op: "deletePreference", id: p.id })}><Trash2 /></Button></div>)}
          <MiniForm busy={busy} submit="Add preference" fields={[["type", "Type (e.g. Leisure)"], ["interest", "Interest (e.g. History)"], ["pace", "Pace (Relaxed, Balanced, Packed)"]]} onSubmit={(v) => act({ op: "savePreference", type: v["type"] ?? "", interest: v["interest"] ?? "", pace: v["pace"] ?? "" }, "Preference added.")} /></Section>
      </TabsContent>
      <TabsContent value="security" className="space-y-6 pt-4">
        <Section title="Change password"><MiniForm busy={busy} submit="Change password" fields={[["currentPassword", "Current password", "password"], ["newPassword", "New password", "password"], ["confirmPassword", "Confirm new password", "password"]]} onSubmit={(v) => run({ op: "changePassword", currentPassword: v["currentPassword"] ?? "", newPassword: v["newPassword"] ?? "", confirmPassword: v["confirmPassword"] ?? "" }, "Password changed.")} /></Section>
        <Section title="Change email"><MiniForm busy={busy} submit="Send confirmation" fields={[["newEmail", "New email", "email"], ["currentPassword", "Current password", "password"]]} onSubmit={(v) => run({ op: "changeEmail", newEmail: v["newEmail"] ?? "", currentPassword: v["currentPassword"] ?? "" }, "Check the new inbox for the confirmation code.")} />
          <MiniForm busy={busy} submit="Confirm new email" fields={[["newEmail", "New email", "email"], ["token", "Code from the email"]]} onSubmit={(v) => act({ op: "confirmEmailChange", userId: u.id ?? 0, newEmail: v["newEmail"] ?? "", token: v["token"] ?? "" }, "Email updated.")} /></Section>
        <Section title="Sessions"><Button variant="outline" disabled={busy} onClick={async () => { if (await run({ op: "logoutAll" })) onLeave(); }}><Unplug />Sign out on all devices</Button></Section>
        <Section title="Delete SkyMate account"><p className="text-sm text-muted-foreground">Permanently deletes the mobile account and its server data. Your web account and this device's journal stay.</p><MiniForm busy={busy} submit="Delete permanently" fields={[["password", "Password to confirm", "password"]]} onSubmit={async (v) => { if (!window.confirm("Delete your SkyMate mobile account permanently?")) return null; const r = await run({ op: "deleteAccount", password: v["password"] ?? "" }); if (r) onLeave(); return r; }} /></Section>
      </TabsContent>
      {admin && <TabsContent value="admin" className="pt-4"><Admin run={run} busy={busy} /></TabsContent>}
    </Tabs>
  </>;
}

function Trips({ trips, run }: { trips: Trip[]; run: Run }) {
  const [detail, setDetail] = useState<Trip | null>(null);
  if (!trips.length) return <p className="text-sm text-muted-foreground">No trips in this SkyMate account yet. Trips are created in the mobile app.</p>;
  return <div className="space-y-2">{trips.map((t) => <button key={t.id} type="button" className="block w-full rounded-xl border p-3 text-left hover:bg-muted" onClick={async () => { const r = await run({ op: "trip", id: t.id }); if (r) setDetail(r.data as Trip); }}><h3 className="text-lg">{t.destination}</h3><p className="text-sm text-muted-foreground">{t.startDate?.slice(0, 10)} · {t.daysNumber} days · {t.travellersCount ?? 1} travellers · {t.budget} {t.currency} · {t.pace}</p>{detail?.id === t.id && <p className="mt-2 text-xs">Trip #{detail.id} loaded from SkyMate · pace {detail.pace ?? "not set"}</p>}</button>)}</div>;
}

function Chats({ account, run, busy, reload }: { account: Account; run: Run; busy: boolean; reload: () => Promise<void> }) {
  const [id, setId] = useState<number>(), [messages, setMessages] = useState<Msg[]>([]), [content, setContent] = useState(""), [tripId, setTripId] = useState("");
  const open = async (chatId: number) => { const r = await run({ op: "messages", id: chatId }); if (r) { setId(chatId); setMessages(r.data as Msg[]); } };
  return <div className="space-y-4">
    <div className="flex flex-wrap items-end gap-2"><label className="text-sm">Link to trip<select className="mt-1 block h-10 rounded-md border bg-background px-2" value={tripId} onChange={(e) => setTripId(e.target.value)}><option value="">General chat</option>{account.trips.map((t) => <option key={t.id} value={t.id}>{t.destination}</option>)}</select></label>
      <Button disabled={busy} onClick={async () => { const r = await run({ op: "createConversation", ...(tripId ? { tripId: Number(tripId) } : {}) }); if (r) { await reload(); const c = r.data as Chat | null; if (c?.id) await open(c.id); } }}><Plus />New conversation</Button></div>
    <div className="flex flex-wrap gap-2">{account.chats.map((c) => <span key={c.id} className="inline-flex"><Button variant={id === c.id ? "secondary" : "outline"} disabled={busy} onClick={() => void open(c.id)}>{c.title || `Conversation ${c.id}`}</Button><Button size="icon" variant="ghost" aria-label={`Delete ${c.title || "conversation"}`} disabled={busy} onClick={async () => { if (!window.confirm("Delete this conversation?")) return; if (await run({ op: "deleteConversation", id: c.id })) { if (id === c.id) { setId(undefined); setMessages([]); } await reload(); } }}><Trash2 /></Button></span>)}</div>
    {id && <><div aria-live="polite" className="space-y-3">{messages.map((m) => <article key={m.id} className="border-l-2 pl-4"><p className="text-xs font-semibold text-muted-foreground">{m.role === "User" ? "You" : "SkyMate"}</p><p dir="auto" className="whitespace-pre-wrap break-words">{m.content}</p>{m.role === "Assistant" && <div className="mt-1 flex gap-1"><Button size="icon" variant={m.isHelpful === true ? "secondary" : "ghost"} aria-label="Helpful" disabled={busy} onClick={async () => { if (await run({ op: "feedback", id, messageId: m.id, isHelpful: true })) await open(id); }}><ThumbsUp /></Button><Button size="icon" variant={m.isHelpful === false ? "secondary" : "ghost"} aria-label="Not helpful" disabled={busy} onClick={async () => { if (await run({ op: "feedback", id, messageId: m.id, isHelpful: false })) await open(id); }}><ThumbsDown /></Button></div>}</article>)}</div>
      <form onSubmit={async (e) => { e.preventDefault(); if (!content.trim()) return; if (await run({ op: "sendMessage", id, content })) { setContent(""); await open(id); } }} className="space-y-2"><Textarea aria-label="Message SkyMate" dir="auto" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Ask SkyMate…" /><Button type="submit" disabled={busy || !content.trim()}>{busy ? <Loader2 className="animate-spin" /> : <Send />}Send</Button></form></>}
  </div>;
}

function Admin({ run, busy }: { run: Run; busy: boolean }) {
  const [entries, setEntries] = useState<Kb[] | null>(null), [edit, setEdit] = useState<Kb | null>(null);
  const load = useCallback(async () => { const r = await run({ op: "kbList" }); if (r) setEntries(r.data as Kb[]); }, [run]);
  useEffect(() => { void load(); }, [load]);
  return <div className="space-y-6">
    <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={busy} onClick={async () => { if (await run({ op: "kbSeed" }, "Default knowledge added.")) await load(); }}><RefreshCw />Add default knowledge</Button>
      <Button variant="outline" disabled={busy} onClick={async () => { const r = await run({ op: "exportTraining" }); if (!r) return; const url = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 2)], { type: "application/json" })); const a = document.createElement("a"); a.href = url; a.download = "skymate-training-data.json"; a.click(); URL.revokeObjectURL(url); }}><Download />Export anonymized training data</Button></div>
    <Section title={edit ? `Edit: ${edit.title}` : "New knowledge entry"}><MiniForm key={edit?.id ?? "new"} busy={busy} submit={edit ? "Save entry" : "Add entry"} initial={{ title: edit?.title ?? "", content: edit?.content ?? "" }} fields={[["title", "Title"], ["content", "Content", "textarea"]]} onSubmit={async (v) => { const r = await run({ op: "kbSave", ...(edit ? { id: edit.id } : {}), title: v["title"] ?? "", content: v["content"] ?? "", isActive: edit?.isActive ?? true }, "Saved."); if (r) { setEdit(null); await load(); } return r; }} />{edit && <Button variant="ghost" onClick={() => setEdit(null)}>Cancel edit</Button>}</Section>
    <Section title="Knowledge base">{entries === null ? <p className="text-sm text-muted-foreground">Loading…</p> : entries.length === 0 ? <p className="text-sm text-muted-foreground">No entries yet.</p> : entries.map((k) => <div key={k.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b py-2"><button type="button" className="min-w-0 text-left" onClick={() => setEdit(k)}><p className="truncate font-medium">{k.title}{!k.isActive && " (inactive)"}</p><p className="line-clamp-2 text-sm text-muted-foreground">{k.content}</p></button><div className="flex"><Button size="sm" variant="ghost" disabled={busy} onClick={async () => { if (await run({ op: "kbSave", id: k.id, title: k.title ?? "", content: k.content ?? "", isActive: !k.isActive })) await load(); }}>{k.isActive ? "Disable" : "Enable"}</Button><Button size="icon" variant="ghost" aria-label={`Delete ${k.title}`} disabled={busy} onClick={async () => { if (window.confirm("Delete this entry?") && await run({ op: "kbDelete", id: k.id })) await load(); }}><Trash2 /></Button></div></div>)}</Section>
  </div>;
}

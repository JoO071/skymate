import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Download, Loader2, Plus, RefreshCw, Save, ShieldCheck, Sprout, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { SkyMateLogo } from "@/components/SkyMateLogo";
import {
  adminLogin, adminSession, createEntry, deactivateEntry, exportTraining, failureStatus,
  getEntry, isAdminSession, listEntries, seedDefaults, updateEntry,
  type AdminSession, type KnowledgeEntry,
} from "@/lib/admin";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: t("Admin — SkyMate") },
      { name: "description", content: t("Manage the SkyMate assistant knowledge base.") },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const EMPTY = { id: null as number | null, title: "", content: "", isActive: true };

function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [draft, setDraft] = useState<typeof EMPTY | null>(null);
  const [onlyHelpful, setOnlyHelpful] = useState(true);
  const [exported, setExported] = useState("");

  const signedIn = Boolean(session);
  const admin = isAdminSession(session);

  const explain = (error: unknown) => {
    const status = failureStatus(error);
    if (status === "forbidden") return t("This account is signed in but does not have the Admin role.");
    if (status === "auth") return t("The admin session ended. Sign in again.");
    return error instanceof Error ? error.message : t("The request failed.");
  };

  const load = useCallback(async () => {
    setBusy("list"); setProblem("");
    try { setEntries(await listEntries()); }
    catch (error) { setProblem(explain(error)); }
    finally { setBusy(""); }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const current = await adminSession();
        setSession(current);
        if (isAdminSession(current)) await load();
      } catch { setSession(null); }
      finally { setChecking(false); }
    })();
  }, [load]);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy("signin"); setProblem(""); setNote("");
    try {
      await adminLogin(email.trim(), password);
      const current = await adminSession();
      setSession(current);
      setPassword("");
      if (isAdminSession(current)) { setNote(t("Signed in.")); await load(); }
      else setProblem(t("This account is signed in but does not have the Admin role."));
    } catch (error) { setProblem(explain(error)); }
    finally { setBusy(""); }
  };

  const startEdit = async (entry: KnowledgeEntry) => {
    setBusy("open"); setProblem(""); setNote("");
    try {
      const fresh = await getEntry(entry.id);
      setDraft({ id: fresh.id, title: fresh.title ?? "", content: fresh.content ?? "", isActive: fresh.isActive });
    } catch (error) { setProblem(explain(error)); }
    finally { setBusy(""); }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    setBusy("save"); setProblem(""); setNote("");
    try {
      if (draft.id === null) await createEntry(draft.title, draft.content, draft.isActive);
      else await updateEntry(draft.id, draft.title, draft.content, draft.isActive);
      setNote(draft.id === null ? t("Entry created.") : t("Entry saved."));
      setDraft(null);
      await load();
    } catch (error) { setProblem(explain(error)); }
    finally { setBusy(""); }
  };

  const deactivate = async (entry: KnowledgeEntry) => {
    setBusy(`off-${entry.id}`); setProblem(""); setNote("");
    try {
      await deactivateEntry(entry.id);
      setNote(t("Entry deactivated. It can be restored by editing it and marking it active again."));
      await load();
    } catch (error) { setProblem(explain(error)); }
    finally { setBusy(""); }
  };

  const seed = async () => {
    setBusy("seed"); setProblem(""); setNote("");
    try {
      const result = await seedDefaults();
      setNote(`${t("Defaults seeded")} · ${t("added")} ${result?.added ?? 0} · ${t("already present")} ${result?.alreadyPresent ?? 0}`);
      await load();
    } catch (error) { setProblem(explain(error)); }
    finally { setBusy(""); }
  };

  const exportData = async () => {
    setBusy("export"); setProblem(""); setNote(""); setExported("");
    try {
      const result = await exportTraining(onlyHelpful);
      setExported(JSON.stringify(result, null, 2).slice(0, 8000));
      setNote(t("Training data exported."));
    } catch (error) { setProblem(explain(error)); }
    finally { setBusy(""); }
  };

  return (
    <div className="app-frame min-h-screen bg-background">
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex items-center justify-between gap-3">
        <Link to="/" aria-label="SkyMate home"><SkyMateLogo /></Link>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">{t("Back to SkyMate")}</Link>
      </div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">{t("Admin")}</p>
        <h1 className="mt-1 font-display text-3xl leading-tight sm:text-4xl">{t("Assistant knowledge base")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {t("These entries are what SkyMate AI is allowed to answer from. Changes take effect on the next message.")}
        </p>
      </header>

      {checking && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Checking the admin session…")}</p>}

      {!checking && !signedIn && (
        <form onSubmit={signIn} className="space-y-4 rounded-3xl bg-card p-6 shadow-soft">
          <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-teal" /><h2 className="font-display text-xl">{t("Sign in as an admin")}</h2></div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">{t("Email")}</span>
            <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-2xl border bg-background px-4 py-2.5 text-sm" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">{t("Password")}</span>
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-2xl border bg-background px-4 py-2.5 text-sm" />
          </label>
          <Button type="submit" disabled={busy === "signin"}>{busy === "signin" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}{t("Sign in")}</Button>
        </form>
      )}

      {!checking && signedIn && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-card p-4 shadow-soft">
          <div className="text-sm">
            <p className="font-medium">{session?.email ?? t("Signed in")}</p>
            <p className="text-muted-foreground">{admin ? t("Admin role") : t("No Admin role")}</p>
          </div>
          <div className="flex items-center gap-2">
            {admin && <Button variant="outline" onClick={() => void load()} disabled={busy === "list"}>{busy === "list" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}{t("Refresh")}</Button>}
            <Button variant="ghost" onClick={() => { setSession(null); setEntries([]); setDraft(null); setNote(""); setProblem(""); setExported(""); }}>{t("Sign out")}</Button>
          </div>
        </div>
      )}

      {!admin && signedIn && (
        <p className="rounded-3xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          {t("This account is signed in but does not have the Admin role, so the knowledge base is read-only here. The API refuses these calls with 403 until an administrator grants the role to this account.")}
        </p>
      )}

      {(note || problem) && (
        <p className={`rounded-2xl p-3 text-sm ${problem ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground"}`}>{problem || note}</p>
      )}

      {admin && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setDraft({ ...EMPTY })}><Plus className="h-4 w-4" />{t("New entry")}</Button>
            <Button variant="outline" onClick={() => void seed()} disabled={busy === "seed"}>{busy === "seed" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sprout className="h-4 w-4" />}{t("Seed missing defaults")}</Button>
            <Button variant="outline" onClick={() => void exportData()} disabled={busy === "export"}>{busy === "export" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}{t("Export training data")}</Button>
            <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={onlyHelpful} onChange={(e) => setOnlyHelpful(e.target.checked)} className="h-4 w-4" />{t("Only helpful")}</label>
          </div>

          {draft && (
            <form onSubmit={save} className="space-y-3 rounded-3xl bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between"><h2 className="font-display text-xl">{draft.id === null ? t("New entry") : `${t("Editing entry")} #${draft.id}`}</h2><Button type="button" variant="ghost" size="icon" aria-label={t("Close")} onClick={() => setDraft(null)}><X /></Button></div>
              <label className="block text-sm"><span className="mb-1 block font-medium">{t("Title")}</span>
                <input required maxLength={300} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="w-full rounded-2xl border bg-background px-4 py-2.5 text-sm" /></label>
              <label className="block text-sm"><span className="mb-1 block font-medium">{t("Content")}</span>
                <textarea required rows={8} value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} className="w-full resize-y rounded-2xl border bg-background px-4 py-2.5 text-sm" /></label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.isActive} onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })} className="h-4 w-4" />{t("Active")}</label>
              <div className="flex items-center gap-2">
                <Button type="submit" disabled={busy === "save"}>{busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{t("Save")}</Button>
                <Button type="button" variant="ghost" onClick={() => setDraft(null)}>{t("Cancel")}</Button>
              </div>
            </form>
          )}

          <section className="space-y-3">
            <h2 className="font-display text-xl">{t("Entries")} <span className="text-sm font-normal text-muted-foreground">({entries.length})</span></h2>
            {busy === "list" && entries.length === 0 && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading entries…")}</p>}
            {entries.map((entry) => (
              <article key={entry.id} className="rounded-3xl bg-card p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">#{entry.id}</p>
                    <h3 className="font-display text-lg leading-tight">{entry.title || t("Untitled")}</h3>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${entry.isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{entry.isActive ? t("Active") : t("Inactive")}</span>
                </div>
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">{entry.content}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => void startEdit(entry)} disabled={busy === "open"}>{t("Edit")}</Button>
                  <Button variant="ghost" size="sm" onClick={() => void deactivate(entry)} disabled={!entry.isActive || busy === `off-${entry.id}`}>{busy === `off-${entry.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}{t("Deactivate")}</Button>
                </div>
              </article>
            ))}
            {busy !== "list" && entries.length === 0 && <p className="text-sm text-muted-foreground">{t("No entries yet. Use Seed missing defaults to add the original ones.")}</p>}
          </section>

          {exported && (
            <section className="space-y-2">
              <h2 className="font-display text-xl">{t("Training data")}</h2>
              <pre className="max-h-80 overflow-auto rounded-2xl bg-muted p-4 text-xs">{exported}</pre>
            </section>
          )}
        </>
      )}
      </div>
    </div>
  );
}

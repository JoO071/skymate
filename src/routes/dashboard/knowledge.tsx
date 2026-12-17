import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2, Lock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RoleError, loadKnowledge, loadTrainingData } from "@/lib/dashboard";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/dashboard/knowledge")({ component: Knowledge });

function Knowledge() {
  const entries = useQuery({ queryKey: ["dashboard", "knowledge"], queryFn: loadKnowledge, retry: false });
  const [wanted, setWanted] = useState<{ onlyHelpful: boolean } | null>(null);
  const training = useQuery({
    queryKey: ["dashboard", "training", wanted],
    queryFn: () => loadTrainingData(wanted?.onlyHelpful ?? false),
    enabled: wanted !== null,
    retry: false,
  });

  if (entries.isLoading) return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t("Reading the knowledge base…")}</p>;

  if (entries.isError && entries.error instanceof RoleError)
    return (
      <div className="space-y-5">
        <header>
          <h1 className="font-display text-2xl sm:text-3xl">{t("Assistant knowledge")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("GET /api/v1/admin/assistant/knowledge-base")}</p>
        </header>
        <section className="rounded-3xl border border-destructive/30 bg-destructive/5 p-5">
          <p className="flex items-center gap-2 font-medium"><Lock className="h-4 w-4 text-destructive" />{t("Locked: this account has no Admin role")}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("The API answers 403 for knowledge-base reads until an administrator grants the Admin role to this account. Everything else in the dashboard works.")}</p>
          <p className="mt-2 text-xs text-muted-foreground">{entries.error.message}</p>
        </section>
      </div>
    );

  if (entries.isError) return <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{entries.error.message}</p>;

  const list = entries.data ?? [];
  const active = list.filter((entry) => entry.isActive !== false).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl">{t("Assistant knowledge")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("GET /api/v1/admin/assistant/knowledge-base. These entries are what SkyMate AI is allowed to answer from.")}</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-teal">{active}/{list.length} {t("active")}</span>
      </header>

      {list.length === 0 ? (
        <p className="rounded-3xl bg-card p-6 text-sm text-muted-foreground shadow-soft">{t("The knowledge base is empty.")}</p>
      ) : (
        <>
          <ul className="space-y-3 lg:hidden">
            {list.map((entry) => (
              <li key={entry.id} className="rounded-2xl bg-card p-4 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 truncate font-medium">{entry.title?.trim() || t("Untitled")}</p>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${entry.isActive === false ? "bg-muted text-muted-foreground" : "bg-secondary text-teal"}`}>{entry.isActive === false ? t("Inactive") : t("Active")}</span>
                </div>
                <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">{entry.content ?? ""}</p>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-3xl bg-card shadow-soft lg:block">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr><th className="px-4 py-3">{t("Title")}</th><th className="px-4 py-3">{t("Content")}</th><th className="px-4 py-3">{t("State")}</th></tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {list.map((entry) => (
                  <tr key={entry.id} className="align-top hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{entry.title?.trim() || t("Untitled")}</td>
                    <td className="px-4 py-3 text-muted-foreground"><span className="line-clamp-2">{entry.content ?? ""}</span></td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs ${entry.isActive === false ? "bg-muted text-muted-foreground" : "bg-secondary text-teal"}`}>{entry.isActive === false ? t("Inactive") : t("Active")}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <section className="rounded-3xl border border-border/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl">{t("Training data")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("GET /api/v1/admin/assistant/training-data/export")}</p>
          </div>
          <Button variant="outline" onClick={() => setWanted({ onlyHelpful: false })} disabled={training.isFetching}>
            {training.isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}{t("Load export")}
          </Button>
        </div>
        {training.isError && <p className="mt-3 text-sm text-destructive">{training.error instanceof RoleError ? t("This account has no Admin role.") : training.error.message}</p>}
        {training.isSuccess && (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("Export loaded:")} {Array.isArray(training.data) ? `${(training.data as unknown[]).length} ${t("records")}` : t("one record")}
          </p>
        )}
      </section>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import { EmptyState, PageHeader, rise, stagger } from "@/components/ui-bits";
import { actions, useApp } from "@/lib/store";
import { buildNotifications } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [
    { title: t("Notifications — SkyMate") }, { name: "description", content: t("Trip countdowns, memory reminders and food to try.") },
    { property: "og:title", content: t("Notifications — SkyMate") }, { property: "og:description", content: t("Your in-app travel reminders.") },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const state = useApp((s) => s);
  const items = useMemo(() => buildNotifications(state), [state]);
  const read = state.readNotifications;
  useEffect(() => { const t = setTimeout(() => actions.markNotificationsRead(items.map((i) => i.id)), 1500); return () => clearTimeout(t); }, [items]);
  return (
    <div>
      <PageHeader eyebrow={t("In-app")} title={t("Notifications")} />
      <p className="mb-4 text-sm text-muted-foreground">{t("Reminders are shown inside the app only; no push notifications are sent.")}</p>
      {items.length === 0 ? <EmptyState icon={<Bell />} title={t("All caught up")} body={t("Plan a trip or mark places visited and reminders will appear here.")} /> : (
        <motion.ul variants={stagger} initial="hidden" animate="show" className="space-y-3">
          {items.map((n) => (
            <motion.li key={n.id} variants={rise}>
              <Link to={n.to} className={cn("flex gap-3 rounded-3xl bg-card p-4 shadow-soft hover:shadow-lift", !read.includes(n.id) && "ring-2 ring-sun")}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground"><Bell className="h-5 w-5" /></span>
                <span><span className="block font-semibold">{n.title}</span><span className="text-sm text-muted-foreground">{n.body}</span></span>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}

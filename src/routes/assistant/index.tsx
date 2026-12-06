import { createFileRoute } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/assistant/")({
  head: () => ({
    meta: [
      { title: t("Ask SkyMate AI") },
      { name: "description", content: t("Start a private travel conversation about routes, visas, prices, safety and local advice.") },
      { property: "og:title", content: t("Ask SkyMate AI") },
      { property: "og:description", content: t("Start a new travel conversation with SkyMate AI.") },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Empty,
});

function Empty() {
  return (
    <div className="grid min-h-[50vh] place-items-center rounded-3xl bg-card p-8 text-center shadow-soft">
      <div>
        <Compass className="mx-auto h-10 w-10 text-teal" />
        <h1 className="mt-3 font-display text-3xl">{t("Ask SkyMate AI anything")}</h1>
        <p className="mt-2 max-w-md text-muted-foreground">{t("Trips, visas, trains, what to pack, local rules and emergencies. Pick a chat on the left or start a new one.")}</p>
      </div>
    </div>
  );
}

import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BadgeCheck, MapPin, Users } from "lucide-react";
import { listCommunitySpots, seedSpotsAr, submitCommunitySpot, type CommunitySpot } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useI18n } from "../i18n";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { Input, Textarea } from "../components/ui/fields";
import { EmptyState } from "../components/ui/Section";
import { rise, stagger } from "../lib/motion";

export function CommunityPage() {
  const { m, fill, lang } = useI18n();
  const { user } = useAuth();
  const [spots, setSpots] = useState<CommunitySpot[]>([]);
  const [name, setName] = useState("");
  const [where, setWhere] = useState("");
  const [text, setText] = useState("");

  useEffect(() => {
    listCommunitySpots().then(setSpots);
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const spot = await submitCommunitySpot({ name, where, text });
    setSpots((current) => [spot, ...current]);
    setName(""); setWhere(""); setText("");
  };

  const localized = (raw: CommunitySpot) => (lang === "ar" && seedSpotsAr[raw.id] ? { ...raw, ...seedSpotsAr[raw.id] } : raw);
  const approved = spots.filter((s) => s.status === "approved");

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={m.community.subtitle} title={m.community.title} />

      {!user && (
        <div className="rounded-3xl bg-secondary p-5 text-secondary-foreground">
          <p className="font-semibold">{m.community.wantToShare}</p>
          <p className="text-sm">
            {m.community.browsingOpen} <Link to="/auth" className="underline">{m.community.signIn}</Link> {m.community.signInRest}
          </p>
        </div>
      )}

      {user && (
        <form className="grid gap-3 rounded-3xl bg-card p-5 shadow-soft sm:grid-cols-2" onSubmit={submit}>
          <h2 className="text-xl font-semibold sm:col-span-2">{m.community.share}</h2>
          <Input required minLength={2} maxLength={120} aria-label={m.community.spotName} placeholder={m.community.spotName} value={name} onChange={(e) => setName(e.target.value)} />
          <Input required aria-label={m.community.spotWhere} placeholder={m.community.spotWhere} value={where} onChange={(e) => setWhere(e.target.value)} />
          <Textarea required aria-label={m.community.spotText} placeholder={m.community.spotText} className="sm:col-span-2" value={text} onChange={(e) => setText(e.target.value)} />
          <Button type="submit" className="sm:col-span-2">{m.community.submit}</Button>
        </form>
      )}

      <section>
        <h2 className="mb-3 text-2xl">{m.community.approvedHeading}</h2>
        {approved.length === 0 ? (
          <EmptyState>
            <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-card text-teal"><Users /></span>
            <span className="block text-base font-semibold text-foreground">{m.community.empty}</span>
            <span className="mt-1 block">{m.community.emptyBody}</span>
          </EmptyState>
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {approved.map((raw) => {
              const spot = localized(raw);
              return (
                <motion.article key={spot.id} variants={rise} whileHover={{ y: -3 }} className="rounded-3xl bg-card p-4 shadow-soft">
                  <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />{spot.where}
                  </div>
                  <h3 className="font-sans text-base font-semibold">{spot.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{spot.text}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    {spot.status === "approved" && (
                      <span className="flex items-center gap-1 text-teal"><BadgeCheck className="h-3.5 w-3.5" />{m.community.verified}</span>
                    )}
                    <span className="ms-auto text-muted-foreground">{fill(m.community.byAuthor, { author: spot.author })}</span>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </section>
    </div>
  );
}

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { actions, uid, useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

const NONE: never[] = [];
export function Reviews({ placeId }: { placeId: string }) {
  const reviews = useApp((s) => s.reviews[placeId]) ?? NONE;
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const submit = () => {
    if (!rating || !text.trim()) return;
    actions.addReview(placeId, { id: uid(), rating, text: text.trim(), date: new Date().toISOString().slice(0, 10) });
    setRating(0); setText("");
  };
  return (
    <section className="rounded-3xl bg-card p-5 shadow-soft" aria-labelledby="reviews-title">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="reviews-title" className="text-2xl font-semibold">{t("Your reviews")}</h2>
        {reviews.length > 0 && <p className="text-sm text-muted-foreground">{avg.toFixed(1)} ★ · {reviews.length}{t("saved on this device")}</p>}
      </div>
      <div className="mb-2 flex gap-1" role="radiogroup" aria-label={t("Review rating")}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-muted">
            <motion.span whileTap={{ scale: 1.4 }}><Star className={cn("h-6 w-6", n <= rating ? "fill-sun text-sun" : "text-muted-foreground")} /></motion.span>
          </button>
        ))}
      </div>
      <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t("What should other travellers know?")} aria-label={t("Review text")} />
      <Button className="mt-3" onClick={submit} disabled={!rating || !text.trim()}>{t("Post review")}</Button>
      <ul className="mt-4 space-y-3">
        <AnimatePresence initial={false}>
          {reviews.map((r) => (
            <motion.li key={r.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} className="flex gap-3 rounded-2xl bg-muted p-3">
              <div className="flex-1"><p className="text-sm font-semibold">{"★".repeat(r.rating)}<span className="ml-2 font-normal text-muted-foreground">{r.date}</span></p><p className="text-sm">{r.text}</p></div>
              <Button variant="ghost" size="icon" aria-label={t("Delete review")} onClick={() => actions.removeReview(placeId, r.id)}><Trash2 /></Button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}

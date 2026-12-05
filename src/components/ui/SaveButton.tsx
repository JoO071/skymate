import { Heart } from "lucide-react";
import { actions, useAppState } from "../../store/appStore";
import { useI18n } from "../../i18n";
import { Button } from "./Button";
import { cn } from "../../lib/cn";

/** Round heart that adds or removes a place or destination from the bucket list. */
export function SaveButton({ placeId, className }: { placeId: string; className?: string }) {
  const { m } = useI18n();
  const saved = useAppState((s) => s.saved.includes(placeId));
  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      aria-pressed={saved}
      aria-label={saved ? m.common.unsave : m.common.saveToBucket}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        actions.toggleSaved(placeId);
      }}
      className={cn("grid h-10 w-10 place-items-center rounded-full bg-card/90 text-foreground shadow-soft backdrop-blur transition-colors hover:text-sun", className)}
    >
      <Heart className={cn("h-5 w-5", saved && "fill-sun text-sun")} />
    </Button>
  );
}

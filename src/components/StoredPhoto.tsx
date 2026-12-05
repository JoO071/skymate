import { useEffect, useState } from "react";
import { loadPhotoUrl } from "@/lib/photos";
import { cn } from "@/lib/utils";

export function StoredPhoto({ photoKey, alt, className }: { photoKey: string; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setUrl(null); setFailed(false);
    void loadPhotoUrl(photoKey).then((u) => {
      objectUrl = u;
      if (active) { setUrl(u); setFailed(!u); } else if (u) URL.revokeObjectURL(u);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [photoKey]);
  return url ? <img src={url} alt={alt} className={cn("h-full w-full object-cover", className)} /> : <div className={cn("grid place-items-center bg-muted text-sm text-muted-foreground", className)}>{failed ? "Photo unavailable" : "Loading photo…"}</div>;
}
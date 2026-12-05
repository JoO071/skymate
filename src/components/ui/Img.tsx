import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { cn } from "../../lib/cn";

interface ImgProps {
  src?: string | undefined;
  alt: string;
  gradient?: string | undefined;
  className?: string;
  /** Load immediately instead of lazily, for the first screen. */
  eager?: boolean;
}

/**
 * Photo with a gradient behind it while it loads, and a "photo unavailable" tile when it fails.
 */
export function Img({ src, alt, gradient, className, eager = false }: ImgProps) {
  const [status, setStatus] = useState<{ src?: string; value: "loading" | "ok" | "error" }>({ src, value: "loading" });
  const value = status.src === src ? status.value : "loading";
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete) setStatus({ src, value: image.naturalWidth > 0 ? "ok" : "error" });
  }, [src]);

  return (
    <div className={cn("relative overflow-hidden bg-hero", className)} style={gradient ? { backgroundImage: gradient } : undefined}>
      {src && value !== "error" && (
        <img
          key={src}
          ref={imageRef}
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          onLoad={() => setStatus({ src, value: "ok" })}
          onError={() => setStatus({ src, value: "error" })}
          className={cn("h-full w-full object-cover transition-opacity duration-300", value === "ok" ? "opacity-100" : "opacity-0")}
        />
      )}
      {src && value === "loading" && <div className="absolute inset-0 animate-pulse bg-on-image/10" aria-hidden />}
      {(!src || value === "error") && (
        <div role="img" aria-label={`${alt} — photo unavailable`} className="absolute inset-0 grid place-items-center bg-secondary text-secondary-foreground">
          <MapPin className="h-10 w-10 opacity-50" aria-hidden />
        </div>
      )}
    </div>
  );
}

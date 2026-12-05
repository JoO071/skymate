import { CATALOG_IMAGES } from "@/lib/catalog-images.generated";

export function CatalogCredit({ item }: { item: { id: string; image: string; sourceUrl?: string; sourceLicense?: string } }) {
  const photo = item.image ? CATALOG_IMAGES[item.id] ?? Object.values(CATALOG_IMAGES).find((entry) => entry.image === item.image) : undefined;
  if (!item.sourceUrl && !photo?.sourceUrl) return null;
  return <div className="flex flex-wrap gap-x-4 gap-y-1 border-t pt-3 text-xs text-muted-foreground">
    {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Wikidata / Wikivoyage · {item.sourceLicense}</a>}
    {photo?.sourceUrl && <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Photo: {photo.author || "Source credit"} · {photo.license}</a>}
  </div>;
}
// Builds smaller CDN variants so cards download ~500px images instead of 1200–1280px originals.
// Wikimedia only serves standard thumbnail steps (e.g. 330, 500, 960, 1280), so widths snap to those.
const WIKI_STEPS = [330, 500, 960, 1280];
const WIKI = /^(https:\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\/[^/]+\/[^/]+\/([^/]+))\/\d+px-[^?]+/;
export function sizedImage(url: string, width: number): string {
  if (url.includes("images.unsplash.com")) return url.replace(/([?&])w=\d+/, `$1w=${width}`);
  const m = url.match(WIKI);
  if (m) { const w = WIKI_STEPS.find((s) => s >= width) ?? 1280; return `${m[1]}/${w}px-${m[2]}`; }
  return url;
}
export function imageSrcSet(url: string): string | undefined {
  if (url.includes("images.unsplash.com")) return [480, 800, 1200].map((w) => `${sizedImage(url, w)} ${w}w`).join(", ");
  if (WIKI.test(url)) return [500, 960, 1280].map((w) => `${sizedImage(url, w)} ${w}w`).join(", ");
  return undefined;
}

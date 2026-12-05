import { LANGUAGES } from "@/lib/translator";
export function LanguageSelect({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <label className="block min-w-0 text-sm font-semibold">{label}<select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 h-11 w-full min-w-0 rounded-lg border bg-card px-3 text-foreground">{LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}</select></label>;
}
import { Languages } from "lucide-react";
import { setLanguage, useLanguage, type Lang } from "./language";

const CHOICES: [Lang, string][] = [["en", "English"], ["hi", "हिन्दी"], ["both", "Both"]];

/** One choice for everything that goes to a lead: the WhatsApp texts, the plan sheet and the images. Remembered in this browser. */
export default function LanguagePicker({ className = "" }: { className?: string }) {
  const lang = useLanguage();
  return (
    <div className={`flex flex-wrap items-center gap-2 text-sm ${className}`} role="group" aria-label="Language to send in">
      <span className="flex items-center gap-1 text-muted"><Languages size={16} aria-hidden />Send in</span>
      {CHOICES.map(([value, label]) => (
        <button key={value} type="button" aria-pressed={lang === value} onClick={() => setLanguage(value)}
          className={`min-h-9 cursor-pointer rounded-lg border px-3 font-medium ${lang === value ? "border-accent bg-accent text-white" : "border-line hover:border-accent"}`}>{label}</button>
      ))}
    </div>
  );
}

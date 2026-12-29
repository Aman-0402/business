import { startTransition, useEffect, useState } from "react";
import { Search } from "lucide-react";

type Props = { value: string; onSearch: (text: string) => void };

/**
 * The search field. It keeps its own text, so typing is instant even with 30,000 leads.
 * The list follows as a low-priority update and skips letters typed in between.
 */
export default function SearchBox({ value, onSearch }: Props) {
  const [text, setText] = useState(value);
  // Only a clear from outside (Clear all, a removed chip) is copied back, never a half-typed word.
  useEffect(() => { if (value === "") setText(""); }, [value]);
  return (
    <label className="control order-last flex w-full items-center gap-2 focus-within:border-accent sm:order-none sm:w-80">
      <Search size={16} className="text-muted" aria-hidden />
      <input className="w-full bg-transparent outline-none" type="search" aria-label="Search"
        placeholder="Search name, phone, notes" value={text}
        onChange={(e) => {
          setText(e.target.value);
          startTransition(() => onSearch(e.target.value));
        }} />
    </label>
  );
}

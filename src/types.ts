export type Lead = {
  id: string; name: string; category: string; type: string; state: string; district: string; area: string; address: string;
  phone: string; mobile: string; website: string; websiteStatus: "none" | "social" | "website";
  rating: number | null; reviews: number | null; sourceUrl: string; collectedAt: string;
};
export type Crm = {
  status?: string; notes?: string; followUp?: string; reviewCount?: string; starred?: boolean; attempts?: number;
  /** Details corrected by hand, laid over the scraped lead. */
  edit?: Partial<Record<"name" | "phone" | "mobile" | "website" | "address", string>>;
  /** When this lead was last changed, as an ISO date. */
  at?: string;
};
/** What an intern's browser remembers about the list it was given. */
export type Intern = {
  id: string; intern: string; title: string; createdAt: string;
  base: Record<string, Crm>; sent: Record<string, Crm>; reportedAt?: string;
  /** The files given to this intern, in order. Missing on lists from before tasks: that list is Task 1. */
  tasks?: { id: string; no: number; name: string; createdAt: string; ids: string[] }[];
};
export type Store = { leads: Record<string, Lead>; crm: Record<string, Crm>; removed: Record<string, boolean> };
/** A lead as shown: its scraped details, its call notes, and the demo site that fits it (derived, never saved). */
export type Row = Lead & Required<Crm> & { demo: string };

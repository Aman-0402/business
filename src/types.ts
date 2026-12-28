export type Lead = {
  id: string; name: string; category: string; type: string; state: string; district: string; area: string; address: string;
  phone: string; mobile: string; website: string; websiteStatus: "none" | "social" | "website";
  rating: number | null; reviews: number | null; sourceUrl: string; collectedAt: string;
};
export type Crm = {
  status?: string; notes?: string; followUp?: string; reviewCount?: string; starred?: boolean; attempts?: number;
};
export type Store = { leads: Record<string, Lead>; crm: Record<string, Crm>; removed: Record<string, boolean> };
export type Row = Lead & Required<Crm>;

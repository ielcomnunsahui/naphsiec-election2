import { supabase } from "@/integrations/supabase/client";

// The generated Supabase types are table-literal based; the portal reads many
// content tables through one generic surface, so we use a loosened client.
type Row = Record<string, unknown>;

const db = supabase as unknown as {
  from: (table: string) => {
    select: (
      cols: string,
      opts?: { count: "exact"; head: true },
    ) => {
      order: (
        col: string,
        opts?: { ascending?: boolean },
      ) => {
        limit: (n: number) => Promise<{ data: Row[] | null; count: number | null }>;
      } & Promise<{ data: Row[] | null; count: number | null }>;
      eq: (col: string, val: unknown) => {
        limit: (n: number) => Promise<{ data: Row[] | null }>;
      } & Promise<{ data: Row[] | null }>;
      limit: (n: number) => Promise<{ data: Row[] | null }>;
    } & Promise<{ data: Row[] | null; count: number | null }>;
  };
};

export type ExecutiveRow = {
  id: string;
  full_name: string;
  role_title: string;
  category: string;
  session_label: string | null;
  level: string | null;
  photo_url: string | null;
  bio: string | null;
  display_order: number;
};
export type LeadershipCategory = "executive" | "legislative" | "electoral";

export const LEADERSHIP_CATEGORY_OPTIONS: { value: LeadershipCategory; label: string }[] = [
  { value: "executive", label: "Executive Council" },
  { value: "legislative", label: "Legislative Council" },
  { value: "electoral", label: "Electoral Committee (NAPHSIEC)" },
];

export function normalizeLeadershipCategory(value: unknown): LeadershipCategory | null {
  if (typeof value !== "string") return null;
  const category = value
    .trim()
    .toLowerCase()
    .replace(/\s*\([^)]*\)$/, "")
    .replace(/[ _-]+/g, " ");
  if (["executive", "executive council", "exco", "executives"].includes(category)) {
    return "executive";
  }
  if (["legislative", "legislative council", "legislator", "legislators", "senate"].includes(category)) {
    return "legislative";
  }
  if (["electoral", "electoral committee", "independent electoral committee", "naphsiec"].includes(category)) {
    return "electoral";
  }
  return null;
}

export type EventRow = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  start_at: string | null;
  venue: string | null;
  cover_url: string | null;
  image_urls: string[] | null;
};

export type LibraryRow = {
  id: string;
  title: string;
  course_code: string | null;
  level: string | null;
  category: string | null;
  description: string | null;
  file_url: string | null;
  external_url: string | null;
};

export type ResearchRow = {
  id: string;
  title: string;
  author: string | null;
  supervisor: string | null;
  session_label: string | null;
  abstract: string | null;
  category: string | null;
  file_url: string | null;
};

export type AlumniRow = {
  id: string;
  full_name: string;
  graduation_year: string | null;
  position: string | null;
  organization: string | null;
  photo_url: string | null;
  note: string | null;
};

export type AchievementRow = {
  id: string;
  title: string;
  description: string | null;
  year: string | null;
  category: string | null;
  image_url: string | null;
};

export type NewsletterRow = {
  id: string;
  title: string;
  edition: string | null;
  published_date: string | null;
  summary: string | null;
  file_url: string | null;
};

export async function fetchList<T>(
  table: string,
  orderBy: string,
  ascending = false,
  limit = 100,
): Promise<T[]> {
  const { data } = await db.from(table).select("*").order(orderBy, { ascending }).limit(limit);
  return (data ?? []) as T[];
}

export async function fetchCount(table: string): Promise<number> {
  const { count } = await db.from(table).select("id", { count: "exact", head: true });
  return count ?? 0;
}

export async function fetchCurrentSession(): Promise<string | null> {
  const { data } = await db.from("academic_sessions").select("*").eq("is_current", true).limit(1);
  const row = (data ?? [])[0] as { label?: string } | undefined;
  return row?.label ?? null;
}

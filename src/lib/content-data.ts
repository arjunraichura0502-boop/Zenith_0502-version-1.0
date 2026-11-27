import { supabase } from "@/lib/supabase";

export interface Quote {
  id: string;
  text: string;
  author: string;
  source: string | null;
  source_url: string | null;
  category: string;
  original_language: string | null;
  translation_status: string | null;
  is_featured: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  event_date: string | null;
  source: string | null;
  source_url: string | null;
  image_url: string | null;
  verification_status: string;
  is_featured: boolean;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  cover_url: string | null;
  description: string | null;
  category: string;
  audience: string | null;
  difficulty: string | null;
  publisher: string | null;
  source_url: string | null;
  license_status: string;
  learning_outcomes: string | null;
  is_featured: boolean;
}

export async function fetchQuotes(category?: string): Promise<Quote[]> {
  let query = supabase.from("quotes").select("*").order("display_order", { ascending: true });
  if (category && category !== "All") {
    query = query.eq("category", category);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as Quote[];
}

export async function fetchFeaturedQuote(): Promise<Quote | null> {
  const { data, error } = await supabase
    .from("quotes")
    .select("*")
    .eq("is_featured", true)
    .order("display_order", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as Quote;
}

export async function fetchEvents(category?: string): Promise<EventItem[]> {
  let query = supabase
    .from("events")
    .select("*")
    .order("display_order", { ascending: true });
  if (category && category !== "All") {
    query = query.eq("category", category);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as EventItem[];
}

export async function fetchBooks(category?: string): Promise<Book[]> {
  let query = supabase.from("books").select("*").order("display_order", { ascending: true });
  if (category && category !== "All") {
    query = query.eq("category", category);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as Book[];
}

export const QUOTE_CATEGORIES = [
  "All",
  "Personal development",
  "Philosophy",
  "Discipline",
  "Resilience",
  "Courage",
  "Focus",
  "Leadership",
  "Education",
  "Habits",
  "Mindset",
  "Learning",
];

export const EVENT_CATEGORIES = [
  "All",
  "AI",
  "Technology",
  "Space",
  "Research",
  "Politics",
  "Science",
];

export const BOOK_CATEGORIES = [
  "All",
  "Personal development",
  "Technology",
  "Philosophy",
  "Psychology",
  "Business",
  "Finance",
  "Entrepreneurship",
  "Productivity",
];

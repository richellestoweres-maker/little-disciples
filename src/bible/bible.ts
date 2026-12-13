// The whole Bible (World English Bible and King James Version, both public domain).
// Book files live on the website at /bible/<TRANSLATION>/<book>.json and are fetched when needed.
import { Platform } from "react-native";
import type { Translation } from "../types";
import BOOKS_JSON from "./books.json";

export type BibleBook = { id: string; name: string; testament: "OT" | "NT"; chapters: number };
export const BOOKS = BOOKS_JSON as BibleBook[];

const BASE = Platform.OS === "web" ? "/bible" : "https://littledisciples-app.com/bible";
const cache = new Map<string, Promise<string[][]>>();

function loadBook(translation: Translation, id: string): Promise<string[][]> {
  const key = `${translation}/${id}`;
  let p = cache.get(key);
  if (!p) {
    p = fetch(`${BASE}/${key}.json`).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${id}`);
      return r.json();
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

const ALIASES: Record<string, string> = {
  psalm: "psalms",
  songofsongs: "songofsolomon",
  song: "songofsolomon",
  canticles: "songofsolomon",
  revelations: "revelation",
  revelationofjohn: "revelation",
  acts: "acts",
  actsoftheapostles: "acts",
  qoheleth: "ecclesiastes",
};

// Accepts "1 John", "First John", "I John", "John", "Psalm", "Song of Songs" and so on.
export function findBook(name: string): BibleBook | undefined {
  let s = name.toLowerCase().trim();
  s = s.replace(/^(first|1st|i)\s+/, "1").replace(/^(second|2nd|ii)\s+/, "2").replace(/^(third|3rd|iii)\s+/, "3");
  s = s.replace(/[^a-z0-9]/g, "");
  s = ALIASES[s] ?? s;
  return BOOKS.find((b) => b.id === s) ?? BOOKS.find((b) => b.id.startsWith(s) && s.length >= 3);
}

export async function getChapter(translation: Translation, bookId: string, chapter: number): Promise<string[]> {
  const book = await loadBook(translation, bookId);
  return book[chapter - 1] ?? [];
}

const MAX_VERSES = 40;

// Used by the teacher's read_bible tool. Returns exact verse text, numbered.
export async function readPassage(
  translation: Translation,
  p: { book?: string; chapter?: number | string; start_verse?: number | string; end_verse?: number | string },
): Promise<string> {
  const book = p.book ? findBook(String(p.book)) : undefined;
  if (!book) return `I could not find a book called "${p.book}". Check the name and try again.`;
  const ch = Number(p.chapter ?? 1);
  if (!(ch >= 1 && ch <= book.chapters)) return `${book.name} has ${book.chapters} chapters.`;
  let verses: string[];
  try {
    verses = await getChapter(translation, book.id, ch);
  } catch {
    return "The Bible text could not be loaded right now. Tell the story from what you know, carefully, without quoting exact words.";
  }
  const start = Math.max(1, Number(p.start_verse ?? 1) || 1);
  const end = Math.min(verses.length, Number(p.end_verse ?? start + MAX_VERSES - 1) || verses.length, start + MAX_VERSES - 1);
  const lines: string[] = [];
  for (let v = start; v <= end; v++) if (verses[v - 1]) lines.push(`${v}. ${verses[v - 1]}`);
  if (!lines.length) return `${book.name} ${ch} has ${verses.length} verses.`;
  const more = end < verses.length ? ` (The chapter continues to verse ${verses.length}. Ask for more if needed.)` : "";
  return `${book.name} ${ch}:${start}${end > start ? `-${end}` : ""} (${translation}):\n${lines.join("\n")}${more}`;
}

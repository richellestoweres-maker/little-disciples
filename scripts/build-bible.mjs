// Builds the Bible files the app reads from: public/bible/<TRANSLATION>/<book>.json
// Each book file is an array of chapters, each chapter an array of verse strings.
// Both translations are public domain.
//
// Usage: node scripts/build-bible.mjs <path to world-english-bible/json> <path to KJV.json>
//   World English Bible: https://github.com/TehShrike/world-english-bible
//   King James Version:  https://github.com/scrollmapper/bible_databases (formats/json/KJV.json)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [webDir, kjvFile] = process.argv.slice(2);
if (!webDir || !kjvFile) {
  console.error("Usage: node scripts/build-bible.mjs <web json dir> <KJV.json>");
  process.exit(1);
}

// id, display name, testament, World English Bible file name
const BOOKS = [
  ["genesis", "Genesis", "OT"], ["exodus", "Exodus", "OT"], ["leviticus", "Leviticus", "OT"], ["numbers", "Numbers", "OT"],
  ["deuteronomy", "Deuteronomy", "OT"], ["joshua", "Joshua", "OT"], ["judges", "Judges", "OT"], ["ruth", "Ruth", "OT"],
  ["1samuel", "1 Samuel", "OT"], ["2samuel", "2 Samuel", "OT"], ["1kings", "1 Kings", "OT"], ["2kings", "2 Kings", "OT"],
  ["1chronicles", "1 Chronicles", "OT"], ["2chronicles", "2 Chronicles", "OT"], ["ezra", "Ezra", "OT"], ["nehemiah", "Nehemiah", "OT"],
  ["esther", "Esther", "OT"], ["job", "Job", "OT"], ["psalms", "Psalms", "OT"], ["proverbs", "Proverbs", "OT"],
  ["ecclesiastes", "Ecclesiastes", "OT"], ["songofsolomon", "Song of Solomon", "OT"], ["isaiah", "Isaiah", "OT"], ["jeremiah", "Jeremiah", "OT"],
  ["lamentations", "Lamentations", "OT"], ["ezekiel", "Ezekiel", "OT"], ["daniel", "Daniel", "OT"], ["hosea", "Hosea", "OT"],
  ["joel", "Joel", "OT"], ["amos", "Amos", "OT"], ["obadiah", "Obadiah", "OT"], ["jonah", "Jonah", "OT"],
  ["micah", "Micah", "OT"], ["nahum", "Nahum", "OT"], ["habakkuk", "Habakkuk", "OT"], ["zephaniah", "Zephaniah", "OT"],
  ["haggai", "Haggai", "OT"], ["zechariah", "Zechariah", "OT"], ["malachi", "Malachi", "OT"],
  ["matthew", "Matthew", "NT"], ["mark", "Mark", "NT"], ["luke", "Luke", "NT"], ["john", "John", "NT"], ["acts", "Acts", "NT"],
  ["romans", "Romans", "NT"], ["1corinthians", "1 Corinthians", "NT"], ["2corinthians", "2 Corinthians", "NT"], ["galatians", "Galatians", "NT"],
  ["ephesians", "Ephesians", "NT"], ["philippians", "Philippians", "NT"], ["colossians", "Colossians", "NT"], ["1thessalonians", "1 Thessalonians", "NT"],
  ["2thessalonians", "2 Thessalonians", "NT"], ["1timothy", "1 Timothy", "NT"], ["2timothy", "2 Timothy", "NT"], ["titus", "Titus", "NT"],
  ["philemon", "Philemon", "NT"], ["hebrews", "Hebrews", "NT"], ["james", "James", "NT"], ["1peter", "1 Peter", "NT"],
  ["2peter", "2 Peter", "NT"], ["1john", "1 John", "NT"], ["2john", "2 John", "NT"], ["3john", "3 John", "NT"],
  ["jude", "Jude", "NT"], ["revelation", "Revelation", "NT"],
];

const clean = (s) => s.replace(/\s+/g, " ").replace(/\s+([,.;:!?’”])/g, "$1").trim();
const out = path.resolve("public/bible");

// World English Bible
const webBooks = {};
for (const [id] of BOOKS) {
  const items = JSON.parse(readFileSync(path.join(webDir, `${id}.json`), "utf8"));
  const chapters = [];
  for (const it of items) {
    if (!it.type.endsWith("text") || !it.chapterNumber || !it.verseNumber) continue;
    const c = (chapters[it.chapterNumber - 1] ??= []);
    c[it.verseNumber - 1] = ((c[it.verseNumber - 1] ?? "") + " " + it.value);
  }
  webBooks[id] = chapters.map((c) => Array.from(c ?? [], (v) => clean(v ?? "")));
}

// King James Version
const kjv = JSON.parse(readFileSync(kjvFile, "utf8"));
const kjvBooks = {};
kjv.books.forEach((b, i) => {
  const id = BOOKS[i][0];
  kjvBooks[id] = b.chapters.map((c) => {
    const arr = [];
    for (const v of c.verses) arr[v.verse - 1] = clean(v.text);
    return Array.from(arr, (v) => v ?? "");
  });
});

for (const [t, books] of [["WEB", webBooks], ["KJV", kjvBooks]]) {
  mkdirSync(path.join(out, t), { recursive: true });
  for (const [id, chapters] of Object.entries(books)) writeFileSync(path.join(out, t, `${id}.json`), JSON.stringify(chapters));
}

const index = BOOKS.map(([id, name, testament]) => ({ id, name, testament, chapters: webBooks[id].length }));
writeFileSync(path.join(out, "index.json"), JSON.stringify(index));
mkdirSync("src/bible", { recursive: true });
writeFileSync("src/bible/books.json", JSON.stringify(index, null, 1));

const mismatch = BOOKS.filter(([id]) => webBooks[id].length !== kjvBooks[id].length).map(([id]) => id);
console.log(`Built ${BOOKS.length} books. Chapter count mismatches: ${mismatch.join(", ") || "none"}`);

// Builds a fresh tap quiz every round by mixing question types and data:
// Bible people facts, finish the verse, which came first, true or false, and book order.
import { BOOKS } from "../bible/bible";
import type { CharacterKind } from "../components/Illustrations";
import { LESSONS } from "../curriculum/lessons";
import type { Translation } from "../types";

export type Choice = { label: string; kind?: CharacterKind };
export type QuizQuestion = { ask: string; choices: Choice[]; answer: number; scene: "sea" | "ark" | "night" | "path" | "meadow"; fact?: string };

const NAMES: Record<CharacterKind, string> = {
  noah: "Noah", jonah: "Jonah", daniel: "Daniel", moses: "Moses", david: "David", joseph: "Joseph",
  mary: "Mary", esther: "Esther", peter: "Peter", abraham: "Abraham", miriam: "Miriam", paul: "Paul",
};

// "Who ...?" facts. Each fact is true for exactly one person.
const FACTS: { who: CharacterKind; did: string; scene: QuizQuestion["scene"]; minAge?: number }[] = [
  { who: "jonah", did: "was swallowed by a big fish", scene: "sea" },
  { who: "jonah", did: "was sent to the city of Nineveh", scene: "sea", minAge: 6 },
  { who: "jonah", did: "sat under a plant that God made grow", scene: "path", minAge: 9 },
  { who: "noah", did: "built a big boat called an ark", scene: "ark" },
  { who: "noah", did: "sent out a dove that came back with an olive leaf", scene: "ark", minAge: 6 },
  { who: "noah", did: "saw God put a rainbow in the sky", scene: "ark" },
  { who: "daniel", did: "was kept safe in a den of lions", scene: "night" },
  { who: "daniel", did: "prayed to God three times a day by his window", scene: "night", minAge: 6 },
  { who: "daniel", did: "explained the writing on the wall for a king", scene: "night", minAge: 9 },
  { who: "moses", did: "saw a bush that was on fire but did not burn up", scene: "path" },
  { who: "moses", did: "led God's people through the Red Sea", scene: "sea" },
  { who: "moses", did: "got the Ten Commandments from God on a mountain", scene: "path", minAge: 6 },
  { who: "moses", did: "was put in a basket in the river as a baby", scene: "meadow" },
  { who: "david", did: "beat the giant Goliath with a sling and a stone", scene: "path" },
  { who: "david", did: "took care of sheep as a shepherd boy", scene: "meadow" },
  { who: "david", did: "wrote many of the Psalms", scene: "meadow", minAge: 6 },
  { who: "david", did: "played the harp for King Saul", scene: "meadow", minAge: 9 },
  { who: "joseph", did: "got a colorful coat from his father", scene: "meadow" },
  { who: "joseph", did: "forgave his brothers in Egypt", scene: "meadow" },
  { who: "joseph", did: "explained Pharaoh's dreams about cows", scene: "night", minAge: 6 },
  { who: "mary", did: "was the mother of Jesus", scene: "night" },
  { who: "mary", did: "was visited by the angel Gabriel", scene: "night", minAge: 6 },
  { who: "esther", did: "was a brave queen who helped save her people", scene: "path", minAge: 6 },
  { who: "esther", did: "went to see the king without being called", scene: "path", minAge: 9 },
  { who: "peter", did: "walked on water toward Jesus", scene: "sea" },
  { who: "peter", did: "was a fisherman who left his nets to follow Jesus", scene: "sea" },
  { who: "peter", did: "preached to a big crowd on the day of Pentecost", scene: "path", minAge: 9 },
  { who: "abraham", did: "counted the stars when God made him a promise", scene: "night" },
  { who: "abraham", did: "left his home to go where God would lead him", scene: "path", minAge: 6 },
  { who: "abraham", did: "became the father of Isaac when he was very old", scene: "meadow", minAge: 6 },
  { who: "miriam", did: "watched over baby Moses in the basket", scene: "meadow" },
  { who: "miriam", did: "played a tambourine and sang after the Red Sea", scene: "sea", minAge: 6 },
  { who: "paul", did: "wrote many letters to churches in the New Testament", scene: "path", minAge: 6 },
  { who: "paul", did: "saw a bright light on the road to Damascus", scene: "path", minAge: 9 },
  { who: "paul", did: "was shipwrecked on an island called Malta", scene: "sea", minAge: 9 },
];

const STOP = new Set(["the", "and", "you", "your", "for", "with", "that", "this", "all", "are", "was", "his", "him", "her", "not", "but", "let", "from", "will", "shall", "unto", "thee", "thou", "thy", "hath", "one", "our", "out", "who", "has"]);

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
function withAnswer(correct: Choice, wrong: Choice[]): { choices: Choice[]; answer: number } {
  const choices = shuffle([correct, ...wrong]);
  return { choices, answer: choices.findIndex((c) => c.label === correct.label) };
}

function whoQuestion(age: number): QuizQuestion {
  const f = rand(FACTS.filter((x) => (x.minAge ?? 0) <= age));
  const others = shuffle((Object.keys(NAMES) as CharacterKind[]).filter((k) => k !== f.who && !FACTS.some((x) => x.who === k && x.did === f.did))).slice(0, 2);
  const { choices, answer } = withAnswer({ label: NAMES[f.who], kind: f.who }, others.map((k) => ({ label: NAMES[k], kind: k })));
  return { ask: `Who ${f.did}?`, choices, answer, scene: f.scene };
}

function trueFalse(age: number): QuizQuestion {
  const f = rand(FACTS.filter((x) => (x.minAge ?? 0) <= age));
  const honest = Math.random() < 0.5;
  const person = honest ? f.who : rand((Object.keys(NAMES) as CharacterKind[]).filter((k) => k !== f.who && !FACTS.some((x) => x.who === k && x.did === f.did)));
  const choices = [{ label: "True" }, { label: "False" }];
  return {
    ask: `True or false: ${NAMES[person]} ${f.did}.`,
    choices,
    answer: honest ? 0 : 1,
    scene: f.scene,
    fact: honest ? undefined : `It was ${NAMES[f.who]}!`,
  };
}

function finishVerse(translation: Translation): QuizQuestion {
  const l = rand(LESSONS);
  const text = l.memoryVerse.text[translation];
  const words = text.split(/\s+/);
  const candidates = words.map((w, i) => ({ w: w.replace(/[^A-Za-z']/g, ""), i })).filter((x) => x.w.length >= 4 && !STOP.has(x.w.toLowerCase()));
  const pick = rand(candidates.length ? candidates : [{ w: words[words.length - 1].replace(/[^A-Za-z']/g, ""), i: words.length - 1 }]);
  const blanked = words.map((w, i) => (i === pick.i ? w.replace(pick.w, "_____") : w)).join(" ");
  const pool = LESSONS.flatMap((x) => x.memoryVerse.text[translation].split(/\s+/))
    .map((w) => w.replace(/[^A-Za-z']/g, ""))
    .filter((w) => w.length >= 4 && !STOP.has(w.toLowerCase()) && w[0] === w[0].toLowerCase() && !text.toLowerCase().includes(w.toLowerCase()));
  const wrong = shuffle([...new Set(pool)]).slice(0, 2).map((w) => ({ label: w }));
  const { choices, answer } = withAnswer({ label: pick.w }, wrong);
  return { ask: `Finish the verse (${l.memoryVerse.reference}):\n"${blanked}"`, choices, answer, scene: "meadow" };
}

function whichFirst(): QuizQuestion {
  const [a, b] = shuffle(LESSONS).slice(0, 2);
  const first = a.order < b.order ? a : b;
  const choices = shuffle([{ label: a.title }, { label: b.title }]);
  return { ask: "Which happened first in the Bible?", choices, answer: choices.findIndex((c) => c.label === first.title), scene: "path" };
}

function bookOrder(): QuizQuestion {
  const i = Math.floor(Math.random() * (BOOKS.length - 1));
  const correct = BOOKS[i + 1];
  const wrong = shuffle(BOOKS.filter((_, k) => k !== i + 1 && k !== i)).slice(0, 2);
  const { choices, answer } = withAnswer({ label: correct.name }, wrong.map((b) => ({ label: b.name })));
  return { ask: `Which book comes right after ${BOOKS[i].name}?`, choices, answer, scene: "path" };
}

export function buildRound(age: number, translation: Translation, count = 6): QuizQuestion[] {
  const makers: (() => QuizQuestion)[] =
    age <= 5
      ? [() => whoQuestion(age), () => whoQuestion(age), () => trueFalse(age)]
      : age <= 8
        ? [() => whoQuestion(age), () => trueFalse(age), () => finishVerse(translation), () => whichFirst()]
        : [() => whoQuestion(age), () => trueFalse(age), () => finishVerse(translation), () => whichFirst(), () => bookOrder()];
  const out: QuizQuestion[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const q = rand(makers)();
    if (seen.has(q.ask)) continue;
    seen.add(q.ask);
    out.push(q);
  }
  return out;
}

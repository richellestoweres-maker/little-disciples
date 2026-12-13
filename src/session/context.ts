// Builds the dynamic variables sent to the voice agent at the start of every session.
// This is how the teacher "remembers": the child's progress is loaded from the database
// and passed in fresh each time.
import { lessonById, nextLesson, questionsFor, type Lesson } from "../curriculum/lessons";
import { prayerById } from "../curriculum/prayers";
import { BOOKS } from "../bible/bible";
import { teacherFor } from "./teachers";
import { AGE_GROUPS, ageGroupFor, displayName, TRADITIONS, TRANSLATIONS, type AgeGroup, type ChildProfile, type LessonProgress, type SessionMode, type VerseProgress } from "../types";


const AGE_GUIDANCE: Record<AgeGroup, string> = {
  little_disciples:
    "This child is 3 to 5. Use very short sentences and simple, concrete words. Speak slowly and warmly. Use sounds and imagination, like 'Can you roar like a lion?' Ask yes or no and one word questions. Young children speak slowly and pause a lot, so wait patiently. Expect playful, unclear or off topic answers and accept them kindly. Keep each story part to two or three sentences. Explain everything with things they know, like toys, pets, mommy and daddy, and snacks.",
  faith_explorers:
    "This child is 6 to 8. Use clear, simple sentences and vivid storytelling. Ask short what, who and why questions, plus one question about their own life. Explain any hard word right away.",
  kingdom_builders:
    "This child is 9 to 12. Use richer vocabulary and more detail. Ask why and how questions, invite them to think about what characters felt and chose, and connect the story to the bigger story of God's plan and to Jesus when it fits naturally. Treat their questions with respect.",
  rooted:
    "This is a teenager, 13 to 17. Talk with them, not down to them: warm, real, respectful, never childish, and no baby praise. Go deeper: historical and cultural background, what the original words mean, how the passage fits the whole Bible story and points to Jesus, and honest discussion of hard questions and doubts. Connect to teen life such as friendships, identity, pressure, school, phones and social media, family, and the future. Ask open questions like 'What do you think?' and 'Where do you see this in your own life?' Let them disagree and wonder out loud. Keep turns a bit longer, but still let them talk more than you. Skip wiggle breaks and silly sounds.",
};

const MODE_INSTRUCTIONS: Record<SessionMode, string> = {
  adventure:
    "BIBLE ADVENTURE. Teach today's lesson from the lesson material. If the progress shows the child stopped partway, welcome them back, briefly recap, and continue from that step. Order: short welcome, story in parts, comprehension questions one at a time, life application, takeaway, memory verse practice if time allows, repeat after me prayer. If the lesson ends and time remains, review an earlier story or practice the memory verse. Do not start the next lesson in the same session unless more than five minutes remain.",
  pray:
    "TEACH ME TO PRAY. Help the child learn to talk with God. Start by asking how they are feeling or what they want to pray about. Use the prayer listed in the lesson material in repeat after me mode first, if one is listed. Then invite them, gently, to pray a little in their own words with a starter phrase. Explain simply that prayer is talking with God, who loves us and always listens. If time remains, teach another short prayer from these themes: thanks, family, feeling afraid, feeling sad, saying sorry, people who are sick.",
  ask:
    "ASK ABOUT GOD AND THE BIBLE. Let the child ask any question about God, Jesus, the Holy Spirit, heaven, prayer, how to live, or anything in the Bible from Genesis to Revelation: people, places, animals, miracles, words, books of the Bible, and how the Bible came to be. Answer simply and warmly from Scripture. If the answer is a Bible story, tell a short version of it. Ask a follow up question to check understanding. If they run out of questions, offer ideas such as 'Want to hear about the biggest fish in the Bible?' or ask a wondering question such as 'What do you think God is like?' Follow the rules for questions where the Bible is not clear or Christians differ.",
  grow:
    "GROWING WITH GOD. Teach one character trait through everyday scenarios with siblings, friends, school, parents and pets. Use the trait listed in the lesson material. Pattern: introduce the trait with a short Bible example, then give a pretend situation and ask 'What could you do?', then talk about their answer kindly. Do two or three scenarios. End with a short prayer asking God for help with this trait.",
  games:
    "BIBLE GAME SHOW. You are the fun, warm host of a Bible game. The lesson material lists today's game types and a Bible focus, chosen fresh for this session. Make up NEW questions every time; never use the same set twice. Mix the listed game types. Draw questions from the stories this child has finished (see progress) and from the whole Bible, matched to their age. Before asking about a specific detail you are not completely sure of, check it with read_bible. Ask ONE question at a time and wait for the answer. Cheer right answers briefly and specifically; for a wrong answer, give a gentle hint and one more try, then share the answer with a short fun fact. Make it easier if they miss two in a row, harder if they get three in a row. Keep a friendly score out loud now and then (\"That's four right!\"). For ages 3 to 5, use either/or questions, sounds, and very famous stories. Every few questions, add a fun bonus like a sound or a quick 'say it with me'. End with their score, a word of encouragement, and a short thank you prayer if they want.",
  explore:
    "BIBLE EXPLORER. The family picked a part of the Bible to explore, shown in the lesson material. First call read_bible to get the exact text. Then tell it the way you tell stories to this age: in small parts, in your own words, explaining what it means, with questions one at a time and the child saying ideas back in their own words. Quote a verse exactly only from what read_bible returned. If the passage is long, cover the main part well rather than everything. End with what it means for the child's life and a short prayer. If the child wants another passage, read that one with read_bible too. Follow the rules for hard passages.",
  bedtime:
    "BEDTIME WITH JESUS. Speak softly, slowly and calmly. Keep everything peaceful. Order: ask about the child's day (one or two questions), a short gentle telling of today's lesson story, two or three easy questions, the life lesson in one or two sentences, a repeat after me bedtime prayer, and a peaceful goodnight. Avoid exciting games or loud praise. If the story has a scary part, keep it extra gentle. When time is almost up, wind down with the prayer and goodnight.",
};

const TRAITS = [
  "kindness", "honesty", "obedience", "respect", "patience", "gratitude", "forgiveness", "humility",
  "courage", "compassion", "generosity", "self control", "loving others", "trusting God", "taking responsibility",
];

function lessonText(lesson: Lesson, group: AgeGroup, translation: ChildProfile["translation"]) {
  const qs = questionsFor(lesson, group)
    .map((q, i) => `${i + 1}. ${q.ask} (acceptable: ${q.acceptable.join("; ")})`)
    .join("\n");
  return [
    `Lesson id: ${lesson.id}`,
    `Title: ${lesson.title}`,
    `Bible passage: ${lesson.references}`,
    lesson.ageNote ? `AGE NOTE (follow exactly): ${lesson.ageNote}` : "",
    `Key characters: ${lesson.keyCharacters.join(", ")}`,
    `Learning goals: ${lesson.objectives.join("; ")}`,
    `Story beats, in order:\n${lesson.storyBeats.map((b, i) => `${i + 1}. ${b}`).join("\n")}`,
    `Comprehension questions:\n${qs}`,
    `Life application: ${lesson.application}`,
    `Takeaway: ${lesson.takeaway}`,
    `Memory verse, ${lesson.memoryVerse.reference}: "${lesson.memoryVerse.text[translation]}"`,
    `Closing prayer phrases, one at a time: ${lesson.prayer.map((p) => `"${p}"`).join(" | ")}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export type BuildArgs = {
  child: ChildProfile;
  mode: SessionMode;
  minutes: number;
  progress: LessonProgress[];
  verses: VerseProgress[];
  prayerTopicId?: string;
  familyPrayerRequests: string[];
  passage?: { bookId: string; chapter: number };
};

export function buildSessionContext({ child, mode, minutes, progress, verses, prayerTopicId, familyPrayerRequests, passage }: BuildArgs) {
  const group = ageGroupFor(child.age);
  const lesson = lessonById(child.currentLessonId) ?? lessonById("gen-01-creation")!;
  const doneIds = progress.filter((p) => p.completed).map((p) => p.lessonId);
  const current = progress.find((p) => p.lessonId === lesson.id);

  let lessonContext = "";
  if (mode === "adventure" || mode === "bedtime") {
    lessonContext = lessonText(lesson, group, child.translation);
    const after = nextLesson(lesson.id);
    if (after) lessonContext += `\nNext lesson after this one (only if lots of time remains): ${after.title}, ${after.references}.`;
  } else if (mode === "pray") {
    const topic = prayerTopicId ? prayerById(prayerTopicId) : undefined;
    lessonContext = topic
      ? `Prayer to teach: ${topic.title}. Phrases, one at a time: ${topic.phrases.map((p) => `"${p}"`).join(" | ")}\nOwn words invitation: ${topic.ownWordsPrompt}`
      : "No specific prayer chosen. Ask what the child would like to pray about.";
    if (familyPrayerRequests.length) lessonContext += `\nFamily prayer requests the parent added (you may suggest praying for these): ${familyPrayerRequests.join("; ")}`;
  } else if (mode === "games") {
    const pool = group === "little_disciples"
      ? ["Guess the Bible character from clues", "Either/or questions about a story", "Animal sounds from Bible stories", "Who did it?", "What happened next?"]
      : group === "faith_explorers"
        ? ["Guess the Bible character", "What happened next?", "True or false", "Finish the verse", "Who said it?", "Which came first?"]
        : ["Who said it?", "Finish the verse", "Put the story in order", "True or false", "Bible places", "Which book is it in?", "Guess the character from three clues"];
    const focuses = ["the stories this child has finished", "the Old Testament", "the life of Jesus", "animals in the Bible", "brave people in the Bible", "miracles", "kings and queens", "prayers in the Bible", "the early church", "Bible kids and young people", "memory verses"];
    const pick = <T,>(arr: T[], n: number) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
    lessonContext = `Today's game types: ${pick(pool, 3).join("; ")}.\nBible focus for today: ${pick(focuses, 1)[0]}.\nSession code for variety: ${Math.random().toString(36).slice(2, 8)}. Use it as a reason to pick different stories than you might usually pick.`;
  } else if (mode === "explore") {
    const book = BOOKS.find((b) => b.id === passage?.bookId);
    lessonContext = book
      ? `Passage to explore: ${book.name} chapter ${passage!.chapter}. Use read_bible with book "${book.name}" and chapter ${passage!.chapter}.`
      : "No passage chosen. Ask what part of the Bible the child wants to explore, then use read_bible.";
  } else if (mode === "grow") {
    const trait = TRAITS[(doneIds.length + new Date().getDate()) % TRAITS.length];
    lessonContext = `Character trait for today: ${trait}. Connect it to a story the child already knows if possible.`;
  } else {
    lessonContext = "Open questions. No set lesson.";
  }

  const doneTitles = doneIds.map((id) => lessonById(id)?.title).filter(Boolean);
  const progressLines = [
    doneTitles.length ? `Finished stories: ${doneTitles.join(", ")}.` : "This child has not finished any stories yet. This may be their first session.",
    current && !current.completed ? `Stopped partway through "${lesson.title}" at step: ${current.step}, after ${current.questionIndex} questions. ${current.note}` : "",
    verses.length ? `Memory verses: ${verses.map((v) => `${v.reference} (${v.status})`).join(", ")}.` : "",
  ];

  return {
    lessonId: mode === "adventure" || mode === "bedtime" ? lesson.id : null,
    lessonTitle: lesson.title,
    dynamicVariables: {
      teacher_name: teacherFor(child.voiceId).name,
      child_name: child.name.trim() || "friend",
      child_age: child.age,
      age_group_label: AGE_GROUPS[group].label,
      age_guidance: AGE_GUIDANCE[group],
      session_mode: mode,
      mode_instructions: MODE_INSTRUCTIONS[mode],
      session_minutes: minutes,
      lesson_context: lessonContext,
      progress_context: progressLines.filter(Boolean).join("\n"),
      tradition: TRADITIONS.find((t) => t.id === child.tradition)?.label ?? "Christian",
      tradition_notes: child.traditionNotes ? `Family notes from the parent: ${child.traditionNotes}` : "",
      translation: TRANSLATIONS.find((t) => t.id === child.translation)?.label ?? "World English Bible",
    } as Record<string, string | number>,
  };
}

export function firstMessageFor(mode: SessionMode, rawName: string, lessonTitle: string, resuming: boolean, passageTitle?: string, teacherName = "Teacher Hope") {
  const childName = rawName.trim() || "friend";
  switch (mode) {
    case "games":
      return `Hi ${childName}! Welcome to the Bible game show! I'll ask the questions and you say the answers. Ready to play?`;
    case "explore":
      return passageTitle
        ? `Hi ${childName}! Let's explore ${passageTitle} together. Are you ready?`
        : `Hi ${childName}! What part of the Bible would you like to explore today?`;
    case "adventure":
      return resuming
        ? `Hi ${childName}! Welcome back. Last time we started the story "${lessonTitle}." Are you ready to keep going?`
        : `Hi ${childName}! It's ${teacherName}. Today we have a brand new Bible adventure called "${lessonTitle}." Are you ready?`;
    case "pray":
      return `Hi ${childName}! Let's talk with God together. How are you feeling today?`;
    case "ask":
      return `Hi ${childName}! You can ask me anything about God or the Bible. Who would you like to know about, or what are you wondering?`;
    case "grow":
      return `Hi ${childName}! Today let's learn how to grow more like Jesus. Are you ready?`;
    case "bedtime":
      return `Hi ${childName}. It's almost time for sleep. Before our Bible story, tell me, what was the best part of your day?`;
  }
}

// Teach Me to Pray. Each prayer is a list of short repeat-after-me phrases.
// The teacher says one phrase, waits for the child to repeat it, then says the next.

export type PrayerTopic = {
  id: string;
  title: string;
  emoji: string;
  phrases: string[];
  ownWordsPrompt: string; // used when the child is ready to pray in their own words
};

export const PRAYERS: PrayerTopic[] = [
  {
    id: "morning",
    title: "Morning Prayer",
    emoji: "🌅",
    phrases: ["Dear God,", "Thank You for this new day.", "Thank You for keeping me safe last night.", "Help me be kind today.", "Help me listen and obey.", "In Jesus' name, Amen."],
    ownWordsPrompt: "What is one thing you want God to help you with today?",
  },
  {
    id: "bedtime",
    title: "Bedtime Prayer",
    emoji: "🌙",
    phrases: ["Dear God,", "Thank You for today.", "Thank You for my family.", "Please forgive me for any wrong choices.", "Please keep me safe tonight.", "Help me sleep peacefully.", "In Jesus' name, Amen."],
    ownWordsPrompt: "What was your favorite part of today? Let's thank God for it.",
  },
  {
    id: "mealtime",
    title: "Mealtime Prayer",
    emoji: "🍞",
    phrases: ["Dear God,", "Thank You for this food.", "Thank You for the hands that made it.", "Bless our family.", "In Jesus' name, Amen."],
    ownWordsPrompt: "Who would you like to thank God for at this meal?",
  },
  {
    id: "gratitude",
    title: "Thank You Prayer",
    emoji: "🙌",
    phrases: ["Dear God,", "Thank You for loving me.", "Thank You for my home.", "Thank You for my friends.", "You are so good to me.", "In Jesus' name, Amen."],
    ownWordsPrompt: "Can you think of three things you are thankful for?",
  },
  {
    id: "afraid",
    title: "When I Feel Afraid",
    emoji: "🛡️",
    phrases: ["Dear God,", "I feel afraid.", "Thank You that You are with me.", "Please help me feel brave.", "Help me remember You are near.", "In Jesus' name, Amen."],
    ownWordsPrompt: "You can tell God what is making you feel scared. He is listening.",
  },
  {
    id: "sad",
    title: "When I Feel Sad",
    emoji: "💧",
    phrases: ["Dear God,", "I feel sad today.", "Thank You that You care about my feelings.", "Please comfort my heart.", "In Jesus' name, Amen."],
    ownWordsPrompt: "You can tell God why you feel sad. It is okay to feel sad.",
  },
  {
    id: "family",
    title: "For Family and Friends",
    emoji: "🏡",
    phrases: ["Dear God,", "Thank You for my family.", "Please bless my mom and dad,", "and everyone I love.", "Help us love each other.", "In Jesus' name, Amen."],
    ownWordsPrompt: "Who is someone you want to pray for? What would you like God to do for them?",
  },
  {
    id: "forgiveness",
    title: "Saying Sorry to God",
    emoji: "🤍",
    phrases: ["Dear God,", "I am sorry for what I did wrong.", "Thank You for forgiving me.", "Help me make better choices.", "In Jesus' name, Amen."],
    ownWordsPrompt: "You can tell God what you are sorry for. He loves you and forgives you.",
  },
  {
    id: "sick",
    title: "For Someone Who Is Sick",
    emoji: "🩹",
    phrases: ["Dear God,", "Please help the people who are sick.", "Please help them feel better.", "Help the doctors and nurses.", "In Jesus' name, Amen."],
    ownWordsPrompt: "Is there someone you know who is sick? Let's pray for them by name.",
  },
];

export function prayerById(id: string) {
  return PRAYERS.find((p) => p.id === id);
}

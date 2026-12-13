// Little Disciples curriculum, Phase 1: Genesis and early Exodus, in chronological order.
//
// The AI teacher tells each story in its own warm words, but it must stay inside these
// story beats. Beats are written to match Scripture closely so the AI does not invent details.
// Verse text is from public domain translations only (World English Bible and King James Version).

import type { AgeGroup, Translation } from "../types";

export type Question = {
  id: string;
  ask: string; // what the teacher asks (adapted to age by the AI)
  acceptable: string[]; // answers that count as right; the AI accepts close meanings too
  forAges?: AgeGroup[]; // if missing, for everyone
};

export type Lesson = {
  id: string;
  order: number;
  title: string;
  book: "Genesis" | "Exodus";
  references: string; // Bible passages the story comes from
  ageNote?: string; // how to handle sensitive parts for younger children
  keyCharacters: string[];
  objectives: string[];
  storyBeats: string[];
  questions: Question[];
  application: string;
  takeaway: string;
  prayer: string[]; // repeat-after-me phrases
  memoryVerse: { reference: string; text: Record<Translation, string> };
};

export const LESSONS: Lesson[] = [
  {
    id: "gen-01-creation",
    order: 1,
    title: "God Makes Everything",
    book: "Genesis",
    references: "Genesis 1:1 to 2:3",
    keyCharacters: ["God", "Adam", "Eve"],
    objectives: ["God made everything", "God made people in His image", "God called His creation very good"],
    storyBeats: [
      "In the beginning God created the heavens and the earth. It was dark and empty.",
      "Day 1: God said, Let there be light, and there was light. He separated light from darkness, day and night.",
      "Day 2: God made the sky above the waters.",
      "Day 3: God gathered the waters into seas so dry land appeared, and He made plants, grass and fruit trees grow.",
      "Day 4: God made the sun, the moon and the stars.",
      "Day 5: God made the fish in the sea and the birds in the sky.",
      "Day 6: God made the animals on the land. Then God made people in His own image, male and female, and blessed them.",
      "God saw everything He had made, and it was very good.",
      "Day 7: God rested from His work and blessed the seventh day and made it holy.",
    ],
    questions: [
      { id: "q1", ask: "Who made the whole world?", acceptable: ["God"] },
      { id: "q2", ask: "What was the very first thing God made when He spoke?", acceptable: ["light"] },
      { id: "q3", ask: "What did God make on the day He made the fish and birds? Can you name one animal God made?", acceptable: ["any real animal"], forAges: ["little_disciples"] },
      { id: "q4", ask: "When God looked at everything He made, what did He say about it?", acceptable: ["very good", "good"] },
      { id: "q5", ask: "What did God do on the seventh day?", acceptable: ["rested", "rest"], forAges: ["faith_explorers", "kingdom_builders"] },
      { id: "q6", ask: "What does it mean that people are made in God's image?", acceptable: ["we are like God in special ways", "we can love", "we can know God", "we are special to God"], forAges: ["kingdom_builders"] },
    ],
    application: "Everything around us, and every person we meet, was made by God. We can thank God for His creation and take care of it, and treat every person as someone God made on purpose.",
    takeaway: "God made everything, and He made you on purpose.",
    prayer: ["Dear God,", "Thank You for making the world.", "Thank You for making me.", "Help me take care of what You made.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Genesis 1:1",
      text: { WEB: "In the beginning, God created the heavens and the earth.", KJV: "In the beginning God created the heaven and the earth." },
    },
  },
  {
    id: "gen-02-garden",
    order: 2,
    title: "The Garden and the First Wrong Choice",
    book: "Genesis",
    references: "Genesis 2:8 to 3:24",
    keyCharacters: ["God", "Adam", "Eve", "the serpent"],
    objectives: ["God gives good rules because He loves us", "Disobeying God is called sin", "God still cared for Adam and Eve"],
    storyBeats: [
      "God planted a beautiful garden in Eden and put Adam there to work it and take care of it.",
      "God said Adam could eat from every tree except one: the tree of the knowledge of good and evil.",
      "God made Eve, and Adam and Eve lived in the garden with God.",
      "A crafty serpent tricked Eve, saying she would not die and would be like God if she ate the fruit.",
      "Eve ate the fruit and gave some to Adam, and he ate it too.",
      "They felt ashamed and hid from God. God called, Where are you?",
      "Adam blamed Eve, and Eve blamed the serpent. There were sad consequences, and they had to leave the garden.",
      "Even then, God took care of them. He made clothes for them from skins, and He promised that one day someone would defeat the serpent.",
    ],
    questions: [
      { id: "q1", ask: "What was the one tree God said not to eat from?", acceptable: ["tree of the knowledge of good and evil", "the special tree", "the one tree"] },
      { id: "q2", ask: "Who tricked Eve?", acceptable: ["the serpent", "the snake"] },
      { id: "q3", ask: "After they disobeyed, what did Adam and Eve do when they heard God?", acceptable: ["hid", "they hid"] },
      { id: "q4", ask: "Did God stop caring about Adam and Eve?", acceptable: ["no", "He still cared", "He made them clothes"] },
      { id: "q5", ask: "Adam blamed Eve and Eve blamed the serpent. What could they have done instead?", acceptable: ["told the truth", "said sorry", "admitted it"], forAges: ["faith_explorers", "kingdom_builders"] },
    ],
    application: "When we make a wrong choice, we do not need to hide or blame someone else. We can tell the truth, say sorry to God and to the person we hurt, and know that God still loves us.",
    takeaway: "When I make a wrong choice, I can tell the truth and say sorry, and God still loves me.",
    prayer: ["Dear God,", "Thank You for loving me,", "even when I make wrong choices.", "Help me tell the truth.", "Help me say sorry.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "1 John 1:9",
      text: {
        WEB: "If we confess our sins, he is faithful and righteous to forgive us the sins, and to cleanse us from all unrighteousness.",
        KJV: "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.",
      },
    },
  },
  {
    id: "gen-03-cain-abel",
    order: 3,
    title: "Cain and Abel",
    book: "Genesis",
    references: "Genesis 4:1 to 16",
    ageNote: "For ages 3 to 5, say that Cain let his anger grow and he hurt his brother very badly, and that God was very sad. Do not describe violence. For older children, you may say Cain killed Abel, calmly and without detail.",
    keyCharacters: ["Cain", "Abel", "God"],
    objectives: ["Anger and jealousy can grow if we do not handle them", "God warns us and helps us choose right"],
    storyBeats: [
      "Adam and Eve had two sons. Cain grew crops and Abel took care of sheep.",
      "Both brought an offering to God. God was pleased with Abel's offering, but not with Cain's.",
      "Cain became very angry and jealous.",
      "God spoke to Cain and warned him that sin was waiting to catch him, but that he could choose to do right and rule over it.",
      "Cain did not listen. He let his anger grow, and he hurt his brother (see the age note).",
      "God asked Cain, Where is your brother? Cain said, Am I my brother's keeper?",
      "There were consequences for Cain, but God still put a mark on him to protect him.",
    ],
    questions: [
      { id: "q1", ask: "What were the names of the two brothers?", acceptable: ["Cain and Abel", "Cain", "Abel"] },
      { id: "q2", ask: "What feeling did Cain let grow inside him?", acceptable: ["anger", "angry", "jealous", "jealousy"] },
      { id: "q3", ask: "God warned Cain. What did God want Cain to do?", acceptable: ["do the right thing", "choose right", "stop being angry", "control his anger"] },
      { id: "q4", ask: "What is something you can do when you feel really angry?", acceptable: ["any safe calming idea such as take deep breaths, tell a grown up, walk away, pray"] },
    ],
    application: "Everyone feels angry sometimes. Feeling angry is not a sin, but we should not let it grow into hurting someone. We can stop, breathe, pray, and tell a grown up we trust.",
    takeaway: "When I feel angry, I can stop, pray, and choose kindness.",
    prayer: ["Dear God,", "When I feel angry,", "please help me calm down.", "Help me be kind to my family.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Ephesians 4:32",
      text: {
        WEB: "And be kind to one another, tender hearted, forgiving each other, just as God also in Christ forgave you.",
        KJV: "And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ's sake hath forgiven you.",
      },
    },
  },
  {
    id: "gen-04-noah",
    order: 4,
    title: "Noah Builds the Ark",
    book: "Genesis",
    references: "Genesis 6:5 to 9:17",
    ageNote: "Focus on Noah's obedience and God keeping Noah's family and the animals safe. Do not dwell on people perishing in the flood. If a child asks, answer gently and briefly.",
    keyCharacters: ["Noah", "Noah's family", "God"],
    objectives: ["Noah obeyed God even when it was hard", "God keeps His promises", "The rainbow is a sign of God's promise"],
    storyBeats: [
      "The world had become full of violence and wrong, and God was grieved. But Noah walked with God.",
      "God told Noah to build a very big boat called an ark, and told him exactly how to build it.",
      "Noah did everything God commanded him.",
      "Noah, his wife, his three sons and their wives went into the ark, with animals two by two, and seven pairs of some kinds.",
      "God shut the door. It rained for forty days and forty nights, and the water covered the earth. God kept everyone in the ark safe.",
      "God remembered Noah. The water went down and the ark rested on the mountains of Ararat.",
      "Noah sent out a raven and then a dove. The dove came back with an olive leaf.",
      "Noah and his family came out and worshiped God. God promised never again to flood the whole earth, and He put a rainbow in the sky as the sign of His promise.",
    ],
    questions: [
      { id: "q1", ask: "What did God ask Noah to build?", acceptable: ["an ark", "a boat", "a big boat"] },
      { id: "q2", ask: "Did Noah obey God?", acceptable: ["yes"] },
      { id: "q3", ask: "How did the animals come into the ark?", acceptable: ["two by two", "in pairs"] },
      { id: "q4", ask: "What did the dove bring back?", acceptable: ["an olive leaf", "a leaf"], forAges: ["faith_explorers", "kingdom_builders"] },
      { id: "q5", ask: "What did God put in the sky to show His promise?", acceptable: ["a rainbow", "rainbow"] },
    ],
    application: "Noah obeyed God even when other people did not understand. We can obey God and our parents even when it is hard, and we can trust that God keeps His promises.",
    takeaway: "God always keeps His promises.",
    prayer: ["Dear God,", "Thank You for keeping Your promises.", "Help me obey You,", "even when it is hard.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Genesis 9:13",
      text: {
        WEB: "I set my rainbow in the cloud, and it will be a sign of a covenant between me and the earth.",
        KJV: "I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.",
      },
    },
  },
  {
    id: "gen-05-babel",
    order: 5,
    title: "The Tower of Babel",
    book: "Genesis",
    references: "Genesis 11:1 to 9",
    keyCharacters: ["the people of Babel", "God"],
    objectives: ["Pride means trying to be great without God", "God is greater than anything people build"],
    storyBeats: [
      "After the flood, everyone in the world spoke the same language.",
      "People settled in a land called Shinar and said, Let us build a city and a tower that reaches to the sky, and make a name for ourselves.",
      "They wanted to be great on their own, without God.",
      "God came down to see the city and tower.",
      "God mixed up their language so they could not understand each other, and they stopped building.",
      "God scattered them all over the earth. The city was called Babel.",
    ],
    questions: [
      { id: "q1", ask: "What did the people want to build?", acceptable: ["a tower", "a tall tower", "a city and a tower"] },
      { id: "q2", ask: "Why did they want to build it?", acceptable: ["to make a name for themselves", "to be famous", "to be great", "pride"] },
      { id: "q3", ask: "What did God do to their language?", acceptable: ["mixed it up", "confused it", "made different languages"] },
      { id: "q4", ask: "What is the difference between doing your best and being prideful?", acceptable: ["pride is wanting to be better than others or not needing God", "doing your best for God"], forAges: ["kingdom_builders"] },
    ],
    application: "God wants us to do our best, but not to show off or think we do not need Him. We can thank God for our talents and use them to help others.",
    takeaway: "I can do my best and give God the glory.",
    prayer: ["Dear God,", "Thank You for the gifts You gave me.", "Help me not to show off.", "Help me use my gifts to help others.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Proverbs 3:5",
      text: {
        WEB: "Trust in Yahweh with all your heart, and don't lean on your own understanding.",
        KJV: "Trust in the LORD with all thine heart; and lean not unto thine own understanding.",
      },
    },
  },
  {
    id: "gen-06-abram-call",
    order: 6,
    title: "God Calls Abram",
    book: "Genesis",
    references: "Genesis 12:1 to 9 and 15:1 to 6",
    keyCharacters: ["Abram (later Abraham)", "Sarai (later Sarah)", "Lot", "God"],
    objectives: ["Abram trusted God and went where God led", "God made a big promise to Abram"],
    storyBeats: [
      "God told Abram to leave his country and his father's house and go to a land God would show him.",
      "God promised to make Abram into a great nation, to bless him, and that all the families of the earth would be blessed through him.",
      "Abram was seventy five years old. He obeyed and went, with his wife Sarai and his nephew Lot.",
      "In the land of Canaan, Abram built an altar to worship God.",
      "Later, God took Abram outside at night and said, Look at the sky and count the stars if you can. That is how many your descendants will be.",
      "Abram believed God, and God counted it to him as righteousness.",
    ],
    questions: [
      { id: "q1", ask: "Where did God tell Abram to go?", acceptable: ["to a new land", "the land God would show him", "Canaan"] },
      { id: "q2", ask: "Did Abram know exactly where he was going?", acceptable: ["no"] },
      { id: "q3", ask: "God told Abram to look up and count something. What was it?", acceptable: ["the stars", "stars"] },
      { id: "q4", ask: "Abram trusted God. What does it mean to trust someone?", acceptable: ["believe them", "know they will keep their word", "rely on them"], forAges: ["faith_explorers", "kingdom_builders"] },
    ],
    application: "Sometimes we do not know what will happen next, like starting a new school or moving. We can trust God, because He goes with us and keeps His promises.",
    takeaway: "I can trust God even when I do not know what comes next.",
    prayer: ["Dear God,", "When I feel unsure,", "help me trust You.", "Thank You for going with me.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Genesis 12:2",
      text: {
        WEB: "I will make of you a great nation. I will bless you and make your name great. You will be a blessing.",
        KJV: "And I will make of thee a great nation, and I will bless thee, and make thy name great; and thou shalt be a blessing.",
      },
    },
  },
  {
    id: "gen-07-isaac-born",
    order: 7,
    title: "Isaac, the Promised Son",
    book: "Genesis",
    references: "Genesis 18:1 to 15 and 21:1 to 7",
    keyCharacters: ["Abraham", "Sarah", "Isaac", "three visitors"],
    objectives: ["Nothing is too hard for God", "God keeps His promises in His perfect time"],
    storyBeats: [
      "God changed Abram's name to Abraham and Sarai's name to Sarah. They were very old and still had no children.",
      "One hot day three visitors came to Abraham's tent. Abraham hurried to welcome them with water and food.",
      "The Lord said that by this time next year Sarah would have a son.",
      "Sarah was listening from the tent and laughed to herself, because she was so old.",
      "The Lord asked, Is anything too hard for the Lord?",
      "God did what He promised. Sarah had a baby boy when Abraham was one hundred years old.",
      "They named him Isaac, which means he laughs. Sarah said God had brought her laughter and joy.",
    ],
    questions: [
      { id: "q1", ask: "What did Sarah do when she heard she would have a baby?", acceptable: ["laughed", "she laughed"] },
      { id: "q2", ask: "Is anything too hard for God?", acceptable: ["no", "nothing"] },
      { id: "q3", ask: "What was the baby's name?", acceptable: ["Isaac"] },
      { id: "q4", ask: "How did Abraham treat the visitors who came to his tent?", acceptable: ["kindly", "gave them food", "welcomed them", "gave them water"], forAges: ["faith_explorers", "kingdom_builders"] },
    ],
    application: "Sometimes we have to wait for things, and waiting is hard. God is never late, and nothing is too hard for Him. We can be patient and keep trusting Him.",
    takeaway: "Nothing is too hard for God.",
    prayer: ["Dear God,", "Nothing is too hard for You.", "Help me be patient when I wait.", "Thank You for keeping Your promises.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Genesis 18:14 (first part)",
      text: { WEB: "Is anything too hard for Yahweh?", KJV: "Is any thing too hard for the LORD?" },
    },
  },
  {
    id: "gen-08-rebekah",
    order: 8,
    title: "Rebekah's Kindness at the Well",
    book: "Genesis",
    references: "Genesis 24",
    keyCharacters: ["Abraham's servant", "Rebekah", "Isaac"],
    objectives: ["We can pray about everything", "Kindness often means doing more than we are asked"],
    storyBeats: [
      "When Isaac was grown, Abraham sent his servant on a long trip to find a wife for Isaac among Abraham's relatives.",
      "The servant arrived at a well with ten camels in the evening and prayed. He asked God for a sign: the right young woman would give him a drink and also offer to water his camels.",
      "Before he had even finished praying, Rebekah came with her water jar.",
      "When he asked for a drink, she gave him one and said, I will draw water for your camels too, until they have finished drinking. Ten camels drink a lot of water!",
      "The servant thanked God for answering his prayer.",
      "Rebekah's family agreed, and Rebekah chose to go. She married Isaac, and Isaac loved her.",
    ],
    questions: [
      { id: "q1", ask: "What did the servant do when he got to the well?", acceptable: ["prayed", "he prayed"] },
      { id: "q2", ask: "What extra kind thing did Rebekah offer to do?", acceptable: ["water the camels", "give the camels water"] },
      { id: "q3", ask: "How many camels did the servant have?", acceptable: ["ten", "10"], forAges: ["faith_explorers", "kingdom_builders"] },
      { id: "q4", ask: "Who did Rebekah marry?", acceptable: ["Isaac"] },
    ],
    application: "Rebekah did more than she was asked. We can look for extra ways to help, like helping set the table or sharing without being asked. And like the servant, we can pray about anything.",
    takeaway: "I can be kind, even when no one asks me to.",
    prayer: ["Dear God,", "Thank You for hearing my prayers.", "Help me see ways to help others.", "Make me kind like Rebekah.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "1 Corinthians 16:14",
      text: { WEB: "Let all that you do be done in love.", KJV: "Let all your things be done with charity." },
    },
  },
  {
    id: "gen-09-jacob-esau",
    order: 9,
    title: "Jacob and Esau",
    book: "Genesis",
    references: "Genesis 25:19 to 34, 27, and 33:1 to 11",
    keyCharacters: ["Jacob", "Esau", "Isaac", "Rebekah"],
    objectives: ["Lying and tricking hurts families", "God can bring brothers back together"],
    storyBeats: [
      "Isaac and Rebekah had twin boys. Esau was born first and was a hunter. Jacob was quiet and stayed near the tents.",
      "One day Esau came home very hungry, and Jacob traded him a bowl of stew for Esau's birthright, the special honor of the oldest son.",
      "When Isaac was old and could not see well, Jacob pretended to be Esau to receive his father's blessing.",
      "Esau was very angry, and Jacob ran far away. The brothers were apart for many years.",
      "Many years later Jacob came home. He was afraid of Esau and prayed to God.",
      "Esau ran to meet Jacob, hugged him, and they both cried. Jacob said seeing Esau's face was like seeing the face of God.",
    ],
    questions: [
      { id: "q1", ask: "Jacob and Esau were what kind of brothers?", acceptable: ["twins", "twin brothers"] },
      { id: "q2", ask: "What did Jacob give Esau in exchange for the birthright?", acceptable: ["stew", "soup", "food", "bread and stew"], forAges: ["faith_explorers", "kingdom_builders"] },
      { id: "q3", ask: "Was it right for Jacob to trick his father?", acceptable: ["no"] },
      { id: "q4", ask: "When the brothers met again many years later, what did Esau do?", acceptable: ["hugged him", "forgave him", "ran to him", "cried"] },
    ],
    application: "Tricking people breaks trust, especially in families. But it is never too late to make peace. We can say sorry, forgive, and ask God to help us get along with our brothers, sisters and friends.",
    takeaway: "God can help my family make peace.",
    prayer: ["Dear God,", "Help me be honest.", "Help me get along with my family.", "Help me forgive and say sorry.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Romans 12:18",
      text: {
        WEB: "If it is possible, as much as it is up to you, be at peace with all men.",
        KJV: "If it be possible, as much as lieth in you, live peaceably with all men.",
      },
    },
  },
  {
    id: "gen-10-jacob-ladder",
    order: 10,
    title: "Jacob's Dream",
    book: "Genesis",
    references: "Genesis 28:10 to 22",
    keyCharacters: ["Jacob", "God", "angels"],
    objectives: ["God is with us wherever we go", "God can meet us when we feel alone"],
    storyBeats: [
      "While Jacob was running away from Esau, night came. He was alone, and he used a stone for a pillow.",
      "Jacob dreamed of a stairway reaching from the earth up to heaven, with angels going up and down on it.",
      "The Lord stood above it and said, I am the Lord, the God of Abraham and Isaac. He promised the land to Jacob's family.",
      "God said, I am with you, and I will watch over you wherever you go, and I will not leave you.",
      "Jacob woke up and said, Surely the Lord is in this place, and I did not know it.",
      "He set up the stone as a marker and named the place Bethel, which means house of God.",
    ],
    questions: [
      { id: "q1", ask: "What did Jacob use for a pillow?", acceptable: ["a stone", "a rock"] },
      { id: "q2", ask: "What did Jacob see in his dream?", acceptable: ["a stairway", "a ladder", "angels", "stairs to heaven"] },
      { id: "q3", ask: "What did God promise Jacob?", acceptable: ["to be with him", "to watch over him", "never leave him", "the land"] },
      { id: "q4", ask: "When might you need to remember that God is with you?", acceptable: ["any personal answer such as at night, when scared, at school"] },
    ],
    application: "Jacob felt alone, but God was right there. When you feel alone or scared, at night or in a new place, you can remember that God is with you, and you can also talk to a grown up who loves you.",
    takeaway: "God is with me wherever I go.",
    prayer: ["Dear God,", "Thank You for being with me", "wherever I go.", "When I feel alone,", "help me remember You are near.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Genesis 28:15 (first part)",
      text: {
        WEB: "Behold, I am with you, and will keep you, wherever you go.",
        KJV: "And, behold, I am with thee, and will keep thee in all places whither thou goest.",
      },
    },
  },
  {
    id: "gen-11-joseph-coat",
    order: 11,
    title: "Joseph's Colorful Coat",
    book: "Genesis",
    references: "Genesis 37",
    ageNote: "For ages 3 to 5, say the brothers were mean and sent Joseph far away to Egypt. Do not dwell on the pit or the plan to harm him.",
    keyCharacters: ["Joseph", "Jacob", "Joseph's brothers", "Reuben", "Judah"],
    objectives: ["Jealousy can make us treat people badly", "God was with Joseph even in hard times"],
    storyBeats: [
      "Jacob had twelve sons. He loved Joseph more than the others and made him a special, richly decorated coat, often called a coat of many colors.",
      "Joseph's brothers were jealous and could not speak kindly to him.",
      "Joseph had two dreams in which his brothers bowed down to him. When he told them, they became even more upset.",
      "One day Jacob sent Joseph to check on his brothers, who were taking care of the sheep far away.",
      "The brothers took his coat and threw him into an empty pit. Then they sold him to traders who were going to Egypt.",
      "They brought the coat back to their father, and Jacob was very sad because he thought Joseph was gone forever.",
      "But God had not forgotten Joseph. His story was not over.",
    ],
    questions: [
      { id: "q1", ask: "What kind of coat did Joseph's father give him?", acceptable: ["a colorful coat", "a coat of many colors", "a special coat", "a beautiful coat"] },
      { id: "q2", ask: "How did Joseph's brothers feel about the coat?", acceptable: ["jealous", "angry", "mad"] },
      { id: "q3", ask: "Where did the traders take Joseph?", acceptable: ["Egypt"] },
      { id: "q4", ask: "Have you ever felt jealous? What can you do with that feeling?", acceptable: ["any honest answer, then ideas like tell God, be thankful, be happy for others"] },
    ],
    application: "Jealousy can make us unkind, like it did to Joseph's brothers. When we feel jealous, we can tell God about it, thank Him for what we have, and be happy for others.",
    takeaway: "When I feel jealous, I can choose thankfulness and kindness.",
    prayer: ["Dear God,", "When I feel jealous,", "help me be thankful.", "Help me be happy for others.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "1 Corinthians 13:4 (first part)",
      text: { WEB: "Love is patient and is kind. Love doesn't envy.", KJV: "Charity suffereth long, and is kind; charity envieth not." },
    },
  },
  {
    id: "gen-12-joseph-egypt",
    order: 12,
    title: "Joseph in Egypt",
    book: "Genesis",
    references: "Genesis 39 to 41",
    ageNote: "Do not describe the details of Potiphar's wife's accusation. Say only that someone told a lie about Joseph and he was put in prison even though he did nothing wrong.",
    keyCharacters: ["Joseph", "Potiphar", "Pharaoh", "the cupbearer", "the baker"],
    objectives: ["Joseph stayed faithful even when life was unfair", "God was with Joseph and gave him wisdom"],
    storyBeats: [
      "In Egypt Joseph became a servant in the house of Potiphar, an officer of Pharaoh. The Lord was with Joseph, and he did his work well.",
      "Someone told a lie about Joseph, and he was put in prison even though he did nothing wrong.",
      "Even in prison, the Lord was with Joseph, and the prison keeper put him in charge.",
      "Joseph explained the dreams of Pharaoh's cupbearer and baker, giving God the credit. The cupbearer forgot about Joseph for two years.",
      "Then Pharaoh had dreams that no one could explain: seven fat cows eaten by seven thin cows, and seven good heads of grain swallowed by seven thin ones.",
      "The cupbearer remembered Joseph. Joseph said, It is not in me. God will give Pharaoh an answer.",
      "Joseph explained there would be seven years of plenty and then seven years of famine, and advised Pharaoh to store food.",
      "Pharaoh put Joseph in charge of all of Egypt, second only to Pharaoh.",
    ],
    questions: [
      { id: "q1", ask: "Even when Joseph was in prison, who was with him?", acceptable: ["God", "the Lord"] },
      { id: "q2", ask: "What animals were in Pharaoh's dream?", acceptable: ["cows"] },
      { id: "q3", ask: "When Joseph explained the dreams, who did he say the answer came from?", acceptable: ["God"] },
      { id: "q4", ask: "What job did Pharaoh give Joseph?", acceptable: ["in charge of Egypt", "second in command", "ruler", "in charge of the food"], forAges: ["faith_explorers", "kingdom_builders"] },
    ],
    application: "Things were unfair for Joseph, but he kept doing what was right and kept trusting God. When something feels unfair, we can keep doing our best, tell a grown up, and trust that God sees us.",
    takeaway: "God is with me, even when things feel unfair.",
    prayer: ["Dear God,", "When things feel unfair,", "help me keep doing what is right.", "Thank You for always seeing me.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Genesis 39:2 (first part)",
      text: { WEB: "Yahweh was with Joseph.", KJV: "And the LORD was with Joseph." },
    },
  },
  {
    id: "gen-13-joseph-forgives",
    order: 13,
    title: "Joseph Forgives His Brothers",
    book: "Genesis",
    references: "Genesis 42 to 45 and 50:15 to 21",
    keyCharacters: ["Joseph", "Joseph's brothers", "Benjamin", "Jacob"],
    objectives: ["Joseph chose forgiveness instead of revenge", "God can bring good out of hard things"],
    storyBeats: [
      "The famine came, just as God had shown. Joseph's brothers traveled to Egypt to buy food.",
      "They bowed down before Joseph, but they did not recognize him.",
      "Joseph tested them to see if they had changed. Judah offered to take the place of his youngest brother Benjamin, showing that the brothers had changed.",
      "Joseph could not hold back. He cried and said, I am Joseph, your brother!",
      "His brothers were afraid, but Joseph said, Do not be upset with yourselves. God sent me ahead of you to save lives.",
      "Joseph hugged his brothers and brought his father Jacob and the whole family to live safely in Egypt.",
      "Later Joseph told them, You meant evil against me, but God meant it for good.",
    ],
    questions: [
      { id: "q1", ask: "Why did Joseph's brothers come to Egypt?", acceptable: ["to buy food", "because they were hungry", "the famine"] },
      { id: "q2", ask: "Did the brothers recognize Joseph at first?", acceptable: ["no"] },
      { id: "q3", ask: "Did Joseph choose kindness or revenge?", acceptable: ["kindness", "he forgave them", "forgiveness"] },
      { id: "q4", ask: "Can you think of a time when someone hurt your feelings and you chose to forgive them?", acceptable: ["any personal answer"] },
    ],
    application: "Joseph could have paid his brothers back, but he forgave them. Forgiving means we choose not to get even. It does not mean what happened was okay, and if someone keeps hurting you, you should always tell a grown up you trust.",
    takeaway: "With God's help, I can forgive.",
    prayer: ["Dear God,", "Thank You for forgiving me.", "Help me forgive others.", "Help me choose kindness.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Genesis 50:20 (first part)",
      text: {
        WEB: "As for you, you meant evil against me, but God meant it for good.",
        KJV: "But as for you, ye thought evil against me; but God meant it unto good.",
      },
    },
  },
  {
    id: "exo-01-baby-moses",
    order: 14,
    title: "Baby Moses in a Basket",
    book: "Exodus",
    references: "Exodus 1:8 to 2:10",
    ageNote: "Do not describe Pharaoh's order to harm baby boys. For ages 3 to 5, say Pharaoh made a cruel rule that put baby boys in danger. For older children, say Pharaoh ordered the Hebrew baby boys to be thrown into the river, without further detail.",
    keyCharacters: ["Moses", "Jochebed (Moses' mother)", "Miriam", "Pharaoh's daughter"],
    objectives: ["God protects and has a plan for His people", "Brave helpers like Miriam make a difference"],
    storyBeats: [
      "Many years after Joseph, a new Pharaoh ruled Egypt who did not know about Joseph. He made the Israelites slaves.",
      "Pharaoh made a cruel rule that put Hebrew baby boys in danger (see the age note).",
      "A Hebrew mother had a baby boy. She hid him for three months.",
      "When she could not hide him any longer, she made a basket, coated it so it would float, put the baby inside, and set it among the reeds by the Nile River.",
      "The baby's big sister, Miriam, watched from a distance.",
      "Pharaoh's daughter came to the river, found the basket, and felt sorry for the crying baby.",
      "Miriam bravely asked if she should find a Hebrew woman to nurse him, and she brought the baby's own mother!",
      "When he grew older, he became the son of Pharaoh's daughter, and she named him Moses.",
    ],
    questions: [
      { id: "q1", ask: "What did Moses' mother put him in?", acceptable: ["a basket"] },
      { id: "q2", ask: "Where did she put the basket?", acceptable: ["in the river", "the Nile", "in the reeds"] },
      { id: "q3", ask: "Who watched over the basket?", acceptable: ["Miriam", "his sister", "his big sister"] },
      { id: "q4", ask: "Who found baby Moses?", acceptable: ["Pharaoh's daughter", "the princess"] },
    ],
    application: "God kept baby Moses safe and had a big plan for his life. God has a plan for you too. And like Miriam, you can be a brave helper for your family.",
    takeaway: "God watches over me and has a plan for my life.",
    prayer: ["Dear God,", "Thank You for watching over me.", "Thank You for my family.", "Help me be a brave helper.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Psalm 46:1",
      text: {
        WEB: "God is our refuge and strength, a very present help in trouble.",
        KJV: "God is our refuge and strength, a very present help in trouble.",
      },
    },
  },
  {
    id: "exo-02-burning-bush",
    order: 15,
    title: "Moses and the Burning Bush",
    book: "Exodus",
    references: "Exodus 3:1 to 4:17",
    keyCharacters: ["Moses", "God", "Aaron"],
    objectives: ["God is holy", "God gives us courage and helpers for hard jobs"],
    storyBeats: [
      "When Moses was grown, he left Egypt and became a shepherd in Midian.",
      "One day Moses saw a bush that was on fire, but it was not burning up.",
      "God called to him from the bush, Moses, Moses! Moses said, Here I am.",
      "God said, Take off your sandals, for the place where you are standing is holy ground.",
      "God said He had seen His people suffering in Egypt, and He was sending Moses to Pharaoh to bring them out.",
      "Moses asked, Who am I to do this? God said, I will be with you.",
      "When Moses asked God's name, God said, I AM WHO I AM.",
      "Moses worried he was not good with words. God said He made Moses' mouth, and He gave Moses his brother Aaron to help him.",
    ],
    questions: [
      { id: "q1", ask: "What was strange about the bush Moses saw?", acceptable: ["it was on fire but not burning up", "it was on fire", "it didn't burn up"] },
      { id: "q2", ask: "What did God tell Moses to take off?", acceptable: ["his sandals", "his shoes"] },
      { id: "q3", ask: "When Moses felt scared about his big job, what did God promise?", acceptable: ["I will be with you", "to be with him"] },
      { id: "q4", ask: "Who did God send to help Moses?", acceptable: ["Aaron", "his brother"], forAges: ["faith_explorers", "kingdom_builders"] },
    ],
    application: "Moses felt like he was not good enough, but God said, I will be with you. When you have something hard to do, God gives you courage, and He often sends helpers too.",
    takeaway: "When I have something hard to do, God is with me.",
    prayer: ["Dear God,", "You are holy and great.", "When I feel scared,", "please give me courage.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Joshua 1:9 (part)",
      text: {
        WEB: "Be strong and courageous. Don't be afraid.",
        KJV: "Be strong and of a good courage; be not afraid.",
      },
    },
  },
  {
    id: "exo-03-plagues",
    order: 16,
    title: "Let My People Go",
    book: "Exodus",
    references: "Exodus 5 to 12",
    ageNote: "Keep the plagues simple and non-frightening. Name a few, such as frogs, flies and darkness. For the final plague, say only that a very sad thing happened in Egypt but God protected His people who put the lamb's blood on their doors. Do not describe death of children to ages 3 to 8.",
    keyCharacters: ["Moses", "Aaron", "Pharaoh"],
    objectives: ["God is more powerful than anyone", "God rescues His people", "Passover remembers God's rescue"],
    storyBeats: [
      "Moses and Aaron went to Pharaoh and said, The Lord says, Let my people go.",
      "Pharaoh said no, and made the Israelites work even harder.",
      "God sent plagues on Egypt, one after another: the river turned to blood, then frogs, gnats, flies, sick animals, sores, hail, locusts and darkness.",
      "Each time Pharaoh's heart was hard, and he would not let the people go.",
      "God told His people to prepare a special meal, the Passover, and to put the blood of a lamb on their doorframes. God protected every house with the sign.",
      "After the final plague (see the age note), Pharaoh finally told Moses to take the people and go.",
    ],
    questions: [
      { id: "q1", ask: "What did Moses tell Pharaoh?", acceptable: ["let my people go"] },
      { id: "q2", ask: "Can you name one of the plagues God sent?", acceptable: ["frogs", "flies", "gnats", "locusts", "hail", "darkness", "blood", "sores", "sick animals"] },
      { id: "q3", ask: "What did God's people put on their doors?", acceptable: ["lamb's blood", "blood", "the blood of a lamb"], forAges: ["faith_explorers", "kingdom_builders"] },
      { id: "q4", ask: "Why do you think Pharaoh kept saying no?", acceptable: ["his heart was hard", "he was stubborn", "he was proud"], forAges: ["kingdom_builders"] },
    ],
    application: "Pharaoh was stubborn and would not listen. God wants our hearts to be soft so we listen to Him. When we feel afraid, we can remember that God is more powerful than anything.",
    takeaway: "God is more powerful than anything, and He rescues His people.",
    prayer: ["Dear God,", "You are so powerful.", "Help my heart listen to You.", "When I am afraid,", "help me trust You.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Psalm 56:3",
      text: { WEB: "When I am afraid, I will put my trust in you.", KJV: "What time I am afraid, I will trust in thee." },
    },
  },
  {
    id: "exo-04-red-sea",
    order: 17,
    title: "Crossing the Red Sea",
    book: "Exodus",
    references: "Exodus 13:17 to 15:21",
    ageNote: "Focus on God making a path and keeping His people safe. Mention only briefly that the water came back over Pharaoh's army.",
    keyCharacters: ["Moses", "Miriam", "Pharaoh", "the Israelites"],
    objectives: ["God makes a way when there seems to be no way", "We can praise God for rescuing us"],
    storyBeats: [
      "God led His people out of Egypt with a pillar of cloud by day and a pillar of fire by night.",
      "Pharaoh changed his mind and chased them with his chariots.",
      "The people were trapped between the army and the Red Sea, and they were very afraid.",
      "Moses said, Do not be afraid. Stand firm and see how the Lord will save you. The Lord will fight for you.",
      "Moses stretched out his hand over the sea. God sent a strong wind all night, and the waters parted.",
      "The Israelites walked through on dry ground, with a wall of water on each side.",
      "When the army followed, the water came back together, and God's people were safe.",
      "Miriam took a tambourine, and the people sang and danced to praise God.",
    ],
    questions: [
      { id: "q1", ask: "What was in front of the Israelites when Pharaoh's army chased them?", acceptable: ["the Red Sea", "the sea", "water"] },
      { id: "q2", ask: "What did God do to the water?", acceptable: ["parted it", "split it", "made a path", "opened it"] },
      { id: "q3", ask: "Did they walk through mud or dry ground?", acceptable: ["dry ground"] },
      { id: "q4", ask: "What did Miriam and the people do after they were safe?", acceptable: ["sang", "danced", "praised God", "played tambourines"] },
    ],
    application: "When the people felt trapped, God made a way. When you face a problem that feels too big, you can pray, ask a grown up for help, and trust God to make a way. And when He helps you, you can thank and praise Him.",
    takeaway: "God can make a way when I cannot see one.",
    prayer: ["Dear God,", "Thank You for making a way.", "When I have big problems,", "help me trust You.", "I praise You!", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Exodus 14:14",
      text: { WEB: "Yahweh will fight for you, and you shall be still.", KJV: "The LORD shall fight for you, and ye shall hold your peace." },
    },
  },
  {
    id: "exo-05-manna",
    order: 18,
    title: "Bread from Heaven",
    book: "Exodus",
    references: "Exodus 16",
    keyCharacters: ["Moses", "Aaron", "the Israelites"],
    objectives: ["God provides what we need each day", "We can trust God instead of complaining"],
    storyBeats: [
      "In the desert, the people became hungry and complained to Moses and Aaron.",
      "God said, I will rain down bread from heaven for you.",
      "In the evening God sent quail, and in the morning thin flakes like frost covered the ground.",
      "The people asked, What is it? They called it manna. It tasted like wafers made with honey.",
      "God said to gather just enough for each day. Some people kept extra overnight, and it spoiled and got worms.",
      "On the sixth day they gathered twice as much, so they could rest on the seventh day, the Sabbath, and that manna did not spoil.",
      "God fed His people with manna for forty years.",
    ],
    questions: [
      { id: "q1", ask: "What did the people do when they were hungry in the desert?", acceptable: ["complained", "grumbled"] },
      { id: "q2", ask: "What was the bread from heaven called?", acceptable: ["manna"] },
      { id: "q3", ask: "What did manna taste like?", acceptable: ["honey", "wafers with honey", "sweet"] },
      { id: "q4", ask: "What happened when people kept extra manna overnight?", acceptable: ["it spoiled", "it got worms", "it went bad"], forAges: ["faith_explorers", "kingdom_builders"] },
    ],
    application: "God gave His people exactly what they needed each day. We can thank God for our food and the things we need, and trust Him instead of complaining.",
    takeaway: "God gives me what I need each day.",
    prayer: ["Dear God,", "Thank You for my food.", "Thank You for giving me what I need.", "Help me be thankful", "instead of complaining.", "In Jesus' name, Amen."],
    memoryVerse: {
      reference: "Matthew 6:11",
      text: { WEB: "Give us today our daily bread.", KJV: "Give us this day our daily bread." },
    },
  },
];

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function nextLesson(id: string): Lesson | undefined {
  const cur = lessonById(id);
  if (!cur) return LESSONS[0];
  return LESSONS.find((l) => l.order === cur.order + 1);
}

export function questionsFor(lesson: Lesson, group: AgeGroup): Question[] {
  return lesson.questions.filter((q) => !q.forAges || q.forAges.includes(group));
}

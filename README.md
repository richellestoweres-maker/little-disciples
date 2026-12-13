# Little Disciples

Little hearts. Big faith.

A voice first Christian learning app for children and teens ages 3 to 17. A child talks out loud with an AI Bible teacher who tells Bible stories in order, asks one question at a time, teaches repeat after me prayers, and remembers where the child stopped.

## What is in Phase 1

* Live two way voice conversation (ElevenLabs Agents over WebRTC) with patient turn taking
* The whole Bible (World English Bible and King James Version, public domain) in `public/bible`. The teacher looks up exact verses with its `read_bible` tool and retells them for the child's age
* Bible Explorer: pick any book and chapter and the teacher tells it for the child's age
* Four age groups: Little Disciples (3 to 5), Faith Explorers (6 to 8), Kingdom Builders (9 to 12), Rooted (13 to 17). Age is required, a name is optional
* 18 guided Bible lessons in chronological order, Creation through Exodus 16, each with story beats, questions, a life lesson, a memory verse and a prayer
* Five modes: Bible Adventure, Teach Me to Pray, Ask About God, Growing With God, Bedtime With Jesus
* Session timer the teacher can see, with parent controls to add time or wrap up
* Saved progress, so the next session picks up at the right story
* Understanding first: the teacher explains every verse for the child's age and has them say it back in their own words
* Kids can ask any Bible question, in Ask About God and the Bible or in the middle of a lesson
* Gentle, honest answers about heaven, pets, and loved ones who have died, using the family's own notes
* Optional daily nudge at a time you pick, such as the drive to school. Tap it and the session starts
* Parent sign in, consent, 4 digit parent PIN, child profiles, dashboard with progress, session summaries, private safety alerts, family prayer requests, and full data deletion
* Development Mode: if voice or Supabase is not connected, the app still runs and clearly says voice is off, with a read aloud practice mode instead

## How the pieces fit (plain English)

* **The app** (Expo, React Native, TypeScript) runs on iPhone and Android.
* **Supabase** stores parent accounts and learning progress. Every table has row level security, so a parent can only ever see their own family.
* **A small server function** (`supabase/functions/start-conversation`) holds your ElevenLabs API key. When a session starts, the app asks this function for a one time conversation token. Your API key is never inside the app.
* **The ElevenLabs agent** is the voice teacher. Its instructions live in `agent/system-prompt.md`. Each session the app sends the child's name, age, current lesson and past progress, which is how the teacher "remembers."
* **The curriculum** lives in `src/curriculum/lessons.ts`. The teacher tells stories in its own words but must stay inside the story beats there.

## Setup

You develop on Windows and test on iPhone, so iPhone builds go through Expo's cloud build service (EAS). No Mac needed.

### 1. Install

```
npm install
copy .env.example .env
```

### 2. Supabase

1. Create a project at supabase.com.
2. Open **SQL Editor** and run each file in `supabase/migrations`, oldest first: `20261212000000_init.sql`, `20261213000000_daily_nudge.sql`, then `20261213010000_teens_bible.sql`.
3. In **Project Settings > API**, copy the Project URL and the anon public key into `.env`.
4. Install the Supabase CLI, then from this folder:
   ```
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase functions deploy start-conversation
   npx supabase functions deploy delete-family-data
   ```

### 3. ElevenLabs agent

1. In ElevenLabs, create an API key (Settings > API Keys). Give it access to ElevenLabs Agents.
2. Pick the teacher's voice in your Voice Library and copy its Voice ID.
3. In PowerShell, from this folder:
   ```
   $env:ELEVENLABS_API_KEY="your key"; $env:ELEVENLABS_VOICE_ID="your voice id"; npm run setup-agent
   ```
   This creates the agent with its instructions, tools, patient turn taking, voice recording off, and private access. It prints an agent ID. Run it again any time you change `agent/system-prompt.md`.
4. Add both secrets to Supabase:
   ```
   npx supabase secrets set ELEVENLABS_API_KEY=your key ELEVENLABS_AGENT_ID=the printed id
   ```

### 4. Run it on your iPhone

Live voice uses native audio code, so it does not work in Expo Go. You need a development build:

```
npm install -g eas-cli
eas login
eas build:configure
npm run build:ios
```

Install the build on your iPhone from the link EAS gives you, then run `npm start` on your PC and open the app.

To just look at the screens, `npm run go` opens it in Expo Go in Development Mode (no voice).

## Website: littledisciples-app.com

Every push to `main` rebuilds the web version and publishes it to littledisciples-app.com with GitHub Pages (`.github/workflows/deploy-web.yml`).

* Without Supabase settings it runs in Development Mode.
* To turn on accounts and live voice on the website, add two **Variables** in GitHub (Settings > Secrets and variables > Actions > Variables): `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. These are public values, safe to expose. Never add your ElevenLabs key here.
* While testing, limit voice to your own account so strangers can't use your ElevenLabs credits:
  ```
  npx supabase secrets set ALLOWED_PARENT_EMAILS=you@example.com
  ```

## Rebuilding the Bible files

The files in `public/bible` are already built. To rebuild them, see the instructions at the top of `scripts/build-bible.mjs`.

## Check before launch

* Have a lawyer review COPPA compliance, the consent flow, and the privacy policy.
* Review ElevenLabs' and Anthropic's policies on products used by children. The agent uses an Anthropic model (claude-haiku-5-5) through ElevenLabs.
* Have a child safety professional review the safety instructions in `agent/system-prompt.md`, especially how disclosures of abuse are handled.
* Have a pastor or theology reviewer check the lessons in `src/curriculum/lessons.ts`.
* Test the repeat after me prayers with real children of each age and adjust `turn_timeout` in `agent/setup-agent.mjs` if the teacher moves on too soon or waits too long.
* Watch your ElevenLabs credit use. There is no session cap by default. To add one, set the `MAX_SESSIONS_PER_DAY` secret in Supabase.

## Next phases

Phase 2: the rest of the Bible in chronological order through Revelation, daily devotionals, Scripture memory games, Bible games, more character lessons, and a fuller parent dashboard.
Phase 3: subscriptions, accessibility review, privacy compliance review, production monitoring.

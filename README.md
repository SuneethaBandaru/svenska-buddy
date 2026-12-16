# Svenska Buddy

Svenska Buddy is a web app where you can practise everyday Swedish without being afraid of making mistakes. You pick a situation, chat in Swedish with an AI that plays a role, and get friendly feedback afterwards.


## Why I made it

I'm learning Swedish myself. In class we learn grammar and words, but it is hard to find a safe place to practise real conversations. Calling the vårdcentral or going to a job interview is scary when you are new in Sweden. I wanted a place where you can try it first.

This is my graduation project in Frontend Development (FED25) at Futuregames in Stockholm.

## What you can do

- Choose between three situations: at the doctor, a job interview (with six different jobs) or at the pharmacy.
- Pick your level, beginner or intermediate.
- Chat in Swedish by typing or speaking, and listen to the answers.
- Get feedback when you are done: what went well, what to fix and some new words.
- Save words in your own word bank and follow your progress.
- Use the app in English or Swedish. The chat is always in Swedish, because that is the point!

I also tried to make the app work for everyone. You can use it with only a keyboard, and I tested it with the NVDA screen reader. My goal was WCAG 2.1 AA.

## How it is built

I used Next.js, React, TypeScript and Tailwind CSS. Supabase takes care of login and data, and the AI runs on Groq.

The browser never talks to the AI directly. Every message goes through my own server, so the API key stays secret. The server also checks the AI's answers before you see them, because it sometimes wrote notes in English or corrected mistakes that nobody had made.

I built the app with help from Claude, an AI assistant. The idea, the design choices and the testing with real users are mine.

## Run it on your computer

You need a Supabase project and a Groq API key.

1. Install everything with `npm install`.
2. Create a file called `.env.local` with your own keys:

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   GROQ_API_KEY=
   ```

3. Your Supabase project needs the tables `profiles`, `conversations` and `saved_words`. When you have them, run `supabase/progress-and-words.sql` in the SQL Editor.
4. Start the app with `npm run dev` and open http://localhost:3000.

## Tests

Run `npm test`. The tests focus on the parts where a bug would hurt the most: the AI's answers, the saved words and progress, the two languages and accessibility. Many of them come from real problems I found when I tested the app.

## Good to know

- The Swedish voice sounds best in Microsoft Edge. Chrome often has no Swedish voice, and then the app tells you.
- The AI is on a free plan with a limit per day. If it says it is busy, wait a while and try again.

**Try it here:** 
Github repo link : https://github.com/SuneethaBandaru/svenska-buddy

Vercel live link : https://svenska-buddy.vercel.app/

Made by Suneetha Siddabathuni

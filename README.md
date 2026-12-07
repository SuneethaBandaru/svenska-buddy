# Svenska Buddy

A web app where people who are new in Sweden practise speaking Swedish. The user chooses an everyday situation, chats in Swedish with an AI partner who stays in its role, gets short feedback, and saves new words.

Graduation project, Frontend Development (FED25), Futuregames – Suneetha Siddabathuni.

## Features

- Sign up and log in (Supabase Auth)
- 3 practice situations: at the doctor, job interview (6 jobs to choose from), at the pharmacy (3 reasons)
- Chat in Swedish with an AI partner (Groq) that follows the steps of the situation
- Choose a level: beginner (about A2) or intermediate (about B1)
- Feedback after the chat: what went well, corrections and new words
- Listen to Buddy: a 🔊 button on each AI message (and an option to read every answer out loud), using the browser's Swedish voice
- Answer by voice: a 🎤 button that turns your spoken Swedish into text, so you can check it before sending (Chrome and Edge)
- Listen first: links to free videos and podcasts for each situation (they open on YouTube or the podcast site in a new tab)
- Word bank: save, search and remove words
- My progress: conversations, goals reached and words saved, per situation
- Accessible: keyboard, screen reader labels, live regions, good contrast, skip link (WCAG 2.1 AA as the goal)

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase, Groq API, Jest, React Testing Library and jest-axe.

The AI is only called from the server (`app/api/chat`, `app/api/feedback`), so the API key is never sent to the browser. The level is read from the database, not from the browser.

## Run it locally

1. Install: `npm install`
2. Create `.env.local` in the project folder:

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   GROQ_API_KEY=...
   ```

3. In Supabase, run `supabase/progress-and-words.sql` once in the SQL Editor.
4. Start: `npm run dev` and open http://localhost:3000

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app locally |
| `npm run build` | Build for production |
| `npm run lint` | Check the code with ESLint |
| `npm test` | Run the tests |

## Tests

The tests are in `__tests__/`:

- `feedback.test.ts` – the AI feedback is cleaned and checked (no fake corrections)
- `situations-and-prompts.test.ts` – situations, job variants, level rules and safety rules in the prompts
- `words-and-progress.test.ts` – word bank grouping and progress numbers
- `components.test.tsx` – Feedback, Word bank and level picker: behaviour and accessibility (axe)
- `clean-reply.test.ts` – removes English notes that the AI model sometimes leaks into its answers
- `speech-and-listen.test.tsx` – listen and voice buttons (with fake browser speech APIs) and the "Listen first" links

## Deploy

The app is deployed on Vercel. Add the three environment variables in Vercel → Project → Settings → Environment Variables.

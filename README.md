# LiquidLearn AI

AI-powered adaptive learning platform that transforms notes, documents, and topics into interactive, gamified micro-courses backed by Supabase and Gemini.

## Features

- **AI Course Generation**: Converts text, file uploads, URLs, or topics into structured multi-lesson courses with quizzes and explanations (`supabase/functions/generate-course`).
- **Gamified Progression**: Tracks XP, streaks, levels, BCD reward points, and weekly/all-time leaderboards.
- **Row-Level Security**: PostgreSQL migrations enforce user-scoped progress, course ownership, and profile isolation.
- **Hardened Edge Function**:
  - Explicit origin allowlist (`ALLOWED_ORIGIN` / `ALLOWED_ORIGINS`) with `Vary: Origin` and fail-closed `OPTIONS` / cross-origin handling.
  - Mandatory Bearer JWT verification via `supabase.auth.getUser(token)`.
  - Strict input validation and bounded limits on content length, difficulty (`1-5`), and module count (`1-10`).

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query
- **Backend / Auth / DB**: Supabase (Auth, PostgreSQL with RLS, Edge Functions)
- **AI**: Google Gemini API (`GEMINI_API_KEY`)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and supply your Supabase project credentials:

```bash
cp .env.example .env.local
```

Required frontend variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Required Supabase Edge Function secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `GEMINI_API_KEY`
- `ALLOWED_ORIGIN` (comma-separated explicit origins, e.g. `https://app.example.com`)

### 3. Run Locally

```bash
npm run dev
```

### 4. Verify Typecheck, Tests, and Build

```bash
npx tsc --noEmit
npm test
npm run build
```

## Project Structure

```text
src/
  components/       # Auth views, navigation, and shadcn/ui primitives
  integrations/     # Environment-driven Supabase client & database types
  pages/            # Landing, dashboard, course creation, quiz runner, leaderboard
supabase/
  functions/
    generate-course/  # Hardened Edge Function + pure validation/CORS helpers
  migrations/       # PostgreSQL schema and RLS policies
tests/
  generate-course.test.ts  # Unit tests for CORS, auth extraction, and validation
```

## License

MIT — see [LICENSE](./LICENSE).

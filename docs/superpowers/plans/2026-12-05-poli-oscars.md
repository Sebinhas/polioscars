# Poli Oscars Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A mobile-first voting site, "Los Poli Oscars", where registered voters vote once per category (women's and men's team) and an admin manages categories, athletes, results, moderation and opening/closing the vote.

**Architecture:** A React SPA (Vite + TypeScript + Tailwind v4) that talks directly to Supabase with `@supabase/supabase-js`. All security lives in Postgres: constraints, RLS policies and `security definer` functions. The frontend only shows things. The pure UI logic (ballot, progress, results ranking, validation, error messages) lives in `src/lib/*` with Vitest tests. The database security is tested with pgTAP on a local Supabase.

**Tech Stack:** Node 22, Vite 6, React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), react-router 7, @supabase/supabase-js 2, Vitest + @testing-library/react, Supabase CLI (`npx supabase`, needs Docker Desktop running) with pgTAP, Playwright (only for the final mobile check).

**Spec:** `docs/superpowers/specs/2026-12-05-poli-oscars-design.md`

## Global Constraints

- UI in Colombian Spanish, with a funny "gala de la Academia del Poli" tone.
- Visual direction "A · Gala de alfombra verde": radial gradient background `#0f7a43 → #063d22 → #03200f`, gold `#e8c46a`, white. Titles in Playfair Display (900, gold italic on key words), body in Inter. Reference mockup: `.superpowers/brainstorm/5799-1796491477/content/flujo-gala.html`.
- Tokens: `--verde-900 #03200f`, `--verde-700 #063d22`, `--verde-500 #0f7a43`, `--dorado #e8c46a`.
- Mobile first: touch targets ≥ 44px, `env(safe-area-inset-*)`, inputs ≥ 16px font size (no zoom), no horizontal scroll at 360px width.
- Statuette: our own CSS/SVG shape, never the real Oscar statuette.
- Registration: name, email, password, confirm password. Nothing else. Email confirmation turned OFF in Supabase Auth.
- Teams: exactly `'femenino' | 'masculino'`. Roles: exactly `'voter' | 'admin'`.
- Votes are final. Voters never see results. The admin does not vote and only sees the panel.
- Deadline: gala around 2026-12-12. Order: DB + security → voter flow → admin → polish.
- Never commit `.env`. `.superpowers/` is in `.gitignore`.

## Review Focus

1. **Double tap on "Confirmar mi voto" or two open tabs**: the second insert hits UNIQUE → it must not show a scary error. Treat it as already voted and refresh (test in Task 4: `voteErrorMessage` with `23505`; button disabled while sending in Task 6).
2. **Voting closed while someone is voting**: the insert fails RLS (`42501`) → show the "votaciones cerradas" screen (test in Task 4; pgTAP in Task 3).
3. **Registration errors**: email already registered, password < 6 characters (Supabase minimum), passwords that don't match, empty name → clear messages in Spanish (tests in Task 4).
4. **Long names and many nominees on a 360px phone**: wrap, scroll vertically, the confirm button never covers the last nominee (Playwright check in Task 10).
5. **The admin deletes a nominee or category someone already voted for**: the cascade deletes the vote. The ballot recalculates and the category goes back to "Votar", or disappears if it has no nominees (test in Task 4: `buildBallot`).

---

## File Structure

```
.gitignore  .env.example  README.md  index.html  package.json  vite.config.ts  tsconfig*.json
supabase/config.toml
supabase/migrations/20261205000001_schema.sql      tables, trigger, seed of settings
supabase/migrations/20261205000002_security.sql    is_admin, RLS, admin RPCs
supabase/tests/01_schema.test.sql                  pgTAP: constraints and trigger
supabase/tests/02_security.test.sql                pgTAP: RLS and RPCs per role
supabase/seed.sql                                  sample categories/athletes for local dev
src/main.tsx  src/App.tsx                          router + role guards
src/styles.css                                     Tailwind + tokens + fonts + gala bg
src/lib/supabase.ts                                supabase client
src/lib/types.ts                                   shared types
src/lib/ballot.ts (+ .test.ts)                     buildBallot, teamProgress, nextPending
src/lib/results.ts (+ .test.ts)                    rankResults
src/lib/validation.ts (+ .test.ts)                 validateRegister
src/lib/errors.ts (+ .test.ts)                     authErrorMessage, voteErrorMessage
src/lib/api.ts                                     thin wrappers over supabase queries/RPCs
src/auth/AuthProvider.tsx                          session + profile context, useAuth()
src/components/Statuette.tsx  GalaShell.tsx  Button.tsx  Confetti.tsx  ConfirmDialog.tsx
src/pages/AuthPage.tsx
src/pages/voter/Nominations.tsx  VoteCategory.tsx  VoteDone.tsx  AllDone.tsx  VotingClosed.tsx
src/pages/admin/AdminLayout.tsx  Results.tsx  Categories.tsx  Athletes.tsx  Votes.tsx
e2e/mobile.spec.ts                                 Playwright 360px overflow check
```

---

### Task 1: Scaffold, design system and git

**Files:**
- Create: everything in the root config, `src/main.tsx`, `src/App.tsx` (placeholder routes), `src/styles.css`, `src/components/{Statuette,GalaShell,Button}.tsx`, `src/components/Statuette.test.tsx`, `.gitignore`, `.env.example`

**Interfaces:**
- Produces: `<GalaShell>{children}</GalaShell>` (full-height gala background, safe-area padding, max-width 480px centered). `<Button variant="white"|"gold"|"ghost" disabled? onClick? type?>`. `<Statuette size?: number>` (renders `role="img"` `aria-label="Estatuilla Poli Oscar"`). Tailwind theme colors `verde-900/700/500`, `dorado`. Fonts via `font-display` (Playfair) and `font-sans` (Inter).

- [ ] **Step 1:** `git init -b main` in the project root. Scaffold with `npm create vite@latest . -- --template react-ts`. Install `react-router@7 @supabase/supabase-js tailwindcss @tailwindcss/vite` and dev `vitest jsdom @testing-library/react @testing-library/jest-dom`. Add the `"test": "vitest run"` script. `.gitignore` adds `.env`, `.superpowers/`, `supabase/.temp`. `.env.example` has `VITE_SUPABASE_URL=` and `VITE_SUPABASE_ANON_KEY=`.
- [ ] **Step 2: Write the failing test** `src/components/Statuette.test.tsx`: renders `<Statuette />` and expects `getByRole('img', { name: 'Estatuilla Poli Oscar' })`.
- [ ] **Step 3:** Run `npm test` → FAIL (module not found).
- [ ] **Step 4:** Implement the tokens in `styles.css` (`@import "tailwindcss"; @theme { --color-verde-900: #03200f; … }`), the Google Fonts link in `index.html` (Playfair Display 700/900 + italic, Inter 400/600/800), `viewport-fit=cover`, and the three components. The gala background and statuette shape come from the reference mockup.
- [ ] **Step 5:** `npm test` → PASS. `npm run build` → no errors.
- [ ] **Step 6:** Commit `chore: scaffold vite react app with gala design system`.

---

### Task 2: Database schema

**Files:**
- Create: `supabase/config.toml` (via `npx supabase init`), `supabase/migrations/20261205000001_schema.sql`, `supabase/tests/01_schema.test.sql`, `supabase/seed.sql`

**Interfaces:**
- Produces tables (all `id uuid primary key default gen_random_uuid()` unless noted):
  - `profiles(id uuid pk references auth.users on delete cascade, name text not null, email text not null, role text not null default 'voter' check (role in ('voter','admin')), created_at timestamptz default now())`
  - `categories(id, name text not null, team text not null check (team in ('femenino','masculino')), sort_order int not null default 0, created_at)`
  - `athletes(id, name text not null, created_at)`
  - `nominations(category_id uuid references categories on delete cascade, athlete_id uuid references athletes on delete cascade, primary key (category_id, athlete_id))`
  - `votes(id, voter_id uuid not null references profiles on delete cascade, category_id uuid not null, athlete_id uuid not null, created_at, unique (voter_id, category_id), foreign key (category_id, athlete_id) references nominations on delete cascade)`
  - `settings(id int primary key check (id = 1), voting_open boolean not null default true)`, seeded with one row.
  - Trigger `on_auth_user_created` after insert on `auth.users` → `handle_new_user()` (security definer) inserts into `profiles` with `name = coalesce(new.raw_user_meta_data->>'name', '')` and `email = new.email`.

- [ ] **Step 1:** Ask the user to open Docker Desktop. Run `npx supabase init`, then `npx supabase start`. Expected: it prints the API URL and anon key. Copy them into `.env`. In `config.toml` set `[auth.email] enable_confirmations = false`.
- [ ] **Step 2: Write the failing test** `01_schema.test.sql` (pgTAP, `begin; select plan(n); … select * from finish(); rollback;`):
  - `has_table` for the 6 tables.
  - Inserting into `auth.users(id, email, raw_user_meta_data)` with `{"name":"Andrés"}` creates a `profiles` row with name `'Andrés'` and role `'voter'`.
  - `throws_ok` with code `23505` on a second vote by the same voter in the same category.
  - `throws_ok` with code `23503` on a vote for an athlete not nominated in that category.
  - `throws_ok` with code `23514` on `team = 'mixto'`.
  - Deleting a nomination deletes its votes (`is(count, 0)`).
- [ ] **Step 3:** `npx supabase test db` → FAIL (tables don't exist).
- [ ] **Step 4:** Write the migration. `seed.sql`: 2 categories per team, 4 athletes, nominations (local dev only).
- [ ] **Step 5:** `npx supabase db reset && npx supabase test db` → all PASS.
- [ ] **Step 6:** Commit `feat(db): schema for categories, athletes, nominations, votes, settings`.

---

### Task 3: Database security (RLS and admin RPCs)

**Files:**
- Create: `supabase/migrations/20261205000002_security.sql`, `supabase/tests/02_security.test.sql`

**Interfaces:**
- Produces:
  - `is_admin() returns boolean`: security definer, stable, `exists(select 1 from profiles where id = auth.uid() and role = 'admin')`.
  - RLS enabled on all 6 tables. Policies:
    - profiles: select own or `is_admin()`, no insert/update/delete from the client.
    - categories, athletes, nominations: select for `authenticated`, insert/update/delete `is_admin()`.
    - settings: select for `authenticated`, update `is_admin()`.
    - votes: insert `with check (voter_id = auth.uid() and not is_admin() and (select voting_open from settings where id = 1))`; select own or `is_admin()`; delete `is_admin()`; no update.
  - `admin_results() returns table(category_id uuid, category_name text, team text, sort_order int, athlete_id uuid, athlete_name text, votes bigint)`: security definer. Raises `'forbidden'` (errcode `42501`) if not `is_admin()`. Every nomination with its vote count, zeros included.
  - `admin_votes() returns table(vote_id uuid, voter_id uuid, voter_name text, voter_email text, category_name text, team text, athlete_name text, created_at timestamptz)`: same admin guard, ordered by `created_at desc`.
  - `admin_delete_user(target uuid) returns void`: same guard, `delete from auth.users where id = target`. Refuses `target = auth.uid()`.
  - `revoke execute … from anon` on the three RPCs.

- [ ] **Step 1: Write the failing test** `02_security.test.sql`. Helper pattern to act as a user: `select set_config('request.jwt.claims', json_build_object('sub', <uuid>, 'role','authenticated')::text, true); set local role authenticated;` (`reset role` between actors). Fixtures: voter A, voter B, admin (profile updated to `'admin'` as postgres), 1 category with 2 nominees. Assertions:
  - Voter A inserts own vote → `lives_ok`. Voter A inserts with `voter_id = B` → `throws_ok '42501'`.
  - Voter A selects votes → sees 1 (own only). Voter B sees 0.
  - Voter A updates own vote → 0 rows changed (`is` on vote athlete unchanged).
  - Voter A inserts a category → `throws_ok '42501'`. Voter A `update profiles set role='admin'` → role is still `'voter'`.
  - Voter A calls `admin_results()` → `throws_ok '42501'`.
  - Admin inserts a vote → `throws_ok '42501'`.
  - Admin sets `voting_open = false` → voter B inserts → `throws_ok '42501'`.
  - Admin `admin_results()` → returns 2 rows, one with `votes = 1` and one with `0`.
  - Admin deletes voter A's vote → voter A can insert again in that category (`lives_ok`, with voting reopened).
  - Admin `admin_delete_user(A)` → `profiles` and `votes` of A gone. `admin_delete_user(admin)` → throws.
- [ ] **Step 2:** `npx supabase test db` → FAIL.
- [ ] **Step 3:** Write the migration.
- [ ] **Step 4:** `npx supabase db reset && npx supabase test db` → all PASS (01 and 02).
- [ ] **Step 5:** Commit `feat(db): row level security and admin rpcs`.

---

### Task 4: Pure logic (ballot, results, validation, errors)

**Files:**
- Create: `src/lib/types.ts`, `src/lib/{ballot,results,validation,errors}.ts` and their `.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  - `type Team = 'femenino' | 'masculino'`, `type Role = 'voter' | 'admin'`
  - `Profile { id: string; name: string; email: string; role: Role }`
  - `Category { id: string; name: string; team: Team; sort_order: number }`
  - `Athlete { id: string; name: string }`
  - `Nomination { category_id: string; athlete_id: string }`
  - `MyVote { category_id: string; athlete_id: string }`
  - `BallotCategory extends Category { nominees: Athlete[]; votedAthleteId: string | null }`
  - `ResultRow` = the `admin_results` columns (`votes: number`)
  - `CategoryResult { category_id; name; team; sort_order; total: number; nominees: { athlete_id: string; name: string; votes: number }[]; winners: string[] }`
- `buildBallot(categories, nominations, athletes, myVotes): BallotCategory[]`: drops categories with no nominees, sorts by `sort_order` then `name` (`localeCompare 'es'`), nominees sorted by name.
- `teamProgress(ballot, team): { done: number; total: number }`
- `nextPending(ballot, preferredTeam: Team): BallotCategory | null`: first pending in `preferredTeam`, else first pending in the other team, else `null`.
- `rankResults(rows: ResultRow[]): CategoryResult[]`: grouped by category, categories sorted by team (`femenino` first), then `sort_order`. Nominees sorted by votes desc then name. `winners` = all ids with the max votes if max > 0, else `[]`.
- `validateRegister({ name, email, password, confirm }): string | null`
- `authErrorMessage(err: { message?: string; code?: string }): string`, `voteErrorMessage(err: { code?: string }): { kind: 'already' | 'closed' | 'unknown'; message: string }`

- [ ] **Step 1: Write the failing tests:**
  - `ballot.test.ts`: a category with no nominations is excluded. `votedAthleteId` is set from `myVotes`. A vote for a removed nominee (not in nominations) → category pending (`votedAthleteId === null`). `teamProgress` with 3 masculino (2 voted) → `{done:2,total:3}`. `nextPending(ballot,'masculino')` returns the first pending masculino. With all masculino voted it returns the first pending femenino. With everything voted → `null`.
  - `results.test.ts`: zero-vote nominees are kept. A tie of 5–5 → `winners` has both ids. All zeros → `winners` is `[]`. `total` is the sum.
  - `validation.test.ts`: empty name (`'  '`) → `'Escribe tu nombre'`. Bad email → `'Ese correo no se ve bien'`. Password `'12345'` → `'La contraseña debe tener mínimo 6 caracteres'`. Passwords that don't match → `'Las contraseñas no coinciden'`. Valid → `null`.
  - `errors.test.ts`: `authErrorMessage({message:'User already registered'})` → `'Ese correo ya está registrado. Inicia sesión.'`. `{message:'Invalid login credentials'}` → `'Correo o contraseña incorrectos'`. Unknown → `'Algo salió mal, intenta otra vez'`. `voteErrorMessage({code:'23505'}).kind === 'already'`. `{code:'42501'}` → `'closed'`. Other codes → `'unknown'`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: ballot, results, validation and error helpers`.

---

### Task 5: Supabase client, auth and role routing

**Files:**
- Create: `src/lib/supabase.ts`, `src/lib/api.ts` (auth + settings part), `src/auth/AuthProvider.tsx`, `src/pages/AuthPage.tsx`, `src/pages/AuthPage.test.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Consumes: `validateRegister`, `authErrorMessage`, `Profile`.
- Produces:
  - `supabase` client, created from `import.meta.env.VITE_SUPABASE_URL/ANON_KEY`.
  - `api.signUp(name, email, password)` (passes `options.data.name`), `api.signIn(email, password)`, `api.signOut()`, `api.getMyProfile(): Promise<Profile>`, `api.getVotingOpen(): Promise<boolean>`.
  - `useAuth(): { session; profile: Profile | null; loading: boolean; refreshProfile(): Promise<void> }`
  - Routes: `/entrar` (AuthPage). `/` → voter area (guard: logged in and `role === 'voter'`). `/admin/*` → admin area (guard: `role === 'admin'`). Logged-in users are redirected by role, logged-out users to `/entrar`.
- [ ] **Step 1: Write the failing test** `AuthPage.test.tsx` (mock `api`): in register mode, mismatched passwords show `'Las contraseñas no coinciden'` and `api.signUp` is not called. Valid data calls `api.signUp('Andrés','a@b.co','123456')`. A toggle switches to login mode with only the email and password fields.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement following screen 1 of the mockup: title "Los Poli *Oscars*", statuette, button "Entrar a la gala", `autocomplete` attributes, the submit button disabled while sending.
- [ ] **Step 4:** `npm test` → PASS. Manual check with `npm run dev` against the local Supabase: register → lands on `/`. In Studio (`http://localhost:54323`) set your role to admin → reload lands on `/admin`.
- [ ] **Step 5:** Commit `feat: auth screen and role-based routing`.

---

### Task 6: Voter flow

**Files:**
- Create: `src/pages/voter/{Nominations,VoteCategory,VoteDone,AllDone,VotingClosed}.tsx`, `src/components/Confetti.tsx`, `src/pages/voter/VoteCategory.test.tsx`
- Modify: `src/lib/api.ts`, `src/App.tsx`

**Interfaces:**
- Consumes: `buildBallot`, `teamProgress`, `nextPending`, `voteErrorMessage`, `useAuth`, `api.getVotingOpen`.
- Produces: `api.getBallotData(): Promise<{ categories; nominations; athletes; myVotes }>` (4 selects in parallel), `api.castVote(categoryId, athleteId): Promise<void>` (inserts with `voter_id = session.user.id`, throws the Supabase error). Routes `/` (Nominations), `/votar/:categoryId`, `/votado/:categoryId`, `/listo`, plus `VotingClosed` rendered by the voter layout when `getVotingOpen()` is false.
- [ ] **Step 1: Write the failing test** `VoteCategory.test.tsx` (mock `api`): "Confirmar mi voto" is disabled until a nominee is selected. On click it calls `castVote` once even when clicked twice quickly. When `castVote` rejects with `{code:'23505'}` it navigates to `/votado/:id`, not to an error. When it rejects with `{code:'42501'}` it shows the closed message `'Las votaciones cerraron, nos vemos en la gala 🏆'`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement screens 2–4 of the mockup: Masculino/Femenino tabs with `done/total`, "✓ Votado"/"Votar" states, "Seguir votando" → `nextPending`, a progress bar, "Y la nominación es para…", a fixed bottom button with safe-area padding and the list padded so it is never covered, the note "Una vez confirmado no se puede cambiar", gold confetti, "La Academia del Poli agradece tu participación…", and `/listo` when `nextPending` is `null`. Logout lives in the header.
- [ ] **Step 4:** `npm test` → PASS. Manual check against the seed: vote everything in both teams. Close voting in Studio → reload shows VotingClosed.
- [ ] **Step 5:** Commit `feat: voter flow with gala screens`.

---

### Task 7: Admin results and voting switch

**Files:**
- Create: `src/pages/admin/{AdminLayout,Results}.tsx`, `src/pages/admin/Results.test.tsx`
- Modify: `src/lib/api.ts`, `src/App.tsx`

**Interfaces:**
- Consumes: `rankResults`.
- Produces: `api.getResults(): Promise<ResultRow[]>` (rpc `admin_results`), `api.setVotingOpen(open: boolean)`. `AdminLayout` with tabs Resultados / Categorías / Jugadores / Votos (routes `/admin`, `/admin/categorias`, `/admin/jugadores`, `/admin/votos`) and a logout button.
- [ ] **Step 1: Write the failing test** `Results.test.tsx` (mock `api`): with a 5–5 tie both names show 🏆 and the label "Empate". Toggling the switch calls `setVotingOpen(false)` and the label changes to "Votaciones cerradas".
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement following screen 5 of the mockup: grouped by team, bars proportional to the category's top votes, total votes per category, the switch at the top, and a "Actualizar" button to refetch.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: admin results and voting switch`.

---

### Task 8: Admin categories, nominees and athletes

**Files:**
- Create: `src/pages/admin/{Categories,Athletes}.tsx`, `src/components/ConfirmDialog.tsx`, `src/pages/admin/Categories.test.tsx`
- Modify: `src/lib/api.ts`

**Interfaces:**
- Produces: `api.listCategories()`, `api.saveCategory({ id?, name, team, sort_order })`, `api.deleteCategory(id)`, `api.listAthletes()`, `api.saveAthlete({ id?, name })`, `api.deleteAthlete(id)`, `api.listNominations()`, `api.setNominees(categoryId, athleteIds: string[])` (deletes the removed ones, inserts the added ones). `<ConfirmDialog open title message confirmLabel onConfirm onCancel>`.
- [ ] **Step 1: Write the failing test** `Categories.test.tsx` (mock `api`): creating a category with an empty name doesn't call `saveCategory`. Deleting asks for confirmation with the text `'Se borrarán también sus nominaciones y votos'` and calls `deleteCategory` only after confirming. Checking 2 athletes and saving calls `setNominees(id, [a, b])`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement: category list filterable by team, a form (name, team segmented control, order), a nominees sheet with athlete checkboxes. Athletes: add by name, edit inline, delete with a confirmation that warns votes will be lost. Empty states: "Aún no hay categorías. Crea la primera 🎬".
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: admin management of categories, nominees and athletes`.

---

### Task 9: Admin votes moderation

**Files:**
- Create: `src/pages/admin/Votes.tsx`, `src/pages/admin/Votes.test.tsx`
- Modify: `src/lib/api.ts`

**Interfaces:**
- Produces: `api.getAllVotes()` (rpc `admin_votes`), `api.deleteVote(voteId)`, `api.deleteUser(userId)` (rpc `admin_delete_user`).
- [ ] **Step 1: Write the failing test** `Votes.test.tsx` (mock `api`): typing in the search box filters by voter name or email (case-insensitive). "Borrar voto" calls `deleteVote` after confirming. "Borrar cuenta" confirms with `'Se borrará la cuenta de {name} y todos sus votos'` and calls `deleteUser`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement as mobile cards (voter name and email, category · team, → athlete, date), a search box and a category filter.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: admin vote moderation`.

---

### Task 10: Mobile check, README and deploy

**Files:**
- Create: `e2e/mobile.spec.ts`, `playwright.config.ts`, `README.md`

- [ ] **Step 1: Write the test** `e2e/mobile.spec.ts`: viewport 360×740, opens `/entrar` (the dev server, with the local Supabase running and a logged-in voter from the seed via `storageState` or a login helper). Asserts `document.documentElement.scrollWidth <= 360` on `/entrar`, `/` and `/votar/<a seed category>`. On `/votar/…` with a seed category that has a 40-character nominee name, the last nominee's bounding box does not overlap the confirm button after scrolling to the bottom.
- [ ] **Step 2:** Install `@playwright/test`, then run `npx playwright test`. Fix any overflow. PASS.
- [ ] **Step 3:** README in Spanish: create a Supabase project, turn email confirmations off (Auth → Providers → Email), `npx supabase link` + `npx supabase db push`, create the admin account by registering and then `update profiles set role='admin' where email='…'` in the SQL editor, reset a password from Authentication → Users, deploy on Vercel (import the repo, set the env vars `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, SPA rewrite via `vercel.json` `{"rewrites":[{"source":"/(.*)","destination":"/"}]}`).
- [ ] **Step 4:** Create `vercel.json`. Final verification: `npm test`, `npx supabase test db`, `npm run build` all pass.
- [ ] **Step 5:** Commit `docs: readme with supabase and vercel setup; mobile overflow check`.

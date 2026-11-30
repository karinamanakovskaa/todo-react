# Todo List — React + TypeScript + Supabase

A todo list app with user accounts. Each user sees and manages only their own tasks.

**Live demo:** https://todo-react-six-teal.vercel.app

## Features

- Sign up, log in and log out (Supabase Auth)
- Add tasks with a priority (low / medium / high)
- Mark tasks as done, edit and delete them
- Filters: All / Active / Done
- Tasks sorted by priority, with colored priority badges
- "Tasks left" counter
- Each user sees only their own tasks, enforced in the database with Row Level Security (RLS)

## Tech stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** Supabase (PostgreSQL, Auth, Row Level Security)
- **Database migrations:** Supabase CLI
- **Hosting:** Vercel (auto-deploys on every push to `main`)

## Project structure

```
src/
  App.tsx          — checks the session: shows LoginForm or TodoList
  LoginForm.tsx    — sign up / log in form
  TodoList.tsx     — the todo list (load, add, toggle, edit, delete, filters)
  supabase.ts      — Supabase client
supabase/
  migrations/      — database schema changes, applied in order
```

## Run locally

1. Install dependencies:
   ```
   npm install
   ```
2. Create a `.env.local` file in the project root with your Supabase project values:
   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
3. Start the dev server:
   ```
   npm run dev
   ```
   The app runs at http://localhost:5173

## Database migrations

The database schema is stored as SQL migrations in `supabase/migrations/`:

1. `init_todos` — `todos` table, permissions and RLS policies
2. `add_priority` — `priority` column (low / medium / high)
3. `add_todos_user_id_index` — index on `user_id`

To apply them to a Supabase project:
```
npx supabase login
npx supabase link --project-ref your-project-ref
npx supabase db push --remote
```

To check which migrations are applied:
```
npx supabase migration list --remote
```
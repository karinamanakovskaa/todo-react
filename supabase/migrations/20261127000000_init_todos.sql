-- Таблица задач
create table public.todos (
  id bigint generated always as identity primary key,
  title text not null,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade
);

-- Права: только вошедшие пользователи
revoke all on public.todos from anon;
grant select, insert, update, delete on public.todos to authenticated;

-- RLS: каждый работает только со своими задачами
alter table public.todos enable row level security;

create policy "users can view own todos"
on public.todos for select to authenticated
using (auth.uid() = user_id);

create policy "users can add own todos"
on public.todos for insert to authenticated
with check (auth.uid() = user_id);

create policy "users can update own todos"
on public.todos for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "users can delete own todos"
on public.todos for delete to authenticated
using (auth.uid() = user_id);
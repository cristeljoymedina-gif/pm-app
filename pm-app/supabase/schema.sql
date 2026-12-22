create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (trim(name) <> ''),
  description text not null default '',
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  project_id uuid not null,
  title text not null check (trim(title) <> ''),
  description text not null default '',
  priority text not null default 'Medium' check (priority in ('Low','Medium','High')),
  status text not null default 'Pending' check (status in ('Pending','In Progress','Completed')),
  deadline date not null,
  created_at timestamptz not null default now(),
  -- a task can only belong to a project owned by the same user
  foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade
);
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
create policy "own projects" on public.projects for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own tasks" on public.tasks for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.projects, public.tasks to authenticated;

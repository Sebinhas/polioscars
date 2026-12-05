-- Poli Oscars: esquema base

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null default '',
  role text not null default 'voter' check (role in ('voter', 'admin')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  team text not null check (team in ('femenino', 'masculino')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.athletes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

create table public.nominations (
  category_id uuid not null references public.categories (id) on delete cascade,
  athlete_id uuid not null references public.athletes (id) on delete cascade,
  primary key (category_id, athlete_id)
);

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  voter_id uuid not null references public.profiles (id) on delete cascade,
  category_id uuid not null,
  athlete_id uuid not null,
  created_at timestamptz not null default now(),
  unique (voter_id, category_id),
  foreign key (category_id, athlete_id) references public.nominations (category_id, athlete_id) on delete cascade
);
create index votes_category_idx on public.votes (category_id);

create table public.settings (
  id int primary key check (id = 1),
  voting_open boolean not null default true
);
insert into public.settings (id, voting_open) values (1, true);

-- Perfil automático al registrarse
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(trim(new.raw_user_meta_data ->> 'name'), ''), coalesce(new.email, ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

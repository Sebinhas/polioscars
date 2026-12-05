-- Poli Oscars: seguridad (RLS + funciones de admin)

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.voting_open()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select voting_open from public.settings where id = 1), false);
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.athletes enable row level security;
alter table public.nominations enable row level security;
alter table public.votes enable row level security;
alter table public.settings enable row level security;

-- profiles: solo lectura (propio o admin). Sin escrituras desde el cliente.
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

-- catálogos: todos los autenticados leen, solo admin escribe
create policy categories_select on public.categories for select to authenticated using (true);
create policy categories_admin_ins on public.categories for insert to authenticated with check ((select public.is_admin()));
create policy categories_admin_upd on public.categories for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy categories_admin_del on public.categories for delete to authenticated using ((select public.is_admin()));

create policy athletes_select on public.athletes for select to authenticated using (true);
create policy athletes_admin_ins on public.athletes for insert to authenticated with check ((select public.is_admin()));
create policy athletes_admin_upd on public.athletes for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy athletes_admin_del on public.athletes for delete to authenticated using ((select public.is_admin()));

create policy nominations_select on public.nominations for select to authenticated using (true);
create policy nominations_admin_ins on public.nominations for insert to authenticated with check ((select public.is_admin()));
create policy nominations_admin_del on public.nominations for delete to authenticated using ((select public.is_admin()));

create policy settings_select on public.settings for select to authenticated using (true);
create policy settings_admin_upd on public.settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- votos: el votante inserta el suyo (si no es admin y la votación está abierta), lee los suyos.
create policy votes_insert on public.votes for insert to authenticated
  with check (
    voter_id = (select auth.uid())
    and not (select public.is_admin())
    and (select public.voting_open())
  );
create policy votes_select on public.votes for select to authenticated
  using (voter_id = (select auth.uid()) or (select public.is_admin()));
create policy votes_admin_del on public.votes for delete to authenticated
  using ((select public.is_admin()));

-- privilegios: anon no toca nada
revoke all on public.profiles, public.categories, public.athletes, public.nominations, public.votes, public.settings from anon;
revoke insert, update, delete on public.profiles from authenticated;
revoke update on public.votes from authenticated;

-- ===== RPCs de admin =====
create function public.admin_results()
returns table (category_id uuid, category_name text, team text, sort_order int, athlete_id uuid, athlete_name text, votes bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select c.id, c.name, c.team, c.sort_order, a.id, a.name, count(v.id)
    from public.nominations n
    join public.categories c on c.id = n.category_id
    join public.athletes a on a.id = n.athlete_id
    left join public.votes v on v.category_id = n.category_id and v.athlete_id = n.athlete_id
    group by c.id, c.name, c.team, c.sort_order, a.id, a.name;
end;
$$;

create function public.admin_votes()
returns table (vote_id uuid, voter_id uuid, voter_name text, voter_email text, category_name text, team text, athlete_name text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select v.id, p.id, p.name, p.email, c.name, c.team, a.name, v.created_at
    from public.votes v
    join public.profiles p on p.id = v.voter_id
    join public.categories c on c.id = v.category_id
    join public.athletes a on a.id = v.athlete_id
    order by v.created_at desc;
end;
$$;

create function public.admin_delete_user(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if target = auth.uid() then
    raise exception 'No puedes borrar tu propia cuenta';
  end if;
  delete from auth.users where id = target;
end;
$$;

revoke execute on function public.admin_results(), public.admin_votes(), public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_results(), public.admin_votes(), public.admin_delete_user(uuid) to authenticated;

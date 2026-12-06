begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

select has_table('public', 'profiles', 'profiles exists');
select has_table('public', 'categories', 'categories exists');
select has_table('public', 'athletes', 'athletes exists');
select has_table('public', 'nominations', 'nominations exists');
select has_table('public', 'votes', 'votes exists');
select has_table('public', 'settings', 'settings exists');
select col_default_is('public', 'categories', 'description', ''::text, 'categories.description defaults to empty');

-- fixtures
insert into auth.users (id, email, raw_user_meta_data)
values ('11111111-1111-1111-1111-111111111111', 'andres@correo.co', '{"name":"Andrés"}'),
       ('22222222-2222-2222-2222-222222222222', 'otro@correo.co', '{"name":"Otro"}');

select results_eq(
  $$ select name, email, role from public.profiles where id = '11111111-1111-1111-1111-111111111111' $$,
  $$ values ('Andrés'::text, 'andres@correo.co'::text, 'voter'::text) $$,
  'signup trigger creates a voter profile with the name from metadata'
);

insert into public.categories (id, name, team) values
  ('c0000000-0000-0000-0000-000000000001', 'El que más alega', 'masculino');
insert into public.athletes (id, name) values
  ('a0000000-0000-0000-0000-000000000001', 'Sebas'),
  ('a0000000-0000-0000-0000-000000000002', 'Mateo');
insert into public.nominations (category_id, athlete_id) values
  ('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001');
insert into public.votes (voter_id, category_id, athlete_id) values
  ('11111111-1111-1111-1111-111111111111', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001');

select throws_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id) values
     ('11111111-1111-1111-1111-111111111111', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001') $$,
  '23505', null, 'second vote in the same category is rejected'
);

select throws_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id) values
     ('22222222-2222-2222-2222-222222222222', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002') $$,
  '23503', null, 'vote for a non-nominated athlete is rejected'
);

select throws_ok(
  $$ insert into public.categories (name, team) values ('X', 'mixto') $$,
  '23514', null, 'team must be femenino or masculino'
);

delete from public.nominations where category_id = 'c0000000-0000-0000-0000-000000000001';
select is(
  (select count(*)::int from public.votes where category_id = 'c0000000-0000-0000-0000-000000000001'),
  0,
  'deleting a nomination cascades to its votes'
);

select * from finish();
rollback;

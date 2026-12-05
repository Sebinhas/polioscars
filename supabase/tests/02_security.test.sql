begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

-- ===== fixtures (as postgres) =====
insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'a@correo.co', '{"name":"Voter A"}'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'b@correo.co', '{"name":"Voter B"}'),
  ('dddddddd-0000-0000-0000-000000000009', 'admin@correo.co', '{"name":"Admin"}');
update public.profiles set role = 'admin' where id = 'dddddddd-0000-0000-0000-000000000009';

insert into public.categories (id, name, team) values ('c0000000-0000-0000-0000-000000000001', 'El que más alega', 'masculino');
insert into public.athletes (id, name) values
  ('a0000000-0000-0000-0000-000000000001', 'Sebas'),
  ('a0000000-0000-0000-0000-000000000002', 'Mateo');
insert into public.nominations (category_id, athlete_id) values
  ('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001'),
  ('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002');

create function pg_temp.act_as(uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
$$;

-- ===== voter A =====
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000001');
set local role authenticated;

select lives_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id) values
     ('aaaaaaaa-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001') $$,
  'voter can cast own vote');

select throws_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id) values
     ('bbbbbbbb-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001') $$,
  '42501', null, 'voter cannot vote as someone else');

select is((select count(*)::int from public.votes), 1, 'voter sees own votes');

select throws_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id, created_at) values
     ('aaaaaaaa-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', '2020-01-01') $$,
  '42501', null, 'voter cannot backdate a vote');

select throws_ok($$ update public.votes set athlete_id = 'a0000000-0000-0000-0000-000000000002' $$, '42501', null, 'voter cannot change a vote');

select throws_ok($$ insert into public.categories (name, team) values ('Hack', 'femenino') $$, '42501', null, 'voter cannot create categories');
select throws_ok($$ insert into public.athletes (name) values ('Hack') $$, '42501', null, 'voter cannot create athletes');

select throws_ok($$ update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-0000-0000-000000000001' $$, '42501', null, 'voter cannot promote self');
update public.settings set voting_open = false;
reset role;
select is((select voting_open from public.settings), true, 'voter cannot close voting');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000001');
set local role authenticated;

select is((select count(*)::int from public.profiles), 1, 'voter sees only own profile');
select throws_ok($$ select * from public.admin_results() $$, '42501', null, 'voter cannot read results');
select throws_ok($$ select * from public.admin_votes() $$, '42501', null, 'voter cannot list all votes');

-- ===== voter B =====
reset role;
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000002');
set local role authenticated;
select is((select count(*)::int from public.votes), 0, 'voter does not see others votes');

-- ===== admin =====
reset role;
select pg_temp.act_as('dddddddd-0000-0000-0000-000000000009');
set local role authenticated;

select throws_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id) values
     ('dddddddd-0000-0000-0000-000000000009', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001') $$,
  '42501', null, 'admin cannot vote');

select results_eq(
  $$ select athlete_name, votes::int from public.admin_results() where category_id = 'c0000000-0000-0000-0000-000000000001' order by athlete_name $$,
  $$ values ('Mateo'::text, 0), ('Sebas'::text, 1) $$,
  'admin_results includes zero-vote nominees');

select is((select count(*)::int from public.admin_votes() where voter_id = 'aaaaaaaa-0000-0000-0000-000000000001'), 1, 'admin lists other voters votes');

update public.settings set voting_open = false;

-- B tries while closed
reset role;
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id) values
     ('bbbbbbbb-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001') $$,
  '42501', null, 'nobody can vote while voting is closed');

-- admin reopens and deletes A's vote
reset role;
select pg_temp.act_as('dddddddd-0000-0000-0000-000000000009');
set local role authenticated;
update public.settings set voting_open = true;
delete from public.votes where voter_id = 'aaaaaaaa-0000-0000-0000-000000000001';

reset role;
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000001');
set local role authenticated;
select lives_ok(
  $$ insert into public.votes (voter_id, category_id, athlete_id) values
     ('aaaaaaaa-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002') $$,
  'after admin deletes a vote the voter can vote again');

-- admin deletes account A
reset role;
select pg_temp.act_as('dddddddd-0000-0000-0000-000000000009');
set local role authenticated;
select lives_ok($$ select public.admin_delete_user('aaaaaaaa-0000-0000-0000-000000000001') $$, 'admin deletes an account');
select throws_ok($$ select public.admin_delete_user('dddddddd-0000-0000-0000-000000000009') $$, 'P0001', null, 'admin cannot delete own account');

reset role;
select is(
  (select count(*)::int from public.votes where voter_id = 'aaaaaaaa-0000-0000-0000-000000000001')
    + (select count(*)::int from public.profiles where id = 'aaaaaaaa-0000-0000-0000-000000000001'),
  0, 'deleted account loses profile and votes');

select * from finish();
rollback;

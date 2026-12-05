-- Los votantes solo pueden enviar voter_id, category_id y athlete_id:
-- id y created_at los pone la base de datos (la fecha no se puede falsificar).
revoke insert on public.votes from authenticated;
grant insert (voter_id, category_id, athlete_id) on public.votes to authenticated;

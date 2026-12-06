-- Descripción opcional de cada categoría, para aclarar el premio al votar.
alter table public.categories
  add column description text not null default '' check (length(description) <= 300);

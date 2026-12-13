create table if not exists public.secrets (
  id         uuid primary key default gen_random_uuid(),
  donnees    text not null check (char_length(donnees) <= 60000),
  iv         text not null check (char_length(iv) = 16),
  expire_le  timestamptz not null,
  cree_le    timestamptz not null default now()
);

alter table public.secrets enable row level security;
revoke all on public.secrets from anon, authenticated;
grant select, insert, delete on public.secrets to service_role;

create or replace function public.creer_secret(p_donnees text, p_iv text, p_duree interval)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  nouvel_id uuid;
begin
  delete from public.secrets where expire_le < now();

  insert into public.secrets (donnees, iv, expire_le)
  values (p_donnees, p_iv, now() + p_duree)
  returning id into nouvel_id;

  return nouvel_id;
end;
$$;

create or replace function public.lire_secret(p_id uuid)
returns table (donnees text, iv text)
language sql
set search_path = ''
as $$
  delete from public.secrets s
  where s.id = p_id and s.expire_le > now()
  returning s.donnees, s.iv;
$$;

revoke execute on function public.creer_secret(text, text, interval) from public, anon, authenticated;
revoke execute on function public.lire_secret(uuid) from public, anon, authenticated;
grant execute on function public.creer_secret(text, text, interval) to service_role;
grant execute on function public.lire_secret(uuid) to service_role;

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'nettoyage-secrets-expires',
  '0 * * * *',
  $$ delete from public.secrets where expire_le < now() $$
);

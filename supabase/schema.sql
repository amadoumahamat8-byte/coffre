create table if not exists public.secrets (
  id         uuid primary key default gen_random_uuid(),
  donnees    text not null check (char_length(donnees) <= 60000),
  iv         text not null check (char_length(iv) = 16),
  expire_le  timestamptz not null,
  cree_le    timestamptz not null default now()
);

alter table public.secrets add column if not exists verif text check (verif is null or char_length(verif) = 64);
alter table public.secrets add column if not exists essais integer not null default 0;

alter table public.secrets enable row level security;
revoke all on public.secrets from anon, authenticated, service_role;

create table if not exists public.limites (
  cle       text primary key,
  debut     timestamptz not null default now(),
  compteur  integer not null default 1
);

alter table public.limites enable row level security;
revoke all on public.limites from anon, authenticated, service_role;

drop function if exists public.creer_secret(text, text, interval);
drop function if exists public.lire_secret(uuid);

create or replace function public.creer_secret(
  p_donnees text,
  p_iv text,
  p_duree interval,
  p_verif text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  nouvel_id uuid;
begin
  if p_duree > interval '7 days' or p_duree <= interval '0' then
    raise exception 'duree invalide';
  end if;

  insert into public.secrets (donnees, iv, expire_le, verif)
  values (
    p_donnees,
    p_iv,
    now() + p_duree,
    case when p_verif is null then null
         else encode(sha256(convert_to(p_verif, 'UTF8')), 'hex') end
  )
  returning id into nouvel_id;

  return nouvel_id;
end;
$$;

create or replace function public.lire_secret(p_id uuid, p_verif text default null)
returns table (statut text, donnees text, iv text, essais_restants integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.secrets%rowtype;
begin
  select * into s from public.secrets t
  where t.id = p_id and t.expire_le > now()
  for update;

  if not found then
    return;
  end if;

  if s.verif is not null and (
    p_verif is null
    or encode(sha256(convert_to(p_verif, 'UTF8')), 'hex') <> s.verif
  ) then
    if s.essais + 1 >= 5 then
      delete from public.secrets t where t.id = p_id;
      return query select 'detruit'::text, null::text, null::text, 0;
    else
      update public.secrets t set essais = t.essais + 1 where t.id = p_id;
      return query select 'refuse'::text, null::text, null::text, 4 - s.essais;
    end if;
    return;
  end if;

  delete from public.secrets t where t.id = p_id;
  return query select 'ok'::text, s.donnees, s.iv, null::integer;
end;
$$;

create or replace function public.verifier_limite(p_cle text, p_max integer, p_fenetre integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  total integer;
begin
  insert into public.limites as l (cle, debut, compteur)
  values (p_cle, now(), 1)
  on conflict (cle) do update set
    compteur = case when l.debut < now() - make_interval(secs => p_fenetre) then 1
                    else l.compteur + 1 end,
    debut    = case when l.debut < now() - make_interval(secs => p_fenetre) then now()
                    else l.debut end
  returning compteur into total;

  return total <= p_max;
end;
$$;

revoke execute on function public.creer_secret(text, text, interval, text) from public, anon, authenticated;
revoke execute on function public.lire_secret(uuid, text) from public, anon, authenticated;
revoke execute on function public.verifier_limite(text, integer, integer) from public, anon, authenticated;
grant execute on function public.creer_secret(text, text, interval, text) to service_role;
grant execute on function public.lire_secret(uuid, text) to service_role;
grant execute on function public.verifier_limite(text, integer, integer) to service_role;

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'nettoyage-secrets-expires',
  '0 * * * *',
  $$ delete from public.secrets where expire_le < now() $$
);

select cron.schedule(
  'nettoyage-limites',
  '30 * * * *',
  $$ delete from public.limites where debut < now() - interval '1 day' $$
);

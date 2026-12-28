create table if not exists public.user_integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider ~ '^[a-z][a-z0-9_-]{1,39}$'),
  external_account_id text,
  account_label text,
  scopes text[] not null default '{}',
  secret_id uuid,
  status text not null default 'connected' check (status in ('connected','expired','revoked')),
  connected_at timestamptz not null default now(),
  expires_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, provider, external_account_id)
);
create index if not exists user_integrations_user_id_idx on public.user_integrations(user_id);
alter table public.user_integrations enable row level security;
drop policy if exists "Users can view their integration metadata" on public.user_integrations;
create policy "Users can view their integration metadata" on public.user_integrations for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can delete their integration metadata" on public.user_integrations;
create policy "Users can delete their integration metadata" on public.user_integrations for delete to authenticated using ((select auth.uid()) = user_id);
revoke insert, update on public.user_integrations from anon, authenticated;
grant select, delete on public.user_integrations to authenticated;

create or replace function public.integration_store_connection(p_user_id uuid,p_provider text,p_account_label text,p_external_account_id text,p_scopes text[],p_token_payload jsonb,p_expires_at timestamptz default null)
returns uuid language plpgsql security definer set search_path = public, vault, pg_temp as $$
declare v_secret_id uuid; v_connection_id uuid; v_old_secret_id uuid;
begin
  if auth.role() <> 'service_role' then raise exception 'not_authorized'; end if;
  if p_user_id is null or p_token_payload is null or p_provider !~ '^[a-z][a-z0-9_-]{1,39}$' then raise exception 'invalid_connection_payload'; end if;
  select secret_id into v_old_secret_id from public.user_integrations where user_id=p_user_id and provider=p_provider and external_account_id is not distinct from p_external_account_id;
  v_secret_id := vault.create_secret(p_token_payload::text,'chayton_'||p_provider||'_'||p_user_id::text,'CHAYTON user integration credential');
  insert into public.user_integrations(user_id,provider,account_label,external_account_id,scopes,secret_id,status,expires_at,updated_at)
  values(p_user_id,p_provider,p_account_label,p_external_account_id,coalesce(p_scopes,'{}'),' '::uuid,'connected',p_expires_at,now())
  on conflict(user_id,provider,external_account_id) do update set account_label=excluded.account_label,scopes=excluded.scopes,secret_id=v_secret_id,status='connected',expires_at=excluded.expires_at,updated_at=now()
  returning id into v_connection_id;
  update public.user_integrations set secret_id=v_secret_id where id=v_connection_id;
  if v_old_secret_id is not null and v_old_secret_id<>v_secret_id then delete from vault.secrets where id=v_old_secret_id; end if;
  return v_connection_id;
end; $$;

create or replace function public.integration_get_connection_secret(p_user_id uuid,p_provider text)
returns table(connection_id uuid,external_account_id text,account_label text,scopes text[],token_payload jsonb,expires_at timestamptz)
language plpgsql security definer set search_path=public,vault,pg_temp as $$
begin
 if auth.role()<>'service_role' then raise exception 'not_authorized'; end if;
 return query select i.id,i.external_account_id,i.account_label,i.scopes,(v.decrypted_secret)::jsonb,i.expires_at from public.user_integrations i join vault.decrypted_secrets v on v.id=i.secret_id where i.user_id=p_user_id and i.provider=p_provider and i.status='connected' order by i.connected_at desc limit 1;
end; $$;

create or replace function public.integration_remove_connection(p_user_id uuid,p_provider text)
returns boolean language plpgsql security definer set search_path=public,vault,pg_temp as $$
declare v_secret_id uuid;
begin
 if auth.role()<>'service_role' then raise exception 'not_authorized'; end if;
 select secret_id into v_secret_id from public.user_integrations where user_id=p_user_id and provider=p_provider;
 delete from public.user_integrations where user_id=p_user_id and provider=p_provider;
 if v_secret_id is not null then delete from vault.secrets where id=v_secret_id; end if;
 return true;
end; $$;

revoke all on function public.integration_store_connection(uuid,text,text,text,text[],jsonb,timestamptz) from public,anon,authenticated;
revoke all on function public.integration_get_connection_secret(uuid,text) from public,anon,authenticated;
revoke all on function public.integration_remove_connection(uuid,text) from public,anon,authenticated;
grant execute on function public.integration_store_connection(uuid,text,text,text,text[],jsonb,timestamptz) to service_role;
grant execute on function public.integration_get_connection_secret(uuid,text) to service_role;
grant execute on function public.integration_remove_connection(uuid,text) to service_role;

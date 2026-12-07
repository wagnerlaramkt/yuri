-- =============================================================================
-- CONVITE DIGITAL — ANIVERSÁRIO DO YURI
-- Schema do Supabase (PostgreSQL + RLS + RPC segura para RSVP)
-- Execute este script no SQL Editor do seu projeto Supabase.
-- =============================================================================

create extension if not exists pgcrypto;

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) >= 2 and char_length(full_name) <= 120),
  normalized_name text generated always as (
    lower(regexp_replace(trim(full_name), '\s+', ' ', 'g'))
  ) stored,
  attending boolean not null,
  companions integer not null default 0 check (companions >= 0 and companions <= 20),
  children_count integer not null default 0 check (children_count >= 0 and children_count <= 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.rsvps
  add column if not exists children_count integer not null default 0 check (children_count >= 0 and children_count <= 20);

create unique index if not exists rsvps_normalized_name_uidx
  on public.rsvps (normalized_name);

-- Trigger para atualizar updated_at automaticamente
create or replace function public.set_rsvps_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_rsvps_updated_at on public.rsvps;
create trigger trg_rsvps_updated_at
  before update on public.rsvps
  for each row
  execute function public.set_rsvps_updated_at();

-- =============================================================================
-- SEGURANÇA (ROW LEVEL SECURITY)
-- Convidados anônimos NÃO podem ler a lista de outros convidados.
-- Apenas administradores autenticados (Supabase Auth) podem ler/editar/excluir.
-- =============================================================================
alter table public.rsvps enable row level security;

drop policy if exists "Authenticated admins can manage rsvps" on public.rsvps;
create policy "Authenticated admins can manage rsvps"
  on public.rsvps
  for all
  to authenticated
  using (true)
  with check (true);

-- =============================================================================
-- RPC PÚBLICA SEGURA PARA ENVIO E ATUALIZAÇÃO DE RSVP
-- Evita duplicidades pelo nome normalizado sem expor a tabela publicamente.
-- =============================================================================
drop function if exists public.submit_rsvp(text, boolean, integer, boolean);

create or replace function public.submit_rsvp(
  p_full_name text,
  p_attending boolean,
  p_companions integer default 0,
  p_children_count integer default 0,
  p_confirm_update boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_name text;
  v_normalized text;
  v_companions integer;
  v_children_count integer;
  v_existing record;
  v_new_id uuid;
begin
  v_clean_name := regexp_replace(trim(coalesce(p_full_name, '')), '\s+', ' ', 'g');

  if char_length(v_clean_name) < 2 then
    raise exception 'Por favor, informe seu nome completo.';
  end if;

  if char_length(v_clean_name) > 120 then
    raise exception 'O nome informado é muito longo.';
  end if;

  v_normalized := lower(v_clean_name);
  v_companions := case
    when p_attending then greatest(0, least(coalesce(p_companions, 0), 20))
    else 0
  end;
  v_children_count := case
    when p_attending then greatest(0, least(coalesce(p_children_count, 0), 20))
    else 0
  end;

  select id, full_name, attending, companions, children_count
    into v_existing
    from public.rsvps
   where normalized_name = v_normalized
   limit 1;

  if found then
    if not p_confirm_update then
      return jsonb_build_object(
        'status', 'exists',
        'id', v_existing.id,
        'full_name', v_existing.full_name,
        'attending', v_existing.attending,
        'companions', v_existing.companions,
        'children_count', v_existing.children_count
      );
    end if;

    update public.rsvps
       set full_name = v_clean_name,
           attending = p_attending,
           companions = v_companions,
           children_count = v_children_count,
           updated_at = now()
     where id = v_existing.id;

    return jsonb_build_object(
      'status', 'updated',
      'id', v_existing.id,
      'full_name', v_clean_name,
      'attending', p_attending,
      'companions', v_companions,
      'children_count', v_children_count
    );
  end if;

  insert into public.rsvps (full_name, attending, companions, children_count)
  values (v_clean_name, p_attending, v_companions, v_children_count)
  returning id into v_new_id;

  return jsonb_build_object(
    'status', 'created',
    'id', v_new_id,
    'full_name', v_clean_name,
    'attending', p_attending,
    'companions', v_companions,
    'children_count', v_children_count
  );
end;
$$;

revoke all on function public.submit_rsvp(text, boolean, integer, integer, boolean) from public;
grant execute on function public.submit_rsvp(text, boolean, integer, integer, boolean) to anon, authenticated;


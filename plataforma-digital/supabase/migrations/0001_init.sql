-- Plataforma digital do Planner da Diretora — schema inicial
-- Rodar no SQL Editor do Supabase (ou via `supabase db push`, se usar a CLI).

-- ---------- profiles: cadastro e status de acesso de cada cliente ----------
-- Nunca guarda conteúdo pessoal/financeiro do planner — só o necessário pro
-- painel administrativo (cadastro, status, papel). O conteúdo preenchido por
-- cada cliente vive em planner_dados, que o admin não enxerga.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  nome text,
  papel text not null default 'cliente' check (papel in ('cliente', 'admin')),
  status text not null default 'ativo' check (status in ('ativo', 'bloqueado', 'cancelado')),
  edicoes_liberadas text[] not null default array['2027'],
  origem text, -- ex.: 'hubla', 'manual' (cadastrada direto pelo admin)
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- ---------- planner_dados: um registro por campo preenchido, isolado por cliente ----------
create table if not exists public.planner_dados (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  campo text not null,
  valor text,
  atualizado_em timestamptz not null default now(),
  unique (user_id, campo)
);

create index if not exists planner_dados_user_id_idx on public.planner_dados (user_id);

-- ---------- hubla_eventos: log de idempotência do webhook (evita duplicidade) ----------
create table if not exists public.hubla_eventos (
  idempotency_key text primary key,
  tipo text,
  recebido_em timestamptz not null default now(),
  payload jsonb
);

-- ---------- função auxiliar: a usuária logada é admin? ----------
-- security definer + search_path fixo, para poder ser lida de dentro das políticas
-- de profiles sem recursão nem risco de search_path hijacking.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and papel = 'admin'
  );
$$;

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.planner_dados enable row level security;
alter table public.hubla_eventos enable row level security;

-- profiles: cada cliente lê o próprio cadastro; admin lê todos (só cadastro/status,
-- nunca o conteúdo do planner, que vive em outra tabela).
create policy "cliente lê o próprio perfil" on public.profiles
  for select using (id = auth.uid());
create policy "admin lê todos os perfis" on public.profiles
  for select using (public.is_admin());

-- só admin cria/edita/exclui perfis (cadastrar, bloquear, liberar edição etc.) —
-- de propósito, a própria cliente não tem política de update/insert/delete aqui,
-- então ela nunca consegue se autopromover a admin ou reativar o próprio acesso.
create policy "admin gerencia perfis" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- planner_dados: só a própria cliente, nunca o admin.
create policy "cliente lê os próprios dados do planner" on public.planner_dados
  for select using (user_id = auth.uid());
create policy "cliente grava os próprios dados do planner" on public.planner_dados
  for insert with check (user_id = auth.uid());
create policy "cliente atualiza os próprios dados do planner" on public.planner_dados
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "cliente apaga os próprios dados do planner" on public.planner_dados
  for delete using (user_id = auth.uid());

-- hubla_eventos: sem políticas para usuárias comuns — só a service role (usada pelo
-- webhook) acessa esta tabela, e a service role ignora RLS por padrão.

-- ---------- gatilho: cria o profile automaticamente quando uma conta é criada ----------
-- (cobre tanto o cadastro manual pelo admin quanto o fluxo do webhook da Hubla, que
-- cria o usuário via auth.admin.createUser e deixa este gatilho preencher o profile)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

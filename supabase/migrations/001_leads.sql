-- Base de leads do cemporcentoskate.com
-- Rodar uma vez no SQL Editor do projeto Supabase.
-- RLS ligado e sem nenhuma policy: só a chave secreta (usada no servidor da Vercel) lê e grava.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  tipo text not null check (tipo in ('contato', 'newsletter', 'acesso_antecipado', 'popup')),
  email text not null check (char_length(email) <= 254),
  nome text check (char_length(nome) <= 120),
  empresa text check (char_length(empresa) <= 160),
  mensagem text check (char_length(mensagem) <= 5000),
  pagina text check (char_length(pagina) <= 300),
  utm_source text check (char_length(utm_source) <= 120),
  utm_medium text check (char_length(utm_medium) <= 120),
  utm_campaign text check (char_length(utm_campaign) <= 120),
  -- newsletter só com opt-in explícito; quem veio do acesso antecipado entra como false
  consentimento_newsletter boolean not null default false,
  consentimento_em timestamptz,
  origem_importacao text -- ex.: 'formspree' nas linhas importadas
);

create index if not exists leads_email_idx on public.leads (lower(email));
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_tipo_idx on public.leads (tipo);

alter table public.leads enable row level security;
-- Sem policies de propósito: anon e authenticated não acessam nada.

-- Uma linha por e-mail, com o primeiro e o último contato e se aceitou newsletter.
create or replace view public.leads_por_email
with (security_invoker = true) as
select
  lower(email) as email,
  min(created_at) as primeiro_contato,
  max(created_at) as ultimo_contato,
  count(*) as envios,
  array_agg(distinct tipo) as tipos,
  bool_or(consentimento_newsletter) as aceita_newsletter
from public.leads
group by lower(email);

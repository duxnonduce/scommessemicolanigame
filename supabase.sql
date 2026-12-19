-- Incolla tutto nel SQL Editor di Supabase ed esegui.

create table if not exists impostazioni (
  id int primary key default 1 check (id = 1),
  aperte boolean not null default true,
  classifica text[] null,
  aggiornato_il timestamptz not null default now()
);

insert into impostazioni (id, aperte) values (1, true)
on conflict (id) do nothing;

create table if not exists scommesse (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(trim(nome)) between 2 and 40),
  ordine text[] not null check (array_length(ordine, 1) = 4),
  creato_il timestamptz not null default now()
);

-- Un solo pronostico per nome (maiuscole/minuscole ignorate)
create unique index if not exists scommesse_nome_unico
  on scommesse (lower(trim(nome)));

-- RLS attiva senza policy: nessun accesso diretto dal browser.
-- Il sito legge e scrive solo dal server con la service role key.
alter table impostazioni enable row level security;
alter table scommesse enable row level security;

-- Necessario nei progetti Supabase recenti (tabelle non esposte di default)
grant usage on schema public to service_role;
grant all on table public.impostazioni, public.scommesse to service_role;
notify pgrst, 'reload schema';

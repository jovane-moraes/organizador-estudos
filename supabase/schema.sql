--
-- Como usar: abra o painel do Supabase > SQL Editor > New query,
-- cole este arquivo inteiro e clique em "Run".
--
-- Pode rodar mais de uma vez sem medo: tudo aqui usa "if not exists"
-- ou "drop ... if exists" antes de criar.


-- 1. A tabela -----------------------------------------------------------

create table if not exists public.estudos (
  id         uuid        primary key default gen_random_uuid(),

  -- de quem é este estudo. O "default auth.uid()" preenche sozinho com o
  -- id de quem está logado, e o "on delete cascade" faz os estudos sumirem
  -- junto se a conta for apagada.
  user_id    uuid        not null default auth.uid()
                         references auth.users (id) on delete cascade,

  titulo     text        not null check (length(trim(titulo)) > 0),
  materia    text        not null check (length(trim(materia)) > 0),
  concluido  boolean     not null default false,
  criado_em  timestamptz not null default now()
);


-- 2. Índice -------------------------------------------------------------
-- A tela "Meus estudos" sempre busca "os meus, do mais novo para o mais
-- velho". Este índice é exatamente isso, então a busca sai rápida.

create index if not exists estudos_user_id_criado_em_idx
  on public.estudos (user_id, criado_em desc);


-- 3. Permissões ---------------------------------------------------------
-- Primeiro tiro tudo de todo mundo, depois devolvo só para quem está
-- logado ("authenticated"). O papel "anon" é quem NÃO fez login — ele
-- fica sem nenhum acesso a esta tabela.

revoke all on public.estudos from anon, authenticated;
grant select, insert, update, delete on public.estudos to authenticated;


-- 4. RLS (Row Level Security) -------------------------------------------
-- Esta é a parte mais importante do arquivo.
--
-- O GRANT acima diz "pessoas logadas podem ler esta tabela". Isso sozinho
-- deixaria qualquer pessoa logada ler os estudos de TODAS as outras. A RLS
-- é a camada que filtra linha por linha: "você só alcança as linhas onde
-- user_id é igual ao seu id".
--
-- Isso vale mesmo se eu escrever o código do app errado e esquecer de
-- filtrar. O banco recusa. É a rede de segurança.

alter table public.estudos enable row level security;

drop policy if exists "ler os meus estudos"      on public.estudos;
drop policy if exists "criar os meus estudos"    on public.estudos;
drop policy if exists "alterar os meus estudos"  on public.estudos;
drop policy if exists "excluir os meus estudos"  on public.estudos;

-- "using" = quais linhas eu consigo VER
create policy "ler os meus estudos"
  on public.estudos for select
  to authenticated
  using (auth.uid() = user_id);

-- "with check" = quais linhas eu consigo GRAVAR
-- (impede alguém de criar um estudo no nome de outra pessoa)
create policy "criar os meus estudos"
  on public.estudos for insert
  to authenticated
  with check (auth.uid() = user_id);

-- update precisa dos dois: "using" para achar a linha,
-- "with check" para não deixar passar a linha para outro dono
create policy "alterar os meus estudos"
  on public.estudos for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "excluir os meus estudos"
  on public.estudos for delete
  to authenticated
  using (auth.uid() = user_id);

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


-- =======================================================================
-- 5. ARQUIVOS (Supabase Storage) ---------------------------------------
-- =======================================================================
--
-- Antes de rodar esta parte, o bucket PRIVADO chamado "arquivos" já tem
-- que existir (Painel do Supabase > Storage > New bucket, deixando a
-- chavinha "Public bucket" DESLIGADA).
--
-- A ideia é a mesma da tabela de estudos, só que para arquivos:
-- cada pessoa alcança apenas os seus. A diferença é COMO o dono é
-- descoberto. Na tabela "estudos" existe uma coluna user_id. Aqui não
-- existe coluna de dono: o que existe é o CAMINHO do arquivo.
--
-- O app sempre salva assim:
--
--     <id-do-usuário>/<carimbo-de-data>-<nome-do-arquivo>
--     ex.: 9f8c.../1765632000000-prova-de-historia.pdf
--
-- Ou seja, cada pessoa tem a sua própria pasta, e o nome da pasta é o id
-- dela. Então "ser dono" vira "estar dentro da pasta com o meu id".


-- 5.1 Limites no próprio bucket -----------------------------------------
-- O app já confere tipo e tamanho antes de enviar, mas esta é a segunda
-- trava: aqui é o Supabase que recusa, então vale mesmo se o código do
-- app tiver um bug. Mesma ideia de "duas travas" usada no resto do app.
--
-- 5242880 bytes = 5 MB. O "public = false" é só para reafirmar que o
-- bucket é privado (nenhum arquivo tem link aberto na internet).

update storage.buckets
set
  public             = false,
  file_size_limit    = 5242880,
  allowed_mime_types = array[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif'
  ]
where id = 'arquivos';


-- 5.2 As políticas de RLS -----------------------------------------------
-- Duas coisas que são diferentes da tabela "estudos":
--
--   * NÃO precisa de "alter table ... enable row level security": a
--     tabela storage.objects já vem com RLS ligada de fábrica no
--     Supabase.
--   * NÃO precisa de GRANT: o Supabase já dá os GRANT dessa tabela para
--     anon e authenticated. Como a RLS está ligada e (antes destas
--     políticas) não havia nenhuma política para o bucket "arquivos",
--     o resultado era "ninguém alcança nada" — RLS sem política nega
--     tudo. É isso que estas três políticas abrem, e só na medida certa.
--
-- A condição é a mesma nas três, e ela tem duas partes:
--
--   bucket_id = 'arquivos'
--     -> esta regra vale só para este bucket; não mexe em outros.
--
--   (storage.foldername(name))[1] = auth.uid()::text
--     -> storage.foldername() parte o caminho em pedaços de pasta.
--        Para "9f8c.../1765632000000-prova.pdf" ela devolve {9f8c...}.
--        O [1] é a primeira pasta, e auth.uid() é o id de quem está
--        logado. Então isto lê: "a primeira pasta do caminho tem que
--        ser o seu próprio id". O ::text é porque auth.uid() é uuid e
--        o nome da pasta é texto.

drop policy if exists "ler os meus arquivos"    on storage.objects;
drop policy if exists "enviar os meus arquivos" on storage.objects;
drop policy if exists "apagar os meus arquivos" on storage.objects;

-- VER A LISTA e ABRIR.
-- "using" = quais arquivos eu consigo alcançar. Isto é o que faz a tela
-- de arquivos mostrar só os meus, e também o que permite o servidor
-- gerar o link temporário de abrir (o Storage confere esta política
-- antes de assinar o link).
create policy "ler os meus arquivos"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'arquivos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ENVIAR.
-- "with check" = quais caminhos eu consigo gravar. É o que impede
-- alguém de salvar um arquivo dentro da pasta de outra pessoa.
create policy "enviar os meus arquivos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'arquivos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- APAGAR.
-- Só alcança para apagar o que está na minha pasta.
create policy "apagar os meus arquivos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'arquivos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Por que NÃO existe uma política de update aqui?
-- Porque o app nunca sobrescreve um arquivo: cada envio cria um nome
-- novo, com carimbo de data na frente. Sem política de update, nem o
-- app nem ninguém consegue trocar o conteúdo de um arquivo já enviado —
-- é menos permissão aberta sem perder nada. Se algum dia você quiser um
-- botão "substituir arquivo", é aqui que entraria a política de update.

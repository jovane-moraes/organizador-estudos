# Organizador de Estudos

Um app simples para anotar o que você está estudando: título, matéria e se
já concluiu ou não. Cada pessoa só vê os próprios estudos.

🔗 App no ar: [organizador-estudos-omega.vercel.app](https://organizador-estudos-omega.vercel.app)

## Telas

- **Entrar** (`/entrar`) e **Criar conta** (`/criar-conta`) — e-mail e senha.
- **Meus estudos** (`/estudos`) — só para quem está logado. Dá para
  adicionar, marcar como concluído, excluir e sair.
- **Meus arquivos** (`/arquivos`) — só para quem está logado. Dá para
  enviar um PDF ou uma imagem (até 5 MB), ver a lista dos seus arquivos,
  abrir e apagar cada um.

## Como funciona o deploy

O app fica no ar pela [Vercel](https://vercel.com), conectada a este
repositório no GitHub:

- Cada `push` numa branch que não é a `main` gera um **preview**: uma
  versão de teste do app, com seu próprio link, só pra conferir se está
  tudo certo.
- Cada `push` na branch `main` (ou PR aceito nela) vira **produção**
  automaticamente — é o link lá em cima que todo mundo acessa.

## Como rodar (opcional, só se quiser testar no seu computador)

Como o app já está no ar na Vercel, você não precisa rodar nada localmente
para usá-lo. Esses passos são só para quem quiser rodar no próprio
computador, por exemplo para testar mudanças no código.

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie a tabela no Supabase: abra o painel do seu projeto, vá em
   **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em
   **Run**.

3. Confira se o arquivo `.env.local` tem as duas chaves do seu projeto
   Supabase (`NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).

4. Rode o servidor:

   ```bash
   npm run dev
   ```

5. Abra [http://localhost:3000](http://localhost:3000).

## Como funciona a segurança

A tabela `estudos` tem **RLS (Row Level Security)** ligada no banco. Isso
quer dizer que o próprio Supabase recusa qualquer tentativa de ler, criar,
alterar ou excluir o estudo de outra pessoa — mesmo que exista um erro no
código do app. As regras estão todas em `supabase/schema.sql`.

Os arquivos ficam num bucket **privado** chamado `arquivos` no Supabase
Storage, e cada pessoa tem a sua própria pasta dentro dele (o nome da
pasta é o id da conta). As políticas de RLS do Storage — também em
`supabase/schema.sql` — só deixam cada pessoa ler, enviar ou apagar o que
está dentro da sua própria pasta.

## O que eu aprendi

- **Como um app completo funciona:** tela (Next.js), servidor e banco de dados (Supabase) trabalham juntos. Quando clico em "Adicionar", o estudo vai da tela até o banco e volta com a confirmação.
- **Como proteger chaves:** as chaves do Supabase ficam no `.env.local`, e o `.gitignore` impede que elas vão para o GitHub.
- **RLS (Row Level Security):** é uma regra dentro do banco que faz cada pessoa ver só os próprios estudos. Testei com 2 usuários e confirmei que um não vê os dados do outro.
- **Como dirigir um agente de código:** escrevi o CLAUDE.md (regras) e o SPEC.md (planta), revisei o plano antes de aprovar e aprovei cada permissão manualmente.
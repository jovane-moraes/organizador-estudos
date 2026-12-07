# Organizador de Estudos

Um app simples para anotar o que você está estudando: título, matéria e se
já concluiu ou não. Cada pessoa só vê os próprios estudos.

## Telas

- **Entrar** (`/entrar`) e **Criar conta** (`/criar-conta`) — e-mail e senha.
- **Meus estudos** (`/estudos`) — só para quem está logado. Dá para
  adicionar, marcar como concluído, excluir e sair.

## Como rodar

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

## O que eu aprendi

<!-- Escreva aqui o que você aprendeu construindo este projeto. -->

# Organizador de Estudos
- Telas: Entrar, Criar conta, Meus estudos e Meus arquivos (as duas últimas só para quem está logado).
- Meus estudos: adicionar (título e matéria), marcar como concluído, excluir e botão Sair.
- Meus arquivos: enviar PDF ou imagem (até 5 MB), ver a lista dos próprios arquivos, abrir e apagar cada um.
- Tabela estudos: id, user_id, titulo, materia, concluido, criado_em.
- Arquivos: bucket privado "arquivos" no Supabase Storage, cada pessoa numa pasta com o próprio id. Sem tabela nova.
- Segurança: RLS ligado e GRANT só para usuários logados (authenticated). No Storage, políticas de RLS em storage.objects para ler, enviar e apagar só dentro da própria pasta.
- README em português, com a seção "O que eu aprendi" vazia.
- Não fazer agora: publicar na internet, login com Google.
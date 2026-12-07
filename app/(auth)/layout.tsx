/**
 * Layout das telas Entrar e Criar conta: só centraliza a caixinha do
 * formulário no meio da página.
 *
 * Note que NÃO há nenhuma conferência de login aqui. A documentação do
 * Next.js avisa que conferir login em layout não protege nada: o layout não
 * é re-renderizado ao navegar e não impede o resto da rota de rodar. Quem
 * confere é cada página e cada Server Action.
 */
export default function LayoutAuth({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}

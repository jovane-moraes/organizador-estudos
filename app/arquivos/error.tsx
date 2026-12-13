"use client"; // error.tsx precisa ser um Client Component

/**
 * Mesmo padrão da tela de estudos. No Next.js 16 a propriedade para
 * "tentar de novo" mudou de nome: era "reset", agora é "retry".
 */
export default function ErroArquivos({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const mensagem = error instanceof Error ? error.message : "Erro desconhecido.";

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <h2 className="text-lg font-semibold">Algo deu errado.</h2>
      <p className="text-sm opacity-70">{mensagem}</p>
      <button
        onClick={() => retry()}
        className="rounded-lg bg-foreground px-4 py-2 font-medium text-background hover:opacity-85"
      >
        Tentar de novo
      </button>
    </div>
  );
}

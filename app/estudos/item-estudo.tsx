"use client";

import { useTransition } from "react";

import { alternarConcluido, excluirEstudo } from "./actions";

type Estudo = {
  id: string;
  titulo: string;
  materia: string;
  concluido: boolean;
};

/**
 * alternarConcluido e excluirEstudo não devolvem nada para useActionState
 * ler (são "fire and forget"), então aqui uso useTransition só para
 * desabilitar os botões enquanto a ação roda — evita cliques duplicados.
 */
export function ItemEstudo({ estudo }: { estudo: Estudo }) {
  const [emAndamento, iniciar] = useTransition();

  return (
    <li className="flex items-center gap-3 rounded-xl border border-black/10 p-3 dark:border-white/15">
      <form
        action={(formData) => iniciar(() => alternarConcluido(formData))}
      >
        <input type="hidden" name="id" value={estudo.id} />
        <input
          type="hidden"
          name="concluido"
          value={estudo.concluido ? "true" : "false"}
        />
        <button
          type="submit"
          disabled={emAndamento}
          aria-label={
            estudo.concluido
              ? "Marcar como não concluído"
              : "Marcar como concluído"
          }
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
            estudo.concluido
              ? "border-foreground bg-foreground text-background"
              : "border-black/30 dark:border-white/30"
          }`}
        >
          {estudo.concluido ? "✓" : ""}
        </button>
      </form>

      <div className="flex-1">
        <p
          className={
            estudo.concluido ? "line-through opacity-50" : undefined
          }
        >
          {estudo.titulo}
        </p>
        <p className="text-sm opacity-60">{estudo.materia}</p>
      </div>

      <form action={(formData) => iniciar(() => excluirEstudo(formData))}>
        <input type="hidden" name="id" value={estudo.id} />
        <button
          type="submit"
          disabled={emAndamento}
          aria-label="Excluir"
          className="rounded-lg px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50 dark:text-red-300 dark:hover:bg-red-950/40"
        >
          Excluir
        </button>
      </form>
    </li>
  );
}

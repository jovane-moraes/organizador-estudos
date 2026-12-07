"use client";

import { useActionState, useRef } from "react";

import { adicionarEstudo, type EstadoAdicionar } from "./actions";

export function FormularioAdicionar() {
  const [estado, executar, enviando] = useActionState<
    EstadoAdicionar,
    FormData
  >(adicionarEstudo, {});

  // Depois de salvar com sucesso, limpo os campos para a pessoa poder
  // adicionar o próximo estudo sem apagar o que já tinha digitado.
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await executar(formData);
        formRef.current?.reset();
      }}
      className="flex flex-col gap-3 rounded-xl border border-black/10 p-4 dark:border-white/15 sm:flex-row sm:items-end"
    >
      <div className="flex flex-1 flex-col gap-1.5">
        <label htmlFor="titulo" className="text-sm font-medium">
          Título
        </label>
        <input
          id="titulo"
          name="titulo"
          type="text"
          placeholder="Ex.: Revisar capítulo 3"
          required
          className="rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-foreground/50 dark:border-white/20"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        <label htmlFor="materia" className="text-sm font-medium">
          Matéria
        </label>
        <input
          id="materia"
          name="materia"
          type="text"
          placeholder="Ex.: Matemática"
          required
          className="rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-foreground/50 dark:border-white/20"
        />
      </div>

      <button
        type="submit"
        disabled={enviando}
        className="rounded-lg bg-foreground px-4 py-2.5 font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {enviando ? "Salvando…" : "Adicionar"}
      </button>

      {estado.erro ? (
        <p className="w-full text-sm text-red-700 dark:text-red-300" aria-live="polite">
          {estado.erro}
        </p>
      ) : null}
    </form>
  );
}

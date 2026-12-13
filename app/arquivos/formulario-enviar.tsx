"use client";

import { useActionState, useRef } from "react";

import { enviarArquivo, type EstadoEnviar } from "./actions";

export function FormularioEnviar() {
  const [estado, executar, enviando] = useActionState<EstadoEnviar, FormData>(
    enviarArquivo,
    {},
  );

  // Depois de enviar, limpo o campo para a pessoa poder escolher o
  // próximo arquivo sem ter que tirar o anterior da seleção.
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await executar(formData);
        formRef.current?.reset();
      }}
      className="flex flex-col gap-3 rounded-xl border border-black/10 p-4 dark:border-white/15"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="arquivo" className="text-sm font-medium">
          Enviar arquivo
        </label>
        <input
          id="arquivo"
          name="arquivo"
          type="file"
          // O "accept" só filtra o que aparece na janela de escolher
          // arquivo — é comodidade, não segurança. Quem confere de
          // verdade é a Server Action e, depois dela, o Supabase.
          accept="application/pdf,image/png,image/jpeg,image/webp,image/gif"
          required
          className="rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none file:mr-3 file:rounded-md file:border-0 file:bg-foreground file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-background focus:border-foreground/50 dark:border-white/20"
        />
        <p className="text-xs opacity-60">PDF ou imagem, até 5 MB.</p>
      </div>

      <button
        type="submit"
        disabled={enviando}
        className="self-start rounded-lg bg-foreground px-4 py-2.5 font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {enviando ? "Enviando…" : "Enviar"}
      </button>

      {estado.erro ? (
        <p
          className="text-sm text-red-700 dark:text-red-300"
          aria-live="polite"
        >
          {estado.erro}
        </p>
      ) : null}
    </form>
  );
}

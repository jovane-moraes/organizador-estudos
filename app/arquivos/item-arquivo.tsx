"use client";

import { useTransition } from "react";

import { excluirArquivo } from "./actions";

/**
 * O nome guardado tem um carimbo de data na frente, assim:
 *
 *     1765632000000-prova-de-historia.pdf
 *
 * O carimbo serve para dois arquivos de mesmo nome não brigarem por
 * lugar, mas não interessa para quem está olhando a tela. Como o carimbo
 * é só de números, o primeiro hífen é exatamente onde ele termina.
 */
function nomeParaMostrar(nome: string) {
  const primeiroHifen = nome.indexOf("-");
  if (primeiroHifen === -1) return nome;
  return nome.slice(primeiroHifen + 1);
}

function tamanhoParaMostrar(bytes: number | null) {
  if (bytes === null) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ItemArquivo({
  nome,
  tamanho,
}: {
  nome: string;
  tamanho: number | null;
}) {
  // Igual ao item de estudo: excluirArquivo não devolve nada para o
  // useActionState ler, então uso useTransition só para desabilitar o
  // botão enquanto roda e evitar clique duplicado.
  const [emAndamento, iniciar] = useTransition();

  const tamanhoTexto = tamanhoParaMostrar(tamanho);

  return (
    <li className="flex items-center gap-3 rounded-xl border border-black/10 p-3 dark:border-white/15">
      <div className="min-w-0 flex-1">
        <p className="truncate">{nomeParaMostrar(nome)}</p>
        {tamanhoTexto ? (
          <p className="text-sm opacity-60">{tamanhoTexto}</p>
        ) : null}
      </div>

      {/*
        Abrir é um link comum, e não um botão com window.open(). O bucket
        é privado, então o link de verdade só existe depois que o
        servidor assina um link temporário — e abrir uma aba nova depois
        dessa ida ao servidor costuma ser barrado pelo navegador como
        pop-up. Com um link, quem abre a aba é o próprio navegador.
      */}
      <a
        href={`/arquivos/abrir?nome=${encodeURIComponent(nome)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
      >
        Abrir
      </a>

      <form action={(formData) => iniciar(() => excluirArquivo(formData))}>
        <input type="hidden" name="nome" value={nome} />
        <button
          type="submit"
          disabled={emAndamento}
          aria-label={`Excluir ${nomeParaMostrar(nome)}`}
          className="rounded-lg px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50 dark:text-red-300 dark:hover:bg-red-950/40"
        >
          Excluir
        </button>
      </form>
    </li>
  );
}

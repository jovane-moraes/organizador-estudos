"use client";

import Link from "next/link";
import { useActionState } from "react";

import type { EstadoAuth } from "./actions";

type Props = {
  /** A Server Action que vai rodar: entrar ou criarConta. */
  acao: (estado: EstadoAuth, formData: FormData) => Promise<EstadoAuth>;
  textoDoBotao: string;
  /** Texto embaixo do formulário, levando para a outra tela. */
  rodape: { pergunta: string; textoDoLink: string; href: string };
  /** Dica de senha. Só a tela de criar conta mostra o mínimo de caracteres. */
  dicaDaSenha?: string;
  /**
   * Diz ao navegador se ele deve oferecer a senha salva ("current-password")
   * ou sugerir uma senha nova ("new-password").
   */
  autoCompleteDaSenha: "current-password" | "new-password";
};

/**
 * Um formulário só, usado pelas duas telas (Entrar e Criar conta). As duas
 * são iguais na prática — e-mail, senha e um botão — então em vez de dois
 * arquivos quase idênticos, a action e os textos chegam por propriedade.
 */
export function FormularioAuth({
  acao,
  textoDoBotao,
  rodape,
  dicaDaSenha,
  autoCompleteDaSenha,
}: Props) {
  // useActionState devolve três coisas:
  //   estado    -> o que a action retornou (a mensagem de erro, no nosso caso)
  //   executar  -> o que vai no action={} do formulário
  //   enviando  -> true enquanto está esperando o servidor responder
  const [estado, executar, enviando] = useActionState<EstadoAuth, FormData>(
    acao,
    {},
  );

  return (
    <form action={executar} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={estado.email}
          className="rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-foreground/50 dark:border-white/20"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="senha" className="text-sm font-medium">
          Senha
        </label>
        <input
          id="senha"
          name="senha"
          type="password"
          autoComplete={autoCompleteDaSenha}
          required
          className="rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-foreground/50 dark:border-white/20"
        />
        {dicaDaSenha ? (
          <p className="text-xs opacity-60">{dicaDaSenha}</p>
        ) : null}
      </div>

      {/* aria-live faz o leitor de tela anunciar a mensagem quando ela
          aparece, sem a pessoa precisar ir procurar. */}
      {estado.erro ? (
        <p
          aria-live="polite"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
        >
          {estado.erro}
        </p>
      ) : (
        <p aria-live="polite" className="sr-only" />
      )}

      <button
        type="submit"
        disabled={enviando}
        className="rounded-lg bg-foreground px-4 py-2.5 font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {enviando ? "Aguarde…" : textoDoBotao}
      </button>

      <p className="text-center text-sm opacity-70">
        {rodape.pergunta}{" "}
        <Link href={rodape.href} className="font-medium underline">
          {rodape.textoDoLink}
        </Link>
      </p>
    </form>
  );
}

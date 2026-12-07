import type { Metadata } from "next";

import { criarConta } from "../actions";
import { FormularioAuth } from "../formulario-auth";

export const metadata: Metadata = {
  title: "Criar conta",
};

export default function PaginaCriarConta() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">
        Criar conta
      </h1>
      <p className="mb-6 text-sm opacity-70">
        É rápido: e-mail e senha e pronto.
      </p>

      <FormularioAuth
        acao={criarConta}
        textoDoBotao="Criar conta"
        autoCompleteDaSenha="new-password"
        dicaDaSenha="Pelo menos 6 caracteres."
        rodape={{
          pergunta: "Já tem conta?",
          textoDoLink: "Entrar",
          href: "/entrar",
        }}
      />
    </>
  );
}

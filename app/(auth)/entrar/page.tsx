import type { Metadata } from "next";

import { entrar } from "../actions";
import { FormularioAuth } from "../formulario-auth";

export const metadata: Metadata = {
  title: "Entrar",
};

export default function PaginaEntrar() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">Entrar</h1>
      <p className="mb-6 text-sm opacity-70">
        Entre para ver os seus estudos.
      </p>

      <FormularioAuth
        acao={entrar}
        textoDoBotao="Entrar"
        autoCompleteDaSenha="current-password"
        rodape={{
          pergunta: "Ainda não tem conta?",
          textoDoLink: "Criar conta",
          href: "/criar-conta",
        }}
      />
    </>
  );
}

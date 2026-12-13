import type { Metadata } from "next";
import Link from "next/link";

import { exigirUsuario } from "@/lib/dal";
import { criarClienteServidor } from "@/lib/supabase/servidor";

import { sair } from "../(auth)/actions";
import { FormularioAdicionar } from "./formulario-adicionar";
import { ItemEstudo } from "./item-estudo";

export const metadata: Metadata = {
  title: "Meus estudos",
};

/**
 * Esta página lê quem está logado (dados de requisição) assim que começa a
 * desenhar. Com o cacheComponents ligado, o Next tentaria pré-montar esta
 * página sem saber quem é a pessoa — e isso é erro de build.
 *
 * "instant = false" avisa o Next: esta rota é 100% pessoal, não existe uma
 * versão "genérica" dela para deixar pronta de antemão. É o próprio guia de
 * autenticação do Next.js que recomenda isto para esse caso.
 */
export const instant = false;

export default async function PaginaEstudos() {
  const usuario = await exigirUsuario();

  const supabase = await criarClienteServidor();
  const { data: estudos, error } = await supabase
    .from("estudos")
    .select("id, titulo, materia, concluido")
    .order("criado_em", { ascending: false });

  if (error) {
    throw new Error("Não foi possível carregar os seus estudos.");
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Meus estudos
          </h1>
          <p className="text-sm opacity-60">{usuario.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/arquivos"
            className="rounded-lg border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
          >
            Arquivos
          </Link>

          <form action={sair}>
            <button
              type="submit"
              className="rounded-lg border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
            >
              Sair
            </button>
          </form>
        </div>
      </header>

      <FormularioAdicionar />

      {estudos.length === 0 ? (
        <p className="py-8 text-center text-sm opacity-60">
          Você ainda não adicionou nenhum estudo.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {estudos.map((estudo) => (
            <ItemEstudo key={estudo.id} estudo={estudo} />
          ))}
        </ul>
      )}
    </main>
  );
}

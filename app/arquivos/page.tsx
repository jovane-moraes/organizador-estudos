import type { Metadata } from "next";
import Link from "next/link";

import { exigirUsuario } from "@/lib/dal";
import { criarClienteServidor } from "@/lib/supabase/servidor";

import { sair } from "../(auth)/actions";
import { FormularioEnviar } from "./formulario-enviar";
import { ItemArquivo } from "./item-arquivo";

export const metadata: Metadata = {
  title: "Meus arquivos",
};

/**
 * Mesmo motivo da página de estudos: esta rota lê quem está logado assim
 * que começa a desenhar. Com o cacheComponents ligado, o Next tentaria
 * pré-montar a página sem saber quem é a pessoa, e isso é erro de build.
 * O "instant = false" avisa que esta rota é 100% pessoal.
 */
export const instant = false;

export default async function PaginaArquivos() {
  const usuario = await exigirUsuario();

  const supabase = await criarClienteServidor();

  // Cada pessoa tem uma pasta com o próprio id dentro do bucket. Peço a
  // lista dessa pasta; a RLS do Storage garante que eu não conseguiria
  // ler a pasta de outra pessoa nem trocando o nome aqui.
  const { data: itens, error } = await supabase.storage
    .from("arquivos")
    .list(usuario.id, {
      limit: 100,
      sortBy: { column: "created_at", order: "desc" },
    });

  if (error) {
    throw new Error("Não foi possível carregar os seus arquivos.");
  }

  // A listagem do Storage às vezes devolve linhas que não são arquivo de
  // verdade (pasta vazia vem com um ".emptyFolderPlaceholder"). Essas vêm
  // com id nulo, então filtro fora.
  const arquivos = itens.filter((item) => item.id !== null);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Meus arquivos
          </h1>
          <p className="text-sm opacity-60">{usuario.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/estudos"
            className="rounded-lg border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
          >
            Estudos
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

      <FormularioEnviar />

      {arquivos.length === 0 ? (
        <p className="py-8 text-center text-sm opacity-60">
          Você ainda não enviou nenhum arquivo.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {arquivos.map((arquivo) => (
            <ItemArquivo
              key={arquivo.id}
              nome={arquivo.name}
              tamanho={arquivo.metadata?.size ?? null}
            />
          ))}
        </ul>
      )}
    </main>
  );
}

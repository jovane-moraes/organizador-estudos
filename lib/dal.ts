import "server-only";

import { redirect } from "next/navigation";

import { criarClienteServidor } from "@/lib/supabase/servidor";

/**
 * DAL = Data Access Layer (camada de acesso aos dados).
 *
 * A ideia, recomendada pela documentação do Next.js, é ter UM lugar só que
 * responde "quem está logado?". Assim nenhuma parte do app precisa lembrar
 * de conferir — é só chamar daqui.
 *
 * O "import 'server-only'" no topo garante que, se alguém importar este
 * arquivo num componente de navegador por acidente, o build quebra na hora
 * em vez de mandar código de sessão para o navegador.
 */

/** Devolve o usuário logado, ou null se não tiver ninguém. */
export async function pegarUsuario() {
  const supabase = await criarClienteServidor();

  // Sempre getUser(), nunca getSession(), para decidir quem está logado:
  // getUser() valida o token com o servidor do Supabase. O getSession() só
  // lê o cookie, que é algo que o navegador pode ter alterado.
  const { data, error } = await supabase.auth.getUser();

  if (error) return null;
  return data.user;
}

/**
 * Igual ao de cima, mas manda para a tela de entrar se não houver ninguém
 * logado. Use este nas páginas e dentro de cada Server Action.
 */
export async function exigirUsuario() {
  const usuario = await pegarUsuario();
  if (!usuario) redirect("/entrar");
  return usuario;
}

import { NextResponse, type NextRequest } from "next/server";

import { exigirUsuario } from "@/lib/dal";
import { criarClienteServidor } from "@/lib/supabase/servidor";

/**
 * O bucket "arquivos" é privado: nenhum arquivo dele tem endereço aberto
 * na internet. Para abrir um, o servidor precisa pedir ao Supabase um
 * "link assinado" — um endereço temporário que funciona por poucos
 * segundos e depois morre.
 *
 * Este arquivo é essa ponte. O botão "Abrir" da lista aponta para cá; aqui
 * o link é criado e o navegador é mandado para ele.
 *
 * Um route.ts é um endereço de verdade, igual a uma Server Action: dá para
 * chamar direto, sem passar pela tela. Por isso a conferência de login é
 * feita aqui também, e o caminho do arquivo é montado com o id de quem
 * está logado — nunca com algo que veio pronto na URL.
 */

// Poucos segundos bastam: o navegador é redirecionado na mesma hora.
const SEGUNDOS_DE_VALIDADE = 60;

export async function GET(request: NextRequest) {
  const usuario = await exigirUsuario();

  const nome = request.nextUrl.searchParams.get("nome");

  // Só o nome do arquivo é aceito. Barra ou ".." aqui seria tentativa de
  // sair da própria pasta e alcançar a de outra pessoa.
  if (!nome || nome.includes("/") || nome.includes("..")) {
    return new NextResponse("Arquivo não encontrado.", { status: 400 });
  }

  const supabase = await criarClienteServidor();

  const { data, error } = await supabase.storage
    .from("arquivos")
    .createSignedUrl(`${usuario.id}/${nome}`, SEGUNDOS_DE_VALIDADE);

  // Se o arquivo não existe, ou é de outra pessoa (a RLS recusa assinar o
  // link), cai aqui. De propósito não conto qual dos dois foi: para quem
  // pergunta por um arquivo que não é seu, a resposta é a mesma de um
  // arquivo que não existe.
  if (error || !data) {
    return new NextResponse("Arquivo não encontrado.", { status: 404 });
  }

  return NextResponse.redirect(data.signedUrl);
}

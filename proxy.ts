import { NextResponse, type NextRequest } from "next/server";

import { criarClienteProxy } from "@/lib/supabase/proxy";

/**
 * Antigamente este arquivo se chamava "middleware.ts". No Next.js 16 ele
 * passou a se chamar "proxy.ts" e a função tem que se chamar "proxy".
 *
 * Ele roda ANTES de qualquer página e faz duas coisas:
 *
 * 1. Renova o cookie de sessão do Supabase. Sem isto o login expira em
 *    cerca de uma hora e você é deslogado do nada.
 *
 * 2. Redireciona rápido: quem não está logado não chega em /estudos nem em
 *    /arquivos, e quem já está logado não fica vendo a tela de entrar.
 *
 * Importante: o item 2 é só conveniência, NÃO é a segurança do app. Quem
 * protege os dados de verdade é a RLS no banco (supabase/schema.sql) mais a
 * conferência dentro de cada Server Action.
 */

const ROTAS_PROTEGIDAS = ["/estudos", "/arquivos"];
const ROTAS_DE_VISITANTE = ["/entrar", "/criar-conta"];

export async function proxy(request: NextRequest) {
  // O cliente do Supabase precisa de uma resposta onde gravar os cookies
  // renovados, então ela é criada antes de tudo.
  const response = NextResponse.next({ request });

  const supabase = criarClienteProxy(request, response);

  // Esta chamada é o que dispara a renovação do cookie. Tem que acontecer
  // aqui, antes da resposta ser finalizada.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const caminho = request.nextUrl.pathname;

  const estaProtegida = ROTAS_PROTEGIDAS.some(
    (rota) => caminho === rota || caminho.startsWith(`${rota}/`),
  );
  const eDeVisitante = ROTAS_DE_VISITANTE.includes(caminho);

  if (estaProtegida && !user) {
    return redirecionarMantendoCookies(request, response, "/entrar");
  }

  if (eDeVisitante && user) {
    return redirecionarMantendoCookies(request, response, "/estudos");
  }

  return response;
}

/**
 * Ao redirecionar é preciso levar junto os cookies que o Supabase acabou de
 * renovar. Se a gente devolvesse um NextResponse.redirect vazio, a sessão
 * nova seria perdida e o login cairia.
 */
function redirecionarMantendoCookies(
  request: NextRequest,
  response: NextResponse,
  destino: string,
) {
  const redirecionamento = NextResponse.redirect(
    new URL(destino, request.nextUrl),
  );

  for (const cookie of response.cookies.getAll()) {
    redirecionamento.cookies.set(cookie);
  }

  return redirecionamento;
}

export const config = {
  // Sem este matcher o proxy rodaria em CSS, imagens e ícones também — a
  // documentação avisa que isso pode travar o carregamento da página.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

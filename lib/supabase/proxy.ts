import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";

/**
 * Cliente do Supabase para usar dentro do proxy.ts.
 *
 * Aqui os cookies NÃO vêm de "next/headers". A documentação do proxy é
 * explícita: dentro dele se usa request.cookies para ler e response.cookies
 * para gravar.
 */
export function criarClienteProxy(
  request: NextRequest,
  response: NextResponse,
) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesParaGravar, cabecalhos) {
          for (const { name, value, options } of cookiesParaGravar) {
            response.cookies.set(name, value, options);
          }
          // O segundo argumento traz cabeçalhos de "não guarde isto em
          // cache". Sem eles, um CDN poderia guardar a resposta com o
          // cookie de sessão de uma pessoa e entregar para outra.
          for (const [chave, valor] of Object.entries(cabecalhos)) {
            response.headers.set(chave, valor);
          }
        },
      },
    },
  );
}

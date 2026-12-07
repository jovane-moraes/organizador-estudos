import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cliente do Supabase para usar nas páginas e nas Server Actions.
 *
 * Precisa ser criado de novo em cada requisição (o próprio Supabase avisa
 * nos comentários do pacote: nunca compartilhe um cliente entre requisições).
 * Por isso isto é uma função, e não uma variável pronta.
 */
export async function criarClienteServidor() {
  // No Next.js 16 o cookies() é assíncrono — o "await" aqui é obrigatório.
  const armazemDeCookies = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return armazemDeCookies.getAll();
        },
        setAll(cookiesParaGravar) {
          try {
            for (const { name, value, options } of cookiesParaGravar) {
              armazemDeCookies.set(name, value, options);
            }
          } catch {
            // Dentro de uma Server Action isto funciona e grava o cookie.
            //
            // Durante o desenho de uma página, o Next.js proíbe gravar cookie
            // (o HTML já começou a ser enviado) e lança um erro aqui. Nesse
            // caso não há nada a fazer e ignorar é o certo: quem renova a
            // sessão é o proxy.ts, que roda antes da página.
          }
        },
      },
    },
  );
}

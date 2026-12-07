import { redirect } from "next/navigation";

/**
 * A home ("/") não mostra nada por si só: ela só decide para onde mandar a
 * pessoa. Quem já está logada vai direto para /estudos, quem não está vai
 * para /entrar — isso é feito pelo proxy.ts antes mesmo de chegar aqui.
 */
export default function Home() {
  redirect("/entrar");
}

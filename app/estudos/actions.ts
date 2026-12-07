"use server";

import { revalidatePath } from "next/cache";

import { exigirUsuario } from "@/lib/dal";
import { criarClienteServidor } from "@/lib/supabase/servidor";

export type EstadoAdicionar = {
  erro?: string;
};

/**
 * Por que todas as actions chamam exigirUsuario() de novo?
 *
 * Porque uma Server Action é, por baixo, um endereço que recebe POST. Não
 * basta a página que mostra o formulário estar protegida — alguém pode
 * chamar a action direto. A documentação do Next.js é explícita: confira a
 * autenticação dentro de CADA Server Action.
 */

export async function adicionarEstudo(
  _estadoAnterior: EstadoAdicionar,
  formData: FormData,
): Promise<EstadoAdicionar> {
  await exigirUsuario();

  const titulo = String(formData.get("titulo") ?? "").trim();
  const materia = String(formData.get("materia") ?? "").trim();

  if (!titulo || !materia) {
    return { erro: "Escreva o título e a matéria." };
  }

  const supabase = await criarClienteServidor();

  // Não preciso mandar o user_id: a coluna tem "default auth.uid()" no
  // banco, e a política de RLS de insert recusaria um id diferente do meu.
  const { error } = await supabase.from("estudos").insert({ titulo, materia });

  if (error) {
    return { erro: "Não foi possível salvar. Tente de novo." };
  }

  revalidatePath("/estudos");
  return {};
}

export async function alternarConcluido(formData: FormData) {
  const usuario = await exigirUsuario();

  const id = String(formData.get("id") ?? "");
  // O valor que chega é o estado ATUAL; gravo o contrário dele.
  const concluidoAgora = formData.get("concluido") === "true";

  if (!id) return;

  const supabase = await criarClienteServidor();

  // O .eq("user_id", ...) é repetição de propósito: a RLS no banco já
  // impediria mexer no estudo de outra pessoa. Mas filtrar aqui também
  // significa que, se um dia a RLS for desligada por acidente, o app
  // continua correto. Duas travas em vez de uma.
  await supabase
    .from("estudos")
    .update({ concluido: !concluidoAgora })
    .eq("id", id)
    .eq("user_id", usuario.id);

  revalidatePath("/estudos");
}

export async function excluirEstudo(formData: FormData) {
  const usuario = await exigirUsuario();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await criarClienteServidor();
  await supabase
    .from("estudos")
    .delete()
    .eq("id", id)
    .eq("user_id", usuario.id);

  revalidatePath("/estudos");
}

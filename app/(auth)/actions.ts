"use server";

import { redirect } from "next/navigation";

import { criarClienteServidor } from "@/lib/supabase/servidor";

/**
 * Este é o formato que os formulários recebem de volta. Quando dá erro, a
 * mensagem aparece na tela; o e-mail volta junto para a pessoa não precisar
 * digitar tudo de novo.
 */
export type EstadoAuth = {
  erro?: string;
  email?: string;
};

function lerCampos(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  return { email, senha };
}

export async function entrar(
  _estadoAnterior: EstadoAuth,
  formData: FormData,
): Promise<EstadoAuth> {
  const { email, senha } = lerCampos(formData);

  if (!email || !senha) {
    return { erro: "Preencha o e-mail e a senha.", email };
  }

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error) {
    // De propósito não digo se foi o e-mail ou a senha que está errado:
    // isso evitaria que alguém descobrisse quais e-mails têm conta aqui.
    return { erro: "E-mail ou senha incorretos.", email };
  }

  // O redirect() funciona lançando um erro de controle por dentro, então
  // ele precisa ficar FORA de qualquer try/catch — senão o catch engole o
  // redirecionamento e a pessoa fica parada na tela.
  redirect("/estudos");
}

export async function criarConta(
  _estadoAnterior: EstadoAuth,
  formData: FormData,
): Promise<EstadoAuth> {
  const { email, senha } = lerCampos(formData);

  if (!email || !senha) {
    return { erro: "Preencha o e-mail e a senha.", email };
  }

  if (senha.length < 6) {
    return { erro: "A senha precisa ter pelo menos 6 caracteres.", email };
  }

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
  });

  if (error) {
    return { erro: traduzirErroDeCadastro(error.message), email };
  }

  // Se a confirmação de e-mail estiver ligada no painel do Supabase, o
  // cadastro dá certo mas ninguém entra ainda — vem sessão vazia. Aviso em
  // vez de redirecionar para uma tela que vai expulsar a pessoa.
  if (!data.session) {
    return {
      erro: "Conta criada! Confirme o seu e-mail antes de entrar.",
      email,
    };
  }

  redirect("/estudos");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  redirect("/entrar");
}

function traduzirErroDeCadastro(mensagem: string) {
  const texto = mensagem.toLowerCase();

  if (texto.includes("already registered") || texto.includes("already been")) {
    return "Este e-mail já tem uma conta. Tente entrar.";
  }
  if (texto.includes("invalid") && texto.includes("email")) {
    return "Esse e-mail não parece válido.";
  }
  if (texto.includes("password")) {
    return "A senha precisa ter pelo menos 6 caracteres.";
  }

  return "Não foi possível criar a conta. Tente de novo.";
}

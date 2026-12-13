"use server";

import { revalidatePath } from "next/cache";

import { exigirUsuario } from "@/lib/dal";
import { criarClienteServidor } from "@/lib/supabase/servidor";

export type EstadoEnviar = {
  erro?: string;
};

/**
 * Como nos estudos, TODA action confere o login de novo no topo. Uma
 * Server Action é, por baixo, um endereço que recebe POST: não basta a
 * página estar protegida, porque alguém pode chamar a action direto.
 *
 * Aqui tem uma segunda regra igualmente importante: o caminho do arquivo
 * é SEMPRE montado no servidor, com o usuario.id que veio do login. O
 * formulário nunca manda um caminho pronto. Se mandasse, alguém poderia
 * digitar a pasta de outra pessoa. (A RLS do Storage recusaria de novo,
 * mas o app não deve nem tentar.)
 */

// 5 MB, o mesmo número que está no supabase/schema.sql.
const TAMANHO_MAXIMO = 5 * 1024 * 1024;

const TIPOS_PERMITIDOS = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
];

const BUCKET = "arquivos";

// Esta faixa de códigos é onde moram os acentos depois que o
// normalize("NFD") os separa da letra. Escrevo a faixa com "new RegExp"
// para o código-fonte mostrar os códigos, e não os acentos soltos (que
// apareceriam como rabiscos em cima das aspas).
const ACENTOS_SOLTOS = new RegExp("[\u0300-\u036f]", "g");

/**
 * Deixa o nome do arquivo "sem graça" de propósito: tira acento, troca
 * espaço e qualquer símbolo estranho por hífen e deixa minúsculo. Isso
 * evita nome esquisito na URL e, principalmente, mata qualquer tentativa
 * de usar "/" ou ".." para escapar da própria pasta.
 */
function deixarNomeSeguro(nomeOriginal: string) {
  // O normalize("NFD") separa a letra do acento ("á" vira "a" + acento) e
  // o replace apaga os acentos soltos que sobraram.
  const semAcento = nomeOriginal
    .normalize("NFD")
    .replace(ACENTOS_SOLTOS, "");

  const limpo = semAcento
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 100);

  // Se sobrou nada (um nome todo de símbolos, por exemplo), uso um padrão.
  return limpo || "arquivo";
}

export async function enviarArquivo(
  _estadoAnterior: EstadoEnviar,
  formData: FormData,
): Promise<EstadoEnviar> {
  const usuario = await exigirUsuario();

  const arquivo = formData.get("arquivo");

  if (!(arquivo instanceof File) || arquivo.size === 0) {
    return { erro: "Escolha um arquivo." };
  }

  if (!TIPOS_PERMITIDOS.includes(arquivo.type)) {
    return { erro: "Só dá para enviar PDF ou imagem (PNG, JPG, WEBP ou GIF)." };
  }

  if (arquivo.size > TAMANHO_MAXIMO) {
    return { erro: "O arquivo é muito grande. O limite é 5 MB." };
  }

  const supabase = await criarClienteServidor();

  // O Date.now() na frente serve para dois arquivos com o mesmo nome não
  // brigarem por lugar — cada envio vira um arquivo novo.
  const caminho = `${usuario.id}/${Date.now()}-${deixarNomeSeguro(arquivo.name)}`;

  const { error } = await supabase.storage.from(BUCKET).upload(caminho, arquivo, {
    contentType: arquivo.type,
    // false = nunca sobrescrever. Combina com o schema.sql não ter
    // política de update no Storage.
    upsert: false,
  });

  if (error) {
    return { erro: "Não foi possível enviar o arquivo. Tente de novo." };
  }

  revalidatePath("/arquivos");
  return {};
}

export async function excluirArquivo(formData: FormData) {
  const usuario = await exigirUsuario();

  const nome = String(formData.get("nome") ?? "");

  // Só o nome do arquivo entra, nunca um caminho. Barra ou ".." aqui
  // seria tentativa de sair da própria pasta.
  if (!nome || nome.includes("/") || nome.includes("..")) return;

  const supabase = await criarClienteServidor();
  await supabase.storage.from(BUCKET).remove([`${usuario.id}/${nome}`]);

  revalidatePath("/arquivos");
}

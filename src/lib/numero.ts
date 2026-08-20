import { prisma } from "@/lib/prisma";

/** Gera um número sequencial por documento, no formato PREFIXO-AAAA-0001. */
export async function proximoNumero(chave: "ORC" | "OS" | "VEN"): Promise<string> {
  const ano = new Date().getFullYear();
  const id = `${chave}-${ano}`;
  const contador = await prisma.contador.upsert({
    where: { chave: id },
    create: { chave: id, valor: 1 },
    update: { valor: { increment: 1 } },
  });
  return `${chave}-${ano}-${String(contador.valor).padStart(4, "0")}`;
}

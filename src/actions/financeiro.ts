"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { parseData, parseNumero } from "@/lib/format";

export async function salvarContaPagar(form: FormData) {
  const id = Number(form.get("id") ?? 0);
  const fornecedorId = Number(form.get("fornecedorId") ?? 0);
  const dados = {
    descricao: String(form.get("descricao") ?? "").trim(),
    categoria: String(form.get("categoria") ?? "").trim() || null,
    fornecedorId: fornecedorId || null,
    valor: parseNumero(form.get("valor")),
    vencimento: parseData(form.get("vencimento")) ?? new Date(),
    observacoes: String(form.get("observacoes") ?? "").trim() || null,
  };

  if (id) {
    await prisma.contaPagar.update({ where: { id }, data: dados });
  } else {
    await prisma.contaPagar.create({ data: dados });
  }
  revalidatePath("/financeiro/pagar");
}

export async function baixarContaPagar(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.contaPagar.update({
    where: { id },
    data: { status: "PAGO", pagamento: parseData(form.get("pagamento")) ?? new Date() },
  });
  revalidatePath("/financeiro/pagar");
}

export async function estornarContaPagar(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.contaPagar.update({ where: { id }, data: { status: "PENDENTE", pagamento: null } });
  revalidatePath("/financeiro/pagar");
}

export async function excluirContaPagar(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.contaPagar.delete({ where: { id } });
  revalidatePath("/financeiro/pagar");
}

export async function salvarContaReceber(form: FormData) {
  const id = Number(form.get("id") ?? 0);
  const dados = {
    descricao: String(form.get("descricao") ?? "").trim(),
    clienteNome: String(form.get("clienteNome") ?? "").trim() || null,
    forma: String(form.get("forma") ?? "").trim() || null,
    valor: parseNumero(form.get("valor")),
    vencimento: parseData(form.get("vencimento")) ?? new Date(),
    observacoes: String(form.get("observacoes") ?? "").trim() || null,
  };

  if (id) {
    await prisma.contaReceber.update({ where: { id }, data: dados });
  } else {
    await prisma.contaReceber.create({ data: dados });
  }
  revalidatePath("/financeiro/receber");
}

export async function baixarContaReceber(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.contaReceber.update({
    where: { id },
    data: { status: "RECEBIDO", recebimento: parseData(form.get("recebimento")) ?? new Date() },
  });
  revalidatePath("/financeiro/receber");
}

export async function estornarContaReceber(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.contaReceber.update({ where: { id }, data: { status: "PENDENTE", recebimento: null } });
  revalidatePath("/financeiro/receber");
}

export async function excluirContaReceber(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.contaReceber.delete({ where: { id } });
  revalidatePath("/financeiro/receber");
}

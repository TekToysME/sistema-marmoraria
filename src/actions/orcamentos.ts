"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { proximoNumero } from "@/lib/numero";
import { quantidadeEfetiva, type ItemDocumento } from "@/lib/tipos";

export type OrcamentoPayload = {
  id?: number;
  clienteId: number;
  status: string;
  validadeDias: number;
  desconto: number;
  observacoes: string;
  itens: ItemDocumento[];
};

function somaItens(itens: ItemDocumento[]): number {
  return Number(itens.reduce((acc, item) => acc + (item.total || 0), 0).toFixed(2));
}

export async function salvarOrcamento(payload: OrcamentoPayload): Promise<{ erro: string } | void> {
  if (!payload.clienteId) return { erro: "Selecione um cliente" };
  if (!payload.itens.length) return { erro: "Inclua ao menos um item" };

  const total = Number((somaItens(payload.itens) - (payload.desconto || 0)).toFixed(2));
  const itens = {
    create: payload.itens.map((item) => ({
      produtoId: item.produtoId,
      descricao: item.descricao,
      unidade: item.unidade,
      largura: item.largura,
      altura: item.altura,
      quantidade: item.quantidade,
      precoUnit: item.precoUnit,
      total: item.total,
    })),
  };

  let id = payload.id ?? 0;
  if (id) {
    await prisma.orcamentoItem.deleteMany({ where: { orcamentoId: id } });
    await prisma.orcamento.update({
      where: { id },
      data: {
        clienteId: payload.clienteId,
        status: payload.status,
        validadeDias: payload.validadeDias,
        desconto: payload.desconto,
        observacoes: payload.observacoes || null,
        total,
        itens,
      },
    });
  } else {
    const criado = await prisma.orcamento.create({
      data: {
        numero: await proximoNumero("ORC"),
        clienteId: payload.clienteId,
        status: payload.status,
        validadeDias: payload.validadeDias,
        desconto: payload.desconto,
        observacoes: payload.observacoes || null,
        total,
        itens,
      },
    });
    id = criado.id;
  }

  revalidatePath("/orcamentos");
  redirect(`/orcamentos/${id}`);
}

export async function alterarStatusOrcamento(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.orcamento.update({ where: { id }, data: { status: String(form.get("status")) } });
  revalidatePath("/orcamentos");
  revalidatePath(`/orcamentos/${id}`);
}

export async function excluirOrcamento(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.orcamento.delete({ where: { id } });
  revalidatePath("/orcamentos");
  redirect("/orcamentos");
}

/** Cria uma ordem de serviço a partir de um orçamento aprovado. */
export async function gerarOsDoOrcamento(form: FormData) {
  const id = Number(form.get("id"));
  const orcamento = await prisma.orcamento.findUniqueOrThrow({ where: { id }, include: { itens: true } });

  const os = await prisma.ordemServico.create({
    data: {
      numero: await proximoNumero("OS"),
      clienteId: orcamento.clienteId,
      orcamentoId: orcamento.id,
      descricao: `Gerada do orçamento ${orcamento.numero}`,
      total: orcamento.total,
      itens: {
        create: orcamento.itens.map((item) => ({
          produtoId: item.produtoId,
          descricao: item.descricao,
          unidade: item.unidade,
          quantidade: quantidadeEfetiva(item),
          precoUnit: item.precoUnit,
          total: item.total,
        })),
      },
    },
  });

  revalidatePath("/os");
  redirect(`/os/${os.id}`);
}

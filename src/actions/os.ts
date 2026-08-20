"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { proximoNumero } from "@/lib/numero";
import { quantidadeEfetiva, type ItemDocumento } from "@/lib/tipos";

export type OsPayload = {
  id?: number;
  clienteId: number;
  status: string;
  dataPrevisao: string;
  responsavel: string;
  enderecoObra: string;
  descricao: string;
  observacoes: string;
  itens: ItemDocumento[];
};

export async function salvarOs(payload: OsPayload): Promise<{ erro: string } | void> {
  if (!payload.clienteId) return { erro: "Selecione um cliente" };

  const total = Number(payload.itens.reduce((acc, item) => acc + (item.total || 0), 0).toFixed(2));
  const itens = {
    create: payload.itens.map((item) => ({
      produtoId: item.produtoId,
      descricao: item.descricao,
      unidade: item.unidade,
      quantidade: quantidadeEfetiva(item),
      precoUnit: item.precoUnit,
      total: item.total,
    })),
  };
  const dados = {
    clienteId: payload.clienteId,
    status: payload.status,
    dataPrevisao: payload.dataPrevisao ? new Date(`${payload.dataPrevisao}T00:00:00.000Z`) : null,
    dataConclusao: payload.status === "CONCLUIDA" || payload.status === "ENTREGUE" ? new Date() : null,
    responsavel: payload.responsavel || null,
    enderecoObra: payload.enderecoObra || null,
    descricao: payload.descricao || null,
    observacoes: payload.observacoes || null,
    total,
  };

  let id = payload.id ?? 0;
  if (id) {
    await prisma.ordemServicoItem.deleteMany({ where: { osId: id } });
    await prisma.ordemServico.update({ where: { id }, data: { ...dados, itens } });
  } else {
    const criada = await prisma.ordemServico.create({
      data: { ...dados, numero: await proximoNumero("OS"), itens },
    });
    id = criada.id;
  }

  revalidatePath("/os");
  redirect(`/os/${id}`);
}

export async function alterarStatusOs(form: FormData) {
  const id = Number(form.get("id"));
  const status = String(form.get("status"));
  await prisma.ordemServico.update({
    where: { id },
    data: {
      status,
      dataConclusao: status === "CONCLUIDA" || status === "ENTREGUE" ? new Date() : null,
    },
  });
  revalidatePath("/os");
  revalidatePath(`/os/${id}`);
}

export async function excluirOs(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.ordemServico.delete({ where: { id } });
  revalidatePath("/os");
  redirect("/os");
}

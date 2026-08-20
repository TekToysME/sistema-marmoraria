"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { proximoNumero } from "@/lib/numero";
import { brl } from "@/lib/format";
import { quantidadeEfetiva, type ItemDocumento } from "@/lib/tipos";

export type PagamentoPayload = {
  forma: string;
  parcelas: number;
  valor: number;
  primeiroVenc: string;
};

export type VendaPayload = {
  clienteId: number;
  orcamentoId?: number | null;
  desconto: number;
  acrescimo: number;
  observacoes: string;
  itens: ItemDocumento[];
  pagamentos: PagamentoPayload[];
  gerarOs: boolean;
};

const FORMAS_A_VISTA = ["DINHEIRO", "PIX", "DEBITO", "TRANSFERENCIA"];

function adicionarMeses(data: Date, meses: number): Date {
  const nova = new Date(data);
  nova.setMonth(nova.getMonth() + meses);
  return nova;
}

/** Registra a venda, suas parcelas de pagamento e as contas a receber correspondentes. */
export async function registrarVenda(payload: VendaPayload): Promise<{ erro: string } | void> {
  if (!payload.clienteId) return { erro: "Selecione um cliente" };
  if (!payload.itens.length) return { erro: "Inclua ao menos um item" };
  if (!payload.pagamentos.length) return { erro: "Informe a forma de pagamento" };

  const subtotal = Number(payload.itens.reduce((acc, item) => acc + (item.total || 0), 0).toFixed(2));
  const total = Number((subtotal - (payload.desconto || 0) + (payload.acrescimo || 0)).toFixed(2));
  const totalPago = Number(payload.pagamentos.reduce((acc, p) => acc + (p.valor || 0), 0).toFixed(2));
  if (Math.abs(totalPago - total) > 0.01) {
    return {
      erro: `A soma dos pagamentos (${brl(totalPago)}) precisa ser igual ao total da venda (${brl(total)})`,
    };
  }

  const cliente = await prisma.cliente.findUniqueOrThrow({ where: { id: payload.clienteId } });

  const venda = await prisma.venda.create({
    data: {
      numero: await proximoNumero("VEN"),
      clienteId: payload.clienteId,
      orcamentoId: payload.orcamentoId || null,
      status: "FINALIZADA",
      subtotal,
      desconto: payload.desconto || 0,
      acrescimo: payload.acrescimo || 0,
      total,
      observacoes: payload.observacoes || null,
      itens: {
        create: payload.itens.map((item) => ({
          produtoId: item.produtoId,
          descricao: item.descricao,
          unidade: item.unidade,
          quantidade: quantidadeEfetiva(item),
          precoUnit: item.precoUnit,
          total: item.total,
        })),
      },
      pagamentos: {
        create: payload.pagamentos.map((p) => ({
          forma: p.forma,
          parcelas: p.parcelas || 1,
          valor: p.valor,
          primeiroVenc: p.primeiroVenc ? new Date(`${p.primeiroVenc}T00:00:00.000Z`) : new Date(),
        })),
      },
    },
  });

  const contas = payload.pagamentos.flatMap((pagamento) => {
    const parcelas = Math.max(1, pagamento.parcelas || 1);
    const base = new Date(
      pagamento.primeiroVenc ? `${pagamento.primeiroVenc}T00:00:00.000Z` : new Date().toISOString(),
    );
    const valorParcela = Number((pagamento.valor / parcelas).toFixed(2));
    const aVista = FORMAS_A_VISTA.includes(pagamento.forma) && parcelas === 1;

    return Array.from({ length: parcelas }, (_, indice) => {
      const ultima = indice === parcelas - 1;
      const valor = ultima
        ? Number((pagamento.valor - valorParcela * (parcelas - 1)).toFixed(2))
        : valorParcela;
      return {
        descricao: `Venda ${venda.numero} - ${pagamento.forma} ${indice + 1}/${parcelas}`,
        clienteNome: cliente.nome,
        vendaId: venda.id,
        forma: pagamento.forma,
        parcela: indice + 1,
        totalParcelas: parcelas,
        valor,
        vencimento: adicionarMeses(base, indice),
        status: aVista ? "RECEBIDO" : "PENDENTE",
        recebimento: aVista ? new Date() : null,
      };
    });
  });

  await prisma.contaReceber.createMany({ data: contas });

  for (const item of payload.itens) {
    if (!item.produtoId) continue;
    const produto = await prisma.produto.findUnique({ where: { id: item.produtoId } });
    if (produto?.tipo !== "PRODUTO") continue;
    const quantidade = quantidadeEfetiva(item);
    await prisma.produto.update({
      where: { id: item.produtoId },
      data: { estoque: { decrement: quantidade } },
    });
  }

  if (payload.orcamentoId) {
    await prisma.orcamento.update({ where: { id: payload.orcamentoId }, data: { status: "CONVERTIDO" } });
  }

  if (payload.gerarOs) {
    await prisma.ordemServico.create({
      data: {
        numero: await proximoNumero("OS"),
        clienteId: payload.clienteId,
        vendaId: venda.id,
        orcamentoId: payload.orcamentoId || null,
        descricao: `Gerada da venda ${venda.numero}`,
        total,
        itens: {
          create: payload.itens.map((item) => ({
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
  }

  revalidatePath("/vendas");
  revalidatePath("/financeiro/receber");
  redirect(`/vendas/${venda.id}`);
}

export async function cancelarVenda(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.venda.update({ where: { id }, data: { status: "CANCELADA" } });
  await prisma.contaReceber.updateMany({
    where: { vendaId: id, status: "PENDENTE" },
    data: { status: "CANCELADO" },
  });
  revalidatePath("/vendas");
  revalidatePath(`/vendas/${id}`);
  revalidatePath("/financeiro/receber");
}

export async function excluirVenda(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.venda.delete({ where: { id } });
  revalidatePath("/vendas");
  revalidatePath("/financeiro/receber");
  redirect("/vendas");
}

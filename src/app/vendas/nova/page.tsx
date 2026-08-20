import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import VendaForm from "@/components/VendaForm";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NovaVendaPage({ searchParams }: { searchParams: { orcamento?: string } }) {
  const [clientes, produtos] = await Promise.all([
    prisma.cliente.findMany({ where: { ativo: true }, orderBy: { nome: "asc" } }),
    prisma.produto.findMany({ where: { ativo: true }, orderBy: { descricao: "asc" } }),
  ]);

  if (clientes.length === 0) {
    return (
      <div>
        <PageHeader titulo="Nova venda" />
        <div className="card">
          Cadastre um cliente antes de vender.{" "}
          <Link href="/clientes" className="underline">
            Ir para clientes
          </Link>
        </div>
      </div>
    );
  }

  const orcamento = searchParams.orcamento
    ? await prisma.orcamento.findUnique({
        where: { id: Number(searchParams.orcamento) },
        include: { itens: true },
      })
    : null;

  return (
    <div>
      <PageHeader titulo="Nova venda" descricao="Itens, desconto e formas de pagamento" />
      <VendaForm
        clientes={clientes}
        produtos={produtos}
        orcamento={
          orcamento
            ? {
                id: orcamento.id,
                numero: orcamento.numero,
                clienteId: orcamento.clienteId,
                desconto: orcamento.desconto,
                itens: orcamento.itens.map((item) => ({
                  produtoId: item.produtoId,
                  descricao: item.descricao,
                  unidade: item.unidade,
                  largura: item.largura,
                  altura: item.altura,
                  quantidade: item.quantidade,
                  precoUnit: item.precoUnit,
                  total: item.total,
                })),
              }
            : undefined
        }
      />
    </div>
  );
}

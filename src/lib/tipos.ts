export type ItemDocumento = {
  produtoId: number | null;
  descricao: string;
  unidade: string;
  largura: number;
  altura: number;
  quantidade: number;
  precoUnit: number;
  total: number;
};

export const UNIDADES = ["M2", "ML", "UN", "PC", "H", "KG"];

export const FORMAS_PAGAMENTO = [
  "DINHEIRO",
  "PIX",
  "DEBITO",
  "CREDITO",
  "BOLETO",
  "TRANSFERENCIA",
  "CHEQUE",
  "CREDIARIO",
];

export const STATUS_ORCAMENTO = ["RASCUNHO", "ENVIADO", "APROVADO", "REPROVADO", "CONVERTIDO"];
export const STATUS_OS = ["ABERTA", "EM_PRODUCAO", "CONCLUIDA", "ENTREGUE", "CANCELADA"];
export const STATUS_VENDA = ["ABERTA", "FINALIZADA", "CANCELADA"];

/** Em M2 com medidas informadas a quantidade multiplica a área; caso contrário vale a quantidade pura. */
export function quantidadeEfetiva(
  item: Pick<ItemDocumento, "unidade" | "largura" | "altura" | "quantidade">,
): number {
  const usaMedidas = item.unidade === "M2" && item.largura > 0 && item.altura > 0;
  const area = usaMedidas ? item.largura * item.altura : 1;
  return Number((area * (item.quantidade || 0)).toFixed(4));
}

export function totalItem(
  item: Pick<ItemDocumento, "unidade" | "largura" | "altura" | "quantidade" | "precoUnit">,
): number {
  return Number((quantidadeEfetiva(item) * (item.precoUnit || 0)).toFixed(2));
}

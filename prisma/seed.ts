import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.emitente.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      razaoSocial: "Marmoraria Modelo Ltda",
      nomeFantasia: "Marmoraria Modelo",
      cnpj: "12.345.678/0001-90",
      inscEstadual: "ISENTO",
      regimeTributario: "Simples Nacional",
      telefone: "(11) 4002-8922",
      email: "contato@marmorariamodelo.com.br",
      logradouro: "Av. das Pedras",
      numero: "1500",
      bairro: "Distrito Industrial",
      cidade: "São Paulo",
      uf: "SP",
      cep: "01000-000",
      observacoes: "Prazo de entrega a combinar. Medidas confirmadas na medição final.",
    },
  });

  const produtos = [
    { codigo: "GR-001", descricao: "Granito Preto São Gabriel", tipo: "PRODUTO", unidade: "M2", precoVenda: 690, precoCusto: 380, estoque: 40, material: "Granito" },
    { codigo: "MR-001", descricao: "Mármore Branco Carrara", tipo: "PRODUTO", unidade: "M2", precoVenda: 1290, precoCusto: 820, estoque: 18, material: "Mármore" },
    { codigo: "QZ-001", descricao: "Quartzo Branco Prime", tipo: "PRODUTO", unidade: "M2", precoVenda: 1490, precoCusto: 950, estoque: 12, material: "Quartzo" },
    { codigo: "SV-001", descricao: "Instalação de bancada", tipo: "SERVICO", unidade: "UN", precoVenda: 250, precoCusto: 120, estoque: 0 },
    { codigo: "SV-002", descricao: "Acabamento de borda reta", tipo: "SERVICO", unidade: "ML", precoVenda: 45, precoCusto: 18, estoque: 0 },
  ];

  for (const produto of produtos) {
    await prisma.produto.upsert({
      where: { codigo: produto.codigo },
      update: {},
      create: produto,
    });
  }

  const clientes = [
    { nome: "João da Silva", tipoPessoa: "F", documento: "123.456.789-00", telefone: "(11) 99999-1111", cidade: "São Paulo", uf: "SP" },
    { nome: "Construtora Alfa Ltda", tipoPessoa: "J", documento: "98.765.432/0001-10", telefone: "(11) 3333-2222", cidade: "Guarulhos", uf: "SP" },
  ];

  for (const cliente of clientes) {
    const existente = await prisma.cliente.findFirst({ where: { nome: cliente.nome } });
    if (!existente) await prisma.cliente.create({ data: cliente });
  }

  const fornecedor = await prisma.fornecedor.findFirst({ where: { nome: "Pedreira Serra Azul" } });
  if (!fornecedor) {
    await prisma.fornecedor.create({
      data: { nome: "Pedreira Serra Azul", documento: "11.222.333/0001-44", telefone: "(31) 3222-1000" },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (erro) => {
    console.error(erro);
    await prisma.$disconnect();
    process.exit(1);
  });

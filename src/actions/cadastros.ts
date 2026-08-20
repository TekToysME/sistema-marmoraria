"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { parseNumero } from "@/lib/format";

function texto(form: FormData, campo: string): string {
  return String(form.get(campo) ?? "").trim();
}

function textoOpcional(form: FormData, campo: string): string | null {
  const valor = texto(form, campo);
  return valor ? valor : null;
}

export async function salvarEmitente(form: FormData) {
  const dados = {
    razaoSocial: texto(form, "razaoSocial"),
    nomeFantasia: textoOpcional(form, "nomeFantasia"),
    cnpj: textoOpcional(form, "cnpj"),
    inscEstadual: textoOpcional(form, "inscEstadual"),
    inscMunicipal: textoOpcional(form, "inscMunicipal"),
    regimeTributario: textoOpcional(form, "regimeTributario"),
    telefone: textoOpcional(form, "telefone"),
    email: textoOpcional(form, "email"),
    site: textoOpcional(form, "site"),
    logradouro: textoOpcional(form, "logradouro"),
    numero: textoOpcional(form, "numero"),
    complemento: textoOpcional(form, "complemento"),
    bairro: textoOpcional(form, "bairro"),
    cidade: textoOpcional(form, "cidade"),
    uf: textoOpcional(form, "uf"),
    cep: textoOpcional(form, "cep"),
    logoUrl: textoOpcional(form, "logoUrl"),
    observacoes: textoOpcional(form, "observacoes"),
  };

  await prisma.emitente.upsert({
    where: { id: 1 },
    create: { id: 1, ...dados },
    update: dados,
  });
  revalidatePath("/emitente");
}

export async function salvarCliente(form: FormData) {
  const id = Number(form.get("id") ?? 0);
  const dados = {
    nome: texto(form, "nome"),
    tipoPessoa: texto(form, "tipoPessoa") || "F",
    documento: textoOpcional(form, "documento"),
    telefone: textoOpcional(form, "telefone"),
    email: textoOpcional(form, "email"),
    logradouro: textoOpcional(form, "logradouro"),
    numero: textoOpcional(form, "numero"),
    complemento: textoOpcional(form, "complemento"),
    bairro: textoOpcional(form, "bairro"),
    cidade: textoOpcional(form, "cidade"),
    uf: textoOpcional(form, "uf"),
    cep: textoOpcional(form, "cep"),
    observacoes: textoOpcional(form, "observacoes"),
  };

  if (id) {
    await prisma.cliente.update({ where: { id }, data: dados });
  } else {
    await prisma.cliente.create({ data: dados });
  }
  revalidatePath("/clientes");
}

export async function excluirCliente(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.cliente.update({ where: { id }, data: { ativo: false } });
  revalidatePath("/clientes");
}

export async function salvarFornecedor(form: FormData) {
  const id = Number(form.get("id") ?? 0);
  const dados = {
    nome: texto(form, "nome"),
    documento: textoOpcional(form, "documento"),
    telefone: textoOpcional(form, "telefone"),
    email: textoOpcional(form, "email"),
    observacoes: textoOpcional(form, "observacoes"),
  };

  if (id) {
    await prisma.fornecedor.update({ where: { id }, data: dados });
  } else {
    await prisma.fornecedor.create({ data: dados });
  }
  revalidatePath("/fornecedores");
}

export async function excluirFornecedor(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.fornecedor.update({ where: { id }, data: { ativo: false } });
  revalidatePath("/fornecedores");
}

export async function salvarProduto(form: FormData) {
  const id = Number(form.get("id") ?? 0);
  const dados = {
    codigo: textoOpcional(form, "codigo"),
    descricao: texto(form, "descricao"),
    tipo: texto(form, "tipo") || "PRODUTO",
    unidade: texto(form, "unidade") || "M2",
    precoVenda: parseNumero(form.get("precoVenda")),
    precoCusto: parseNumero(form.get("precoCusto")),
    estoque: parseNumero(form.get("estoque")),
    material: textoOpcional(form, "material"),
    observacoes: textoOpcional(form, "observacoes"),
  };

  if (id) {
    await prisma.produto.update({ where: { id }, data: dados });
  } else {
    await prisma.produto.create({ data: dados });
  }
  revalidatePath("/produtos");
}

export async function excluirProduto(form: FormData) {
  const id = Number(form.get("id"));
  await prisma.produto.update({ where: { id }, data: { ativo: false } });
  revalidatePath("/produtos");
}

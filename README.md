# Sistema Marmoraria

Sistema web completo de gestão para marmorarias: cadastro do emitente, produtos e serviços,
orçamentos, ordens de serviço, tela de venda com formas de pagamento, gerenciador de vendas e
financeiro (contas a pagar e contas a receber geradas automaticamente pela venda).

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Prisma ORM + SQLite (arquivo local, sem servidor de banco)

## Como rodar

```bash
npm install
npx prisma migrate deploy   # cria o banco prisma/dev.db
npm run seed                # dados de exemplo (opcional)
npm run dev                 # http://localhost:3000
```

Variável de ambiente (arquivo `.env`):

```
DATABASE_URL="file:./dev.db"
```

## Módulos

| Módulo | Rota | O que faz |
| --- | --- | --- |
| Painel | `/` | Vendas do mês, a receber, a pagar, OS em andamento |
| Emitente | `/emitente` | Dados da empresa impressos nos documentos |
| Clientes | `/clientes` | Cadastro com endereço e documento |
| Fornecedores | `/fornecedores` | Usados nas contas a pagar |
| Produtos e serviços | `/produtos` | Preço de venda/custo, unidade (M2, ML, UN...), estoque |
| Orçamentos | `/orcamentos` | Proposta com cálculo por m² (largura x altura), status e impressão |
| Ordens de serviço | `/os` | Produção/instalação, previsão, responsável, status |
| Venda | `/vendas/nova` | Itens, desconto/acréscimo e múltiplas formas de pagamento parceladas |
| Gerenciador de vendas | `/vendas` | Filtros por cliente, período e status + totais recebidos/a receber |
| Contas a receber | `/financeiro/receber` | Parcelas geradas pela venda + lançamentos manuais, baixa e estorno |
| Contas a pagar | `/financeiro/pagar` | Despesas por fornecedor/categoria, baixa e estorno |

## Regras de negócio principais

- Itens em `M2` calculam `largura x altura x quantidade`; nas demais unidades vale a quantidade.
- Ao finalizar a venda, a soma das formas de pagamento precisa ser igual ao total.
- Cada forma de pagamento gera uma conta a receber por parcela (vencimentos mensais).
  Formas à vista (dinheiro, pix, débito, transferência) em 1x já nascem como `RECEBIDO`.
- Venda baixa o estoque dos itens do tipo `PRODUTO` e pode gerar a OS automaticamente.
- Orçamento aprovado pode virar venda (`Gerar venda`) ou OS (`Gerar ordem de serviço`).
- Cancelar a venda cancela as parcelas pendentes no contas a receber.

Orçamentos, OS e vendas têm botão **Imprimir / PDF** com o cabeçalho do emitente.

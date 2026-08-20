import Link from "next/link";

export default function PageHeader({
  titulo,
  descricao,
  acao,
}: {
  titulo: string;
  descricao?: string;
  acao?: { href: string; label: string };
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h1 className="titulo">{titulo}</h1>
        {descricao ? <p className="text-sm text-slate-500">{descricao}</p> : null}
      </div>
      {acao ? (
        <Link href={acao.href} className="btn no-print">
          {acao.label}
        </Link>
      ) : null}
    </div>
  );
}

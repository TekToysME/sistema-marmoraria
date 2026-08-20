export function brl(valor: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor || 0);
}

export function dataBR(data: Date | string | null | undefined): string {
  if (!data) return "-";
  const d = typeof data === "string" ? new Date(data) : data;
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(d);
}

export function inputDate(data: Date | string | null | undefined): string {
  if (!data) return "";
  const d = typeof data === "string" ? new Date(data) : data;
  return d.toISOString().slice(0, 10);
}

export function parseNumero(valor: FormDataEntryValue | null | undefined): number {
  if (valor === null || valor === undefined) return 0;
  const texto = String(valor).trim().replace(/\./g, "").replace(",", ".");
  const n = Number(texto);
  return Number.isFinite(n) ? n : 0;
}

export function parseData(valor: FormDataEntryValue | null | undefined): Date | null {
  const texto = String(valor ?? "").trim();
  if (!texto) return null;
  return new Date(`${texto}T00:00:00.000Z`);
}

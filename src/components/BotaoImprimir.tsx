"use client";

export default function BotaoImprimir() {
  return (
    <button type="button" className="btn-sec no-print" onClick={() => window.print()}>
      Imprimir / PDF
    </button>
  );
}

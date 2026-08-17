"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type EntryData = {
  data: string;
  ligacoes: number;
  reunioesMarcadas: number;
  reunioesRealizadas: number;
  bolo: number;
  ativacao: number;
  desistiu: number;
};

export function hoje(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const CAMPOS: { key: keyof EntryData; rotulo: string }[] = [
  { key: "ligacoes", rotulo: "Ligações" },
  { key: "reunioesMarcadas", rotulo: "Reuniões marcadas" },
  { key: "reunioesRealizadas", rotulo: "Reuniões realizadas" },
  { key: "bolo", rotulo: "Bolo (não compareceu)" },
  { key: "ativacao", rotulo: "Ativação" },
  { key: "desistiu", rotulo: "Desistiu" },
];

export default function DailyEntryForm({
  entries,
  data,
  onDataChange,
}: {
  entries: EntryData[];
  data: string;
  onDataChange: (d: string) => void;
}) {
  const router = useRouter();
  const existente = entries.find((e) => e.data === data);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [loading, setLoading] = useState(false);

  function valorCampo(key: keyof EntryData): string {
    if (valores[`${data}:${key}`] !== undefined) return valores[`${data}:${key}`];
    if (existente) return String(existente[key] ?? 0);
    return "";
  }

  function trocarData(nova: string) {
    onDataChange(nova);
    setMsg(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    const payload = {
      data,
      ligacoes: parseInt(valorCampo("ligacoes") || "0", 10),
      reunioesMarcadas: parseInt(valorCampo("reunioesMarcadas") || "0", 10),
      reunioesRealizadas: parseInt(valorCampo("reunioesRealizadas") || "0", 10),
      bolo: parseInt(valorCampo("bolo") || "0", 10),
      ativacao: parseInt(valorCampo("ativacao") || "0", 10),
      desistiu: parseInt(valorCampo("desistiu") || "0", 10),
    };
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json().catch(() => null);
      setMsg({ tipo: "erro", texto: d?.erro ?? "Erro ao salvar" });
      return;
    }
    setMsg({ tipo: "ok", texto: "Registro salvo!" });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} id="registro-dia" className="card p-4 sm:p-5 scroll-mt-20">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-display text-xl tracking-wider text-cream">Registro do dia</h3>
        <input
          type="date"
          className="input w-auto py-1.5 text-sm"
          value={data}
          max={hoje()}
          onChange={(e) => trocarData(e.target.value)}
        />
      </div>
      {existente && (
        <p className="mb-3 text-xs text-neon-gold">
          Editando o registro de {data.split("-").reverse().join("/")} — salvar vai atualizá-lo.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CAMPOS.map((c) => (
          <div key={c.key}>
            <label className="label" htmlFor={c.key}>{c.rotulo}</label>
            <input
              id={c.key}
              type="number"
              min={0}
              inputMode="numeric"
              className="input font-mono"
              placeholder="0"
              value={valorCampo(c.key)}
              onChange={(e) => setValores((v) => ({ ...v, [`${data}:${c.key}`]: e.target.value }))}
            />
          </div>
        ))}
      </div>
      {msg && (
        <p className={`mt-3 text-sm ${msg.tipo === "ok" ? "text-neon-teal" : "text-neon-red"}`}>
          {msg.texto}
        </p>
      )}
      <button type="submit" className="btn-primary mt-4 w-full sm:w-auto" disabled={loading}>
        {loading ? "Salvando..." : existente ? "Atualizar registro" : "Salvar registro"}
      </button>
    </form>
  );
}

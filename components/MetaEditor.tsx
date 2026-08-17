"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MetaEditor({
  userId,
  metaLigacoes,
  metaReunioes,
  metaCaptacaoBruta,
  metaCaptacaoLiquida,
}: {
  userId: number;
  metaLigacoes: number;
  metaReunioes: number;
  metaCaptacaoBruta: number;
  metaCaptacaoLiquida: number;
}) {
  const router = useRouter();
  const [lig, setLig] = useState(String(metaLigacoes));
  const [reu, setReu] = useState(String(metaReunioes));
  const [bruta, setBruta] = useState(String(metaCaptacaoBruta));
  const [liquida, setLiquida] = useState(String(metaCaptacaoLiquida));
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    const res = await fetch("/api/master/metas", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        metaLigacoes: parseInt(lig || "0", 10),
        metaReunioes: parseInt(reu || "0", 10),
        metaCaptacaoBruta: parseFloat(bruta || "0"),
        metaCaptacaoLiquida: parseFloat(liquida || "0"),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json().catch(() => null);
      setMsg({ tipo: "erro", texto: d?.erro ?? "Erro ao salvar" });
      return;
    }
    setMsg({ tipo: "ok", texto: "Metas atualizadas!" });
    router.refresh();
  }

  return (
    <form onSubmit={handleSave}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="label">Ligações</label>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            className="input font-mono"
            value={lig}
            onChange={(e) => setLig(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Reuniões</label>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            className="input font-mono"
            value={reu}
            onChange={(e) => setReu(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Capt. bruta (R$)</label>
          <input
            type="number"
            min={0}
            step="1000"
            inputMode="numeric"
            className="input font-mono"
            value={bruta}
            onChange={(e) => setBruta(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Capt. líquida (R$)</label>
          <input
            type="number"
            min={0}
            step="1000"
            inputMode="numeric"
            className="input font-mono"
            value={liquida}
            onChange={(e) => setLiquida(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Salvando..." : "Salvar metas"}
        </button>
        {msg && (
          <p className={`text-sm ${msg.tipo === "ok" ? "text-neon-teal" : "text-neon-red"}`}>
            {msg.texto}
          </p>
        )}
      </div>
    </form>
  );
}

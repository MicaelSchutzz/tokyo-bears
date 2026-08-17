"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type NivelCfg = {
  nivel: string;
  metaLigacoesPadrao: number;
  metaReunioesPadrao: number;
  metaCaptacaoBrutaPadrao: number;
  metaCaptacaoLiquidaPadrao: number;
};

const ROTULOS: Record<string, string> = { JUNIOR: "Júnior", PLENO: "Pleno", SENIOR: "Sênior" };

function LinhaNivel({ cfg }: { cfg: NivelCfg }) {
  const router = useRouter();
  const [lig, setLig] = useState(String(cfg.metaLigacoesPadrao));
  const [reu, setReu] = useState(String(cfg.metaReunioesPadrao));
  const [bruta, setBruta] = useState(String(cfg.metaCaptacaoBrutaPadrao));
  const [liquida, setLiquida] = useState(String(cfg.metaCaptacaoLiquidaPadrao));
  const [status, setStatus] = useState<"idle" | "saving" | "ok" | "erro">("idle");

  async function salvar() {
    setStatus("saving");
    const res = await fetch("/api/master/niveis", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nivel: cfg.nivel,
        metaLigacoesPadrao: parseInt(lig || "0", 10),
        metaReunioesPadrao: parseInt(reu || "0", 10),
        metaCaptacaoBrutaPadrao: parseFloat(bruta || "0"),
        metaCaptacaoLiquidaPadrao: parseFloat(liquida || "0"),
      }),
    });
    setStatus(res.ok ? "ok" : "erro");
    if (res.ok) router.refresh();
  }

  return (
    <div className="border-b border-edge/50 py-3 last:border-0">
      <p className="mb-2 font-display text-lg tracking-wider text-neon-gold">
        {ROTULOS[cfg.nivel] ?? cfg.nivel}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:items-end">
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
        <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
          <button onClick={salvar} className="btn-secondary" disabled={status === "saving"}>
            {status === "saving" ? "..." : "Salvar"}
          </button>
          {status === "ok" && <span className="text-sm text-neon-teal">✓</span>}
          {status === "erro" && <span className="text-sm text-neon-red">erro</span>}
        </div>
      </div>
    </div>
  );
}

export default function NivelDefaultsEditor({ configs }: { configs: NivelCfg[] }) {
  return (
    <div>
      <p className="mb-1 text-xs text-muted">
        Valores herdados por novos assessores no cadastro. Não altera metas de quem já está
        cadastrado.
      </p>
      {configs.map((c) => (
        <LinhaNivel key={c.nivel} cfg={c} />
      ))}
    </div>
  );
}

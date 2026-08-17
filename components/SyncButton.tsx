"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SyncResult } from "@/lib/sheets";

export default function SyncButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SyncResult | null>(null);

  async function handleSync() {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/master/sync", { method: "POST" });
      const data = (await res.json()) as SyncResult;
      setResult(data);
      if (data.sucesso) router.refresh();
    } catch {
      setResult({
        sucesso: false,
        mensagem: "Erro de rede ao sincronizar.",
        atualizados: [],
        naoEncontrados: [],
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={handleSync} className="btn-secondary" disabled={loading}>
        {loading ? "Sincronizando..." : "⟳ Sincronizar com Google Sheets"}
      </button>
      {result && (
        <div
          className={`mt-3 rounded-lg border p-3 text-sm ${
            result.sucesso ? "border-neon-teal/40 text-neon-teal" : "border-neon-red/40 text-neon-red"
          }`}
        >
          <p>{result.mensagem}</p>
          {result.naoEncontrados.length > 0 && (
            <div className="mt-2 text-neon-gold">
              <p className="font-semibold">Nomes da planilha sem assessor cadastrado:</p>
              <ul className="ml-4 list-disc">
                {result.naoEncontrados.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-muted">
                O nome cadastrado do assessor precisa bater com o da planilha (maiúsculas/minúsculas e
                acentos são ignorados).
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

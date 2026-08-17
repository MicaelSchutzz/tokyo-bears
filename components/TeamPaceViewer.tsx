"use client";

import { useState } from "react";
import Link from "next/link";
import PaceCard from "@/components/PaceCard";
import type { Pace } from "@/lib/pace";

export type PaceItem = {
  id: number;
  nome: string;
  nivel: string | null;
  paceLig: Pace;
  paceReu: Pace;
};

const NIVEL: Record<string, string> = { JUNIOR: "Júnior", PLENO: "Pleno", SENIOR: "Sênior" };

export default function TeamPaceViewer({ itens }: { itens: PaceItem[] }) {
  const [selecionado, setSelecionado] = useState<number>(itens[0]?.id ?? 0);
  const item = itens.find((i) => i.id === selecionado);

  if (itens.length === 0) return null;

  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl tracking-wider text-cream">Pace por assessor</h3>
        <select
          className="input w-auto py-1.5 text-sm"
          value={selecionado}
          onChange={(e) => setSelecionado(Number(e.target.value))}
        >
          {itens.map((i) => (
            <option key={i.id} value={i.id}>
              {i.nome}
              {i.nivel ? ` (${NIVEL[i.nivel] ?? i.nivel})` : ""}
            </option>
          ))}
        </select>
      </div>
      {item && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <PaceCard titulo="Ligações" pace={item.paceLig} />
            <PaceCard titulo="Reuniões marcadas" pace={item.paceReu} />
          </div>
          <div className="mt-3 text-right">
            <Link
              href={`/master/assessor/${item.id}`}
              className="text-sm text-neon-teal hover:underline"
            >
              Ver detalhes completos de {item.nome.split(" ")[0]} →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

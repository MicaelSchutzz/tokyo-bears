import type { Pace } from "@/lib/pace";

const STATUS_STYLE: Record<Pace["status"], { texto: string; cor: string; glow: string }> = {
  adiantado: { texto: "Adiantado", cor: "text-neon-teal", glow: "shadow-neon-teal" },
  em_dia: { texto: "Em dia", cor: "text-neon-gold", glow: "shadow-neon-gold" },
  atrasado: { texto: "Atrasado", cor: "text-neon-red", glow: "shadow-neon-red" },
};

export default function PaceCard({ titulo, pace }: { titulo: string; pace: Pace }) {
  const s = STATUS_STYLE[pace.status];
  const pct = pace.metaMensal > 0 ? Math.min((pace.realizado / pace.metaMensal) * 100, 100) : 0;
  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-xl tracking-wider text-cream">{titulo}</h3>
        <span className={`rounded-full border border-current px-2.5 py-0.5 text-xs font-semibold ${s.cor}`}>
          {s.texto}
        </span>
      </div>
      <div className="mb-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="stat-num text-cream">{pace.realizado}</p>
          <p className="text-[11px] uppercase tracking-wider text-muted">Realizado</p>
        </div>
        <div>
          <p className="stat-num text-muted">{pace.esperadoAteHoje}</p>
          <p className="text-[11px] uppercase tracking-wider text-muted">Esperado</p>
        </div>
        <div>
          <p className={`stat-num ${s.cor}`}>
            {pace.diferenca > 0 ? "+" : ""}
            {pace.diferenca}
          </p>
          <p className="text-[11px] uppercase tracking-wider text-muted">Diferença</p>
        </div>
      </div>
      <div className="mb-2 h-2 overflow-hidden rounded-full bg-ink">
        <div
          className={`h-full rounded-full ${
            pace.status === "atrasado" ? "bg-neon-red" : pace.status === "em_dia" ? "bg-neon-gold" : "bg-neon-teal"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>
          Meta: <span className="font-mono text-cream">{pace.metaMensal}</span>
        </span>
        <span>
          Precisa de <span className="font-mono text-neon-gold">{pace.necessarioPorDiaRestante}</span>/dia útil (
          {pace.diasUteisRestantes} restantes)
        </span>
      </div>
    </div>
  );
}

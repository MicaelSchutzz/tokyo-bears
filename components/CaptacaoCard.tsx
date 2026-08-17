const fmtBRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export default function CaptacaoCard({
  titulo,
  kanji,
  valor,
  meta,
  cor,
}: {
  titulo: string;
  kanji: string;
  valor: number | null;
  meta: number;
  cor: "gold" | "teal";
}) {
  const corTexto = cor === "gold" ? "text-neon-gold" : "text-neon-teal";
  const corBarra = cor === "gold" ? "bg-neon-gold" : "bg-neon-teal";
  const pct = meta > 0 && valor !== null ? Math.max(Math.min((valor / meta) * 100, 100), 0) : 0;
  const falta = valor !== null ? Math.max(meta - valor, 0) : meta;
  const bateu = valor !== null && meta > 0 && valor >= meta;

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-wider text-muted">{titulo}</p>
        <span className="neon-sub text-xl">{kanji}</span>
      </div>
      <p className={`stat-num ${corTexto}`}>{valor !== null ? fmtBRL.format(valor) : "—"}</p>
      {meta > 0 ? (
        <>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink">
            <div className={`h-full rounded-full ${corBarra}`} style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-muted">
            <span>
              Meta: <span className="font-mono text-cream">{fmtBRL.format(meta)}</span>
            </span>
            {bateu ? (
              <span className="font-semibold text-neon-teal">Meta batida! 🎉</span>
            ) : (
              <span>
                Falta <span className={`font-mono ${corTexto}`}>{fmtBRL.format(falta)}</span>
              </span>
            )}
          </div>
        </>
      ) : (
        <p className="mt-2 text-xs text-muted">Meta de captação ainda não definida pelo líder.</p>
      )}
    </div>
  );
}

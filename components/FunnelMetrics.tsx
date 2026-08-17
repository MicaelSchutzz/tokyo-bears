export type Totais = {
  ligacoes: number;
  marcadas: number;
  realizadas: number;
  bolo: number;
  ativacao: number;
  desistiu: number;
  captacaoLiquida: number | null;
};

const fmtBRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

function razao(num: number, den: number): string {
  if (den <= 0) return "—";
  return (num / den).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

function pct(num: number, den: number): string {
  if (den <= 0) return "—";
  return ((num / den) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 0 }) + "%";
}

export default function FunnelMetrics({ totais }: { totais: Totais }) {
  const t = totais;
  const metricas: { valor: string; titulo: string; legenda: string; destaque?: boolean }[] = [
    {
      valor: razao(t.ligacoes, t.marcadas),
      titulo: "Ligações por reunião",
      legenda: "quantas ligações para marcar 1 reunião",
      destaque: true,
    },
    {
      valor: razao(t.realizadas, t.ativacao),
      titulo: "Reuniões por ativação",
      legenda: "quantas reuniões realizadas para ativar 1 cliente",
      destaque: true,
    },
    {
      valor: razao(t.ligacoes, t.ativacao),
      titulo: "Ligações por ativação",
      legenda: "esforço total de ligações para ativar 1 cliente",
      destaque: true,
    },
    {
      valor: pct(t.realizadas, t.marcadas),
      titulo: "Comparecimento",
      legenda: "reuniões realizadas ÷ marcadas",
    },
    {
      valor: pct(t.bolo, t.marcadas),
      titulo: "Taxa de bolo",
      legenda: "clientes que não compareceram",
    },
    {
      valor: pct(t.ativacao, t.realizadas),
      titulo: "Conversão pós-reunião",
      legenda: "ativações ÷ reuniões realizadas",
    },
    {
      valor:
        t.captacaoLiquida !== null && t.realizadas > 0
          ? fmtBRL.format(t.captacaoLiquida / t.realizadas)
          : "—",
      titulo: "Capt. líquida por reunião",
      legenda: "retorno médio de cada reunião realizada",
    },
    {
      valor:
        t.captacaoLiquida !== null && t.ativacao > 0
          ? fmtBRL.format(t.captacaoLiquida / t.ativacao)
          : "—",
      titulo: "Capt. líquida por ativação",
      legenda: "valor médio de cada cliente ativado",
    },
    {
      valor: String(t.desistiu),
      titulo: "Desistências no mês",
      legenda: "leads/clientes perdidos",
    },
  ];

  return (
    <div className="card p-4 sm:p-5">
      <h3 className="mb-1 font-display text-xl tracking-wider text-cream">Análise do funil</h3>
      <p className="mb-4 text-xs text-muted">
        Calculado sobre os registros do mês. Quanto menores as razões, mais eficiente o funil.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metricas.map((m) => (
          <div
            key={m.titulo}
            className={`rounded-lg border p-3 ${
              m.destaque ? "border-neon-red/40" : "border-edge"
            }`}
          >
            <p className={`stat-num ${m.destaque ? "text-neon-red" : "text-cream"}`}>{m.valor}</p>
            <p className="mt-0.5 text-xs font-medium text-cream">{m.titulo}</p>
            <p className="text-[11px] leading-tight text-muted">{m.legenda}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

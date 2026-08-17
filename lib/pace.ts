export type Pace = {
  metaMensal: number;
  realizado: number;
  esperadoAteHoje: number;
  diferenca: number; // realizado - esperado (positivo = adiantado)
  diasUteisTotais: number;
  diasUteisPassados: number;
  diasUteisRestantes: number;
  necessarioPorDiaRestante: number; // para bater a meta
  status: "adiantado" | "em_dia" | "atrasado";
};

function isBusinessDay(d: Date): boolean {
  const dow = d.getDay();
  return dow >= 1 && dow <= 5;
}

export function businessDaysInMonth(year: number, month: number): number {
  let count = 0;
  const d = new Date(year, month, 1);
  while (d.getMonth() === month) {
    if (isBusinessDay(d)) count++;
    d.setDate(d.getDate() + 1);
  }
  return count;
}

export function businessDaysElapsed(year: number, month: number, today: Date): number {
  let count = 0;
  const d = new Date(year, month, 1);
  const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  while (d.getMonth() === month && d <= limit) {
    if (isBusinessDay(d)) count++;
    d.setDate(d.getDate() + 1);
  }
  return count;
}

export function computePace(metaMensal: number, realizado: number, ref: Date = new Date()): Pace {
  const year = ref.getFullYear();
  const month = ref.getMonth();
  const total = businessDaysInMonth(year, month);
  const passados = businessDaysElapsed(year, month, ref);
  const restantes = total - passados;
  const esperado = total > 0 ? Math.round((metaMensal * passados) / total) : 0;
  const diferenca = realizado - esperado;
  const faltam = Math.max(metaMensal - realizado, 0);
  const necessario = restantes > 0 ? Math.ceil(faltam / restantes) : faltam;
  const status = diferenca > 0 ? "adiantado" : diferenca === 0 ? "em_dia" : "atrasado";
  return {
    metaMensal,
    realizado,
    esperadoAteHoje: esperado,
    diferenca,
    diasUteisTotais: total,
    diasUteisPassados: passados,
    diasUteisRestantes: restantes,
    necessarioPorDiaRestante: necessario,
    status,
  };
}

export function currentMonthRange(ref: Date = new Date()): { start: string; end: string; mesReferencia: string } {
  const y = ref.getFullYear();
  const m = ref.getMonth();
  const pad = (n: number) => String(n).padStart(2, "0");
  const lastDay = new Date(y, m + 1, 0).getDate();
  return {
    start: `${y}-${pad(m + 1)}-01`,
    end: `${y}-${pad(m + 1)}-${pad(lastDay)}`,
    mesReferencia: `${y}-${pad(m + 1)}`,
  };
}

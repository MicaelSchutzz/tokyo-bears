import type { EntryData } from "@/components/DailyEntryForm";

function fmtData(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export default function EntriesTable({
  entries,
  onEdit,
}: {
  entries: EntryData[];
  onEdit?: (data: string) => void;
}) {
  if (entries.length === 0) {
    return <p className="py-6 text-center text-sm text-muted">Nenhum registro neste mês ainda.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-edge text-left text-[11px] uppercase tracking-wider text-muted">
            <th className="py-2 pr-3">Data</th>
            <th className="py-2 pr-3 text-right">Ligações</th>
            <th className="py-2 pr-3 text-right">Marcadas</th>
            <th className="py-2 pr-3 text-right">Realizadas</th>
            <th className="py-2 pr-3 text-right">Bolo</th>
            <th className="py-2 pr-3 text-right">Ativação</th>
            <th className="py-2 pr-3 text-right">Desistiu</th>
            {onEdit && <th className="py-2" />}
          </tr>
        </thead>
        <tbody className="font-mono">
          {entries.map((e) => (
            <tr key={e.data} className="border-b border-edge/50">
              <td className="py-2 pr-3 font-body text-muted">{fmtData(e.data)}</td>
              <td className="py-2 pr-3 text-right text-cream">{e.ligacoes}</td>
              <td className="py-2 pr-3 text-right text-cream">{e.reunioesMarcadas}</td>
              <td className="py-2 pr-3 text-right text-cream">{e.reunioesRealizadas}</td>
              <td className="py-2 pr-3 text-right text-neon-red">{e.bolo}</td>
              <td className="py-2 pr-3 text-right text-neon-teal">{e.ativacao}</td>
              <td className="py-2 pr-3 text-right text-neon-red">{e.desistiu}</td>
              {onEdit && (
                <td className="py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onEdit(e.data)}
                    className="rounded border border-edge px-2 py-1 font-body text-xs text-neon-teal transition-colors hover:border-neon-teal"
                  >
                    Editar
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

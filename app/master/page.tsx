import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";
import { computePace, currentMonthRange } from "@/lib/pace";
import Header from "@/components/Header";
import SyncButton from "@/components/SyncButton";
import NivelDefaultsEditor from "@/components/NivelDefaultsEditor";
import TeamPaceViewer from "@/components/TeamPaceViewer";

export const dynamic = "force-dynamic";

const fmtBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const STATUS_COR = {
  atrasado: "text-neon-red",
  em_dia: "text-neon-gold",
  adiantado: "text-neon-teal",
} as const;

export default async function MasterPage() {
  const session = await getSessionInfo();
  if (!session) redirect("/login");
  if (session.papel !== "MASTER") redirect("/dashboard");

  const { start, end, mesReferencia } = currentMonthRange();

  const [assessores, configs, ultimoSync, masterUser] = await Promise.all([
    prisma.user.findMany({
      where: { papel: "ASSESSOR" },
      include: {
        entries: { where: { data: { gte: start, lte: end } } },
        captacoes: { where: { mesReferencia } },
      },
      orderBy: { nome: "asc" },
    }),
    prisma.nivelConfig.findMany({ orderBy: { nivel: "asc" } }),
    prisma.syncLog.findFirst({ orderBy: { executadoEm: "desc" } }),
    prisma.user.findUnique({ where: { id: session.userId } }),
  ]);

  const linhas = assessores
    .map((a) => {
      const totalLig = a.entries.reduce((s, e) => s + e.ligacoes, 0);
      const totalReu = a.entries.reduce((s, e) => s + e.reunioesMarcadas, 0);
      const paceLig = computePace(a.metaLigacoes, totalLig);
      const paceReu = computePace(a.metaReunioes, totalReu);
      const captacao = a.captacoes[0];
      // score de priorização: soma das diferenças relativas (mais negativo = mais atrasado)
      const score =
        (a.metaLigacoes > 0 ? paceLig.diferenca / a.metaLigacoes : 0) +
        (a.metaReunioes > 0 ? paceReu.diferenca / a.metaReunioes : 0);
      return { a, totalLig, totalReu, paceLig, paceReu, captacao, score };
    })
    .sort((x, y) => x.score - y.score);

  const totLig = linhas.reduce((s, l) => s + l.totalLig, 0);
  const totReu = linhas.reduce((s, l) => s + l.totalReu, 0);
  const totBruta = linhas.reduce((s, l) => s + (l.captacao?.captacaoBruta ?? 0), 0);
  const totLiquida = linhas.reduce((s, l) => s + (l.captacao?.captacaoLiquida ?? 0), 0);

  const naoEncontrados = ultimoSync?.naoEncontrados
    ? ultimoSync.naoEncontrados.split(";").map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <>
      <Header nome={session.nome} isMaster avatar={masterUser?.avatar} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl tracking-wider text-cream">Visão do time</h2>
            <p className="text-sm text-muted">
              Ordenado do mais atrasado para o mais adiantado
            </p>
          </div>
          <SyncButton />
        </div>

        {ultimoSync && (
          <p className="mb-4 text-xs text-muted">
            Última sincronização:{" "}
            {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(
              ultimoSync.executadoEm
            )}{" "}
            — {ultimoSync.sucesso ? "sucesso" : "falhou"}
            {naoEncontrados.length > 0 && (
              <span className="text-neon-gold">
                {" "}
                · nomes não encontrados: {naoEncontrados.join(", ")}
              </span>
            )}
          </p>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="card p-3 text-center">
            <p className="stat-num text-cream">{totLig}</p>
            <p className="text-[11px] uppercase tracking-wider text-muted">Ligações</p>
          </div>
          <div className="card p-3 text-center">
            <p className="stat-num text-cream">{totReu}</p>
            <p className="text-[11px] uppercase tracking-wider text-muted">Reuniões marc.</p>
          </div>
          <div className="card p-3 text-center">
            <p className="stat-num text-neon-gold">{fmtBRL.format(totBruta)}</p>
            <p className="text-[11px] uppercase tracking-wider text-muted">Capt. bruta</p>
          </div>
          <div className="card p-3 text-center">
            <p className="stat-num text-neon-teal">{fmtBRL.format(totLiquida)}</p>
            <p className="text-[11px] uppercase tracking-wider text-muted">Capt. líquida</p>
          </div>
        </div>

        <div className="mb-6">
          <TeamPaceViewer
            itens={linhas.map(({ a, paceLig, paceReu }) => ({
              id: a.id,
              nome: a.nome,
              nivel: a.nivel,
              paceLig,
              paceReu,
            }))}
          />
        </div>

        <div className="card mb-6 overflow-x-auto p-4 sm:p-5">
          <h3 className="mb-3 font-display text-xl tracking-wider text-cream">Assessores</h3>
          {linhas.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">
              Nenhum assessor cadastrado ainda. Compartilhe o link de cadastro com o time.
            </p>
          ) : (
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-edge text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="py-2 pr-3">Assessor</th>
                  <th className="py-2 pr-3 text-right">Ligações</th>
                  <th className="py-2 pr-3 text-right">Pace lig.</th>
                  <th className="py-2 pr-3 text-right">Reuniões</th>
                  <th className="py-2 pr-3 text-right">Pace reun.</th>
                  <th className="py-2 pr-3 text-right">Capt. líquida</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {linhas.map(({ a, totalLig, totalReu, paceLig, paceReu, captacao }) => (
                  <tr key={a.id} className="border-b border-edge/50">
                    <td className="py-2.5 pr-3">
                      <span className="text-cream">{a.nome}</span>
                      <span className="ml-2 text-xs text-muted">
                        {a.nivel === "JUNIOR" ? "Jr" : a.nivel === "PLENO" ? "Pl" : "Sr"}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-cream">
                      {totalLig}
                      <span className="text-muted">/{a.metaLigacoes}</span>
                    </td>
                    <td className={`py-2.5 pr-3 text-right font-mono ${STATUS_COR[paceLig.status]}`}>
                      {paceLig.diferenca > 0 ? "+" : ""}
                      {paceLig.diferenca}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-cream">
                      {totalReu}
                      <span className="text-muted">/{a.metaReunioes}</span>
                    </td>
                    <td className={`py-2.5 pr-3 text-right font-mono ${STATUS_COR[paceReu.status]}`}>
                      {paceReu.diferenca > 0 ? "+" : ""}
                      {paceReu.diferenca}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-neon-teal">
                      {captacao ? fmtBRL.format(captacao.captacaoLiquida) : "—"}
                      {captacao && a.metaCaptacaoLiquida > 0 && (
                        <span className="ml-1 text-xs text-muted">
                          ({Math.round((captacao.captacaoLiquida / a.metaCaptacaoLiquida) * 100)}%)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right">
                      <Link
                        href={`/master/assessor/${a.id}`}
                        className="text-xs text-neon-teal hover:underline"
                      >
                        Detalhes →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card p-4 sm:p-5">
          <h3 className="mb-2 font-display text-xl tracking-wider text-cream">
            Metas padrão por nível
          </h3>
          <NivelDefaultsEditor configs={configs} />
        </div>
      </main>
    </>
  );
}

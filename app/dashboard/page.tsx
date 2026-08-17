import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";
import { computePace, currentMonthRange } from "@/lib/pace";
import { fraseDoDia } from "@/lib/quotes";
import Header from "@/components/Header";
import PaceCard from "@/components/PaceCard";
import ActivityPanel from "@/components/ActivityPanel";
import CaptacaoCard from "@/components/CaptacaoCard";
import FunnelMetrics from "@/components/FunnelMetrics";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSessionInfo();
  if (!session) redirect("/login");
  if (session.papel === "MASTER") redirect("/master");

  const { start, end, mesReferencia } = currentMonthRange();

  const [user, entries, captacao] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.userId } }),
    prisma.dailyEntry.findMany({
      where: { userId: session.userId, data: { gte: start, lte: end } },
      orderBy: { data: "desc" },
    }),
    prisma.captacao.findUnique({
      where: { userId_mesReferencia: { userId: session.userId, mesReferencia } },
    }),
  ]);
  if (!user) redirect("/login");

  const totalLigacoes = entries.reduce((s, e) => s + e.ligacoes, 0);
  const totalMarcadas = entries.reduce((s, e) => s + e.reunioesMarcadas, 0);
  const totalRealizadas = entries.reduce((s, e) => s + e.reunioesRealizadas, 0);
  const totalBolo = entries.reduce((s, e) => s + e.bolo, 0);
  const totalAtivacao = entries.reduce((s, e) => s + e.ativacao, 0);
  const totalDesistiu = entries.reduce((s, e) => s + e.desistiu, 0);
  const paceLigacoes = computePace(user.metaLigacoes, totalLigacoes);
  const paceReunioes = computePace(user.metaReunioes, totalMarcadas);

  const nivelRotulo =
    user.nivel === "JUNIOR" ? "Júnior" : user.nivel === "PLENO" ? "Pleno" : "Sênior";

  return (
    <>
      <Header nome={user.nome} avatar={user.avatar} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-4">
          <h2 className="font-display text-3xl tracking-wider text-cream">
            Olá, {user.nome.split(" ")[0]}
          </h2>
          <p className="text-sm text-muted">
            Nível <span className="text-neon-gold">{nivelRotulo}</span> · Metas do mês definidas
            pelo líder
          </p>
        </div>

        <div className="card mb-6 border-neon-gold/30 p-4">
          <p className="neon-sub mb-1 text-[10px] tracking-[0.3em]">今日の言葉 · FRASE DO DIA</p>
          <p className="font-body italic text-neon-gold">&ldquo;{fraseDoDia()}&rdquo;</p>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <PaceCard titulo="Ligações" pace={paceLigacoes} />
          <PaceCard titulo="Reuniões marcadas" pace={paceReunioes} />
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <CaptacaoCard
            titulo="Captação bruta (mês)"
            kanji="捕獲"
            valor={captacao ? captacao.captacaoBruta : null}
            meta={user.metaCaptacaoBruta}
            cor="gold"
          />
          <CaptacaoCard
            titulo="Captação líquida (mês)"
            kanji="純額"
            valor={captacao ? captacao.captacaoLiquida : null}
            meta={user.metaCaptacaoLiquida}
            cor="teal"
          />
        </div>
        {!captacao && (
          <p className="-mt-4 mb-6 text-xs text-muted">
            Captação aparece aqui após a sincronização com o Google Sheets feita pelo líder.
          </p>
        )}

        <ActivityPanel entries={entries} />

        <div className="mt-6">
          <FunnelMetrics
            totais={{
              ligacoes: totalLigacoes,
              marcadas: totalMarcadas,
              realizadas: totalRealizadas,
              bolo: totalBolo,
              ativacao: totalAtivacao,
              desistiu: totalDesistiu,
              captacaoLiquida: captacao ? captacao.captacaoLiquida : null,
            }}
          />
        </div>
      </main>
    </>
  );
}

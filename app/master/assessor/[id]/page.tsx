import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";
import { computePace, currentMonthRange } from "@/lib/pace";
import Header from "@/components/Header";
import PaceCard from "@/components/PaceCard";
import EntriesTable from "@/components/EntriesTable";
import MetaEditor from "@/components/MetaEditor";
import CaptacaoCard from "@/components/CaptacaoCard";
import FunnelMetrics from "@/components/FunnelMetrics";

export const dynamic = "force-dynamic";

export default async function AssessorDetailPage({ params }: { params: { id: string } }) {
  const session = await getSessionInfo();
  if (!session) redirect("/login");
  if (session.papel !== "MASTER") redirect("/dashboard");

  const id = parseInt(params.id, 10);
  if (isNaN(id)) notFound();

  const { start, end, mesReferencia } = currentMonthRange();

  const masterUser = await prisma.user.findUnique({ where: { id: session.userId } });
  const user = await prisma.user.findUnique({
    where: { id, papel: "ASSESSOR" },
    include: {
      entries: { where: { data: { gte: start, lte: end } }, orderBy: { data: "desc" } },
      captacoes: { where: { mesReferencia } },
    },
  });
  if (!user) notFound();

  const totalLig = user.entries.reduce((s, e) => s + e.ligacoes, 0);
  const totalReu = user.entries.reduce((s, e) => s + e.reunioesMarcadas, 0);
  const totalRealizadas = user.entries.reduce((s, e) => s + e.reunioesRealizadas, 0);
  const totalBolo = user.entries.reduce((s, e) => s + e.bolo, 0);
  const totalAtivacao = user.entries.reduce((s, e) => s + e.ativacao, 0);
  const totalDesistiu = user.entries.reduce((s, e) => s + e.desistiu, 0);
  const paceLig = computePace(user.metaLigacoes, totalLig);
  const paceReu = computePace(user.metaReunioes, totalReu);
  const captacao = user.captacoes[0];

  const nivelRotulo =
    user.nivel === "JUNIOR" ? "Júnior" : user.nivel === "PLENO" ? "Pleno" : "Sênior";

  return (
    <>
      <Header nome={session.nome} isMaster avatar={masterUser?.avatar} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Link href="/master" className="mb-4 inline-block text-sm text-neon-teal hover:underline">
          ← Voltar para o time
        </Link>
        <div className="mb-6">
          <h2 className="font-display text-3xl tracking-wider text-cream">{user.nome}</h2>
          <p className="text-sm text-muted">
            Nível <span className="text-neon-gold">{nivelRotulo}</span> · usuário{" "}
            <span className="font-mono">{user.usuario}</span>
          </p>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <PaceCard titulo="Ligações" pace={paceLig} />
          <PaceCard titulo="Reuniões marcadas" pace={paceReu} />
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

        <div className="mb-6">
          <FunnelMetrics
            totais={{
              ligacoes: totalLig,
              marcadas: totalReu,
              realizadas: totalRealizadas,
              bolo: totalBolo,
              ativacao: totalAtivacao,
              desistiu: totalDesistiu,
              captacaoLiquida: captacao ? captacao.captacaoLiquida : null,
            }}
          />
        </div>

        <div className="card mb-6 p-4 sm:p-5">
          <h3 className="mb-3 font-display text-xl tracking-wider text-cream">Editar metas</h3>
          <MetaEditor
            userId={user.id}
            metaLigacoes={user.metaLigacoes}
            metaReunioes={user.metaReunioes}
            metaCaptacaoBruta={user.metaCaptacaoBruta}
            metaCaptacaoLiquida={user.metaCaptacaoLiquida}
          />
        </div>

        <div className="card p-4 sm:p-5">
          <h3 className="mb-3 font-display text-xl tracking-wider text-cream">
            Registros do mês
          </h3>
          <EntriesTable entries={user.entries} />
        </div>
      </main>
    </>
  );
}

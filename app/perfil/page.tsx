import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";
import Header from "@/components/Header";
import AvatarUpload from "@/components/AvatarUpload";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const session = await getSessionInfo();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user) redirect("/login");

  const nivelRotulo =
    user.nivel === "JUNIOR"
      ? "Júnior"
      : user.nivel === "PLENO"
        ? "Pleno"
        : user.nivel === "SENIOR"
          ? "Sênior"
          : "—";

  return (
    <>
      <Header nome={user.nome} isMaster={user.papel === "MASTER"} avatar={user.avatar} />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <Link
          href={user.papel === "MASTER" ? "/master" : "/dashboard"}
          className="mb-4 inline-block text-sm text-neon-teal hover:underline"
        >
          ← Voltar para o painel
        </Link>
        <h2 className="mb-6 font-display text-3xl tracking-wider text-cream">Meu perfil</h2>

        <div className="card mb-6 p-5">
          <h3 className="mb-4 font-display text-xl tracking-wider text-cream">Foto de perfil</h3>
          <AvatarUpload avatar={user.avatar} nome={user.nome} />
        </div>

        <div className="card p-5">
          <h3 className="mb-4 font-display text-xl tracking-wider text-cream">Dados</h3>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="label">Nome</dt>
              <dd className="text-cream">{user.nome}</dd>
            </div>
            <div>
              <dt className="label">Usuário</dt>
              <dd className="font-mono text-cream">{user.usuario}</dd>
            </div>
            <div>
              <dt className="label">Papel</dt>
              <dd className="text-cream">{user.papel === "MASTER" ? "Master" : "Assessor"}</dd>
            </div>
            <div>
              <dt className="label">Nível</dt>
              <dd className="text-neon-gold">{nivelRotulo}</dd>
            </div>
            {user.papel === "ASSESSOR" && (
              <>
                <div>
                  <dt className="label">Meta de ligações</dt>
                  <dd className="font-mono text-cream">{user.metaLigacoes}</dd>
                </div>
                <div>
                  <dt className="label">Meta de reuniões</dt>
                  <dd className="font-mono text-cream">{user.metaReunioes}</dd>
                </div>
              </>
            )}
          </dl>
          <p className="mt-4 text-xs text-muted">
            Nome e metas são gerenciados pelo líder do time.
          </p>
        </div>
      </main>
    </>
  );
}

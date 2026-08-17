import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const niveis = [
    {
      nivel: "JUNIOR",
      metaLigacoesPadrao: 400,
      metaReunioesPadrao: 20,
      metaCaptacaoBrutaPadrao: 1_000_000,
      metaCaptacaoLiquidaPadrao: 500_000,
    },
    {
      nivel: "PLENO",
      metaLigacoesPadrao: 600,
      metaReunioesPadrao: 30,
      metaCaptacaoBrutaPadrao: 2_000_000,
      metaCaptacaoLiquidaPadrao: 750_000,
    },
    {
      nivel: "SENIOR",
      metaLigacoesPadrao: 800,
      metaReunioesPadrao: 40,
      metaCaptacaoBrutaPadrao: 3_000_000,
      metaCaptacaoLiquidaPadrao: 1_000_000,
    },
  ];
  for (const cfg of niveis) {
    await prisma.nivelConfig.upsert({
      where: { nivel: cfg.nivel },
      update: {
        metaCaptacaoBrutaPadrao: cfg.metaCaptacaoBrutaPadrao,
        metaCaptacaoLiquidaPadrao: cfg.metaCaptacaoLiquidaPadrao,
      },
      create: cfg,
    });
  }

  // backfill: assessores sem meta de captação herdam o padrão do nível
  const assessores = await prisma.user.findMany({ where: { papel: "ASSESSOR" } });
  for (const a of assessores) {
    if (a.metaCaptacaoBruta === 0 && a.metaCaptacaoLiquida === 0 && a.nivel) {
      const cfg = niveis.find((n) => n.nivel === a.nivel);
      if (cfg) {
        await prisma.user.update({
          where: { id: a.id },
          data: {
            metaCaptacaoBruta: cfg.metaCaptacaoBrutaPadrao,
            metaCaptacaoLiquida: cfg.metaCaptacaoLiquidaPadrao,
          },
        });
      }
    }
  }

  const senhaHash = await bcrypt.hash("tokyobears123", 10);
  await prisma.user.upsert({
    where: { usuario: "master" },
    update: {},
    create: {
      nome: "Líder Tokyo Bears",
      usuario: "master",
      senhaHash,
      papel: "MASTER",
    },
  });

  console.log("Seed concluído.");
  console.log("Usuário master → login: master | senha: tokyobears123");
  console.log("IMPORTANTE: troque a senha do master em produção.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

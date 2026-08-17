import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";

const schema = z.object({
  nivel: z.enum(["JUNIOR", "PLENO", "SENIOR"]),
  metaLigacoesPadrao: z.number().int().min(0),
  metaReunioesPadrao: z.number().int().min(0),
  metaCaptacaoBrutaPadrao: z.number().min(0),
  metaCaptacaoLiquidaPadrao: z.number().min(0),
});

export async function PATCH(req: Request) {
  const session = await getSessionInfo();
  if (!session) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });
  if (session.papel !== "MASTER")
    return NextResponse.json({ erro: "Apenas o master edita metas padrão" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ erro: parsed.error.errors[0].message }, { status: 400 });
  }
  const { nivel, ...padroes } = parsed.data;

  await prisma.nivelConfig.upsert({
    where: { nivel },
    update: padroes,
    create: { nivel, ...padroes },
  });

  return NextResponse.json({ ok: true });
}

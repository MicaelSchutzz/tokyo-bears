import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";

const schema = z.object({
  userId: z.number().int().positive(),
  metaLigacoes: z.number().int().min(0),
  metaReunioes: z.number().int().min(0),
  metaCaptacaoBruta: z.number().min(0),
  metaCaptacaoLiquida: z.number().min(0),
});

export async function PATCH(req: Request) {
  const session = await getSessionInfo();
  if (!session) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });
  if (session.papel !== "MASTER")
    return NextResponse.json({ erro: "Apenas o master edita metas" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ erro: parsed.error.errors[0].message }, { status: 400 });
  }
  const { userId, ...metas } = parsed.data;

  await prisma.user.update({
    where: { id: userId },
    data: metas,
  });

  return NextResponse.json({ ok: true });
}

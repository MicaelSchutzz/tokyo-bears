import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";

const schema = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  ligacoes: z.number().int().min(0),
  reunioesMarcadas: z.number().int().min(0),
  reunioesRealizadas: z.number().int().min(0),
  bolo: z.number().int().min(0),
  ativacao: z.number().int().min(0),
  desistiu: z.number().int().min(0),
});

export async function POST(req: Request) {
  const session = await getSessionInfo();
  if (!session) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });
  if (session.papel !== "ASSESSOR")
    return NextResponse.json({ erro: "Apenas assessores registram atividade" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ erro: parsed.error.errors[0].message }, { status: 400 });
  }
  const { data, ...campos } = parsed.data;

  const entry = await prisma.dailyEntry.upsert({
    where: { userId_data: { userId: session.userId, data } },
    update: campos,
    create: { userId: session.userId, data, ...campos },
  });

  return NextResponse.json({ ok: true, entry });
}

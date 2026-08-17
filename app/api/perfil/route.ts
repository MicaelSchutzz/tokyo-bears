import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionInfo } from "@/lib/session";

const schema = z.object({
  avatar: z
    .string()
    .regex(/^data:image\/(png|jpeg|webp);base64,/, "Formato de imagem inválido")
    .max(400_000, "Imagem muito grande"),
});

export async function POST(req: Request) {
  const session = await getSessionInfo();
  if (!session) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ erro: parsed.error.errors[0].message }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: { avatar: parsed.data.avatar },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const session = await getSessionInfo();
  if (!session) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });

  await prisma.user.update({ where: { id: session.userId }, data: { avatar: null } });
  return NextResponse.json({ ok: true });
}

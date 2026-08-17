import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { syncCaptacaoFromSheets } from "@/lib/sheets";

const schema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo"),
  usuario: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Usuário deve ter ao menos 3 caracteres")
    .regex(/^[a-z0-9._-]+$/, "Use apenas letras, números, ponto, hífen ou underline"),
  senha: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
  nivel: z.enum(["JUNIOR", "PLENO", "SENIOR"]),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ erro: parsed.error.errors[0].message }, { status: 400 });
  }
  const { nome, usuario, senha, nivel } = parsed.data;

  const existente = await prisma.user.findUnique({ where: { usuario } });
  if (existente) {
    return NextResponse.json({ erro: "Este usuário já existe" }, { status: 409 });
  }

  const config = await prisma.nivelConfig.findUnique({ where: { nivel } });
  const senhaHash = await bcrypt.hash(senha, 10);

  await prisma.user.create({
    data: {
      nome,
      usuario,
      senhaHash,
      papel: "ASSESSOR",
      nivel,
      metaLigacoes: config?.metaLigacoesPadrao ?? 0,
      metaReunioes: config?.metaReunioesPadrao ?? 0,
      metaCaptacaoBruta: config?.metaCaptacaoBrutaPadrao ?? 0,
      metaCaptacaoLiquida: config?.metaCaptacaoLiquidaPadrao ?? 0,
    },
  });

  // puxa a captação do novo assessor na hora, se a planilha estiver configurada
  await syncCaptacaoFromSheets().catch(() => {});

  return NextResponse.json({ ok: true });
}

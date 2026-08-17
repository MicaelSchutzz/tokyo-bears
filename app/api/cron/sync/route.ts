import { NextResponse } from "next/server";
import { syncCaptacaoFromSheets } from "@/lib/sheets";

// Chamada pelo Vercel Cron (vercel.json). Protegida por CRON_SECRET.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }
  const result = await syncCaptacaoFromSheets();
  return NextResponse.json(result, { status: result.sucesso ? 200 : 422 });
}

import { NextResponse } from "next/server";
import { getSessionInfo } from "@/lib/session";
import { syncCaptacaoFromSheets } from "@/lib/sheets";

export async function POST() {
  const session = await getSessionInfo();
  if (!session) return NextResponse.json({ erro: "Não autenticado" }, { status: 401 });
  if (session.papel !== "MASTER")
    return NextResponse.json({ erro: "Apenas o master pode sincronizar" }, { status: 403 });

  const result = await syncCaptacaoFromSheets();
  return NextResponse.json(result, { status: result.sucesso ? 200 : 422 });
}

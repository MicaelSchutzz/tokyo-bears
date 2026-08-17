import fs from "fs";
import path from "path";
import { google } from "googleapis";
import { prisma } from "@/lib/prisma";
import { currentMonthRange } from "@/lib/pace";

export type SyncResult = {
  sucesso: boolean;
  mensagem: string;
  atualizados: { nome: string; bruta: number; liquida: number }[];
  naoEncontrados: string[];
};

function normalizeName(s: string): string {
  const decomposed = s.normalize("NFD");
  let out = "";
  for (const ch of decomposed) {
    const c = ch.charCodeAt(0);
    if (c >= 0x0300 && c <= 0x036f) continue;
    out += ch;
  }
  return out.replace(/\s+/g, " ").trim().toLowerCase();
}

function parseNumberBR(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return 0;
  const cleaned = v.replace(/[R$\s]/g, "");
  if (!cleaned) return 0;
  // formato BR: 1.234.567,89 → remove pontos de milhar, vírgula vira ponto
  if (cleaned.includes(",")) {
    return parseFloat(cleaned.replace(/\./g, "").replace(",", ".")) || 0;
  }
  return parseFloat(cleaned) || 0;
}

export async function syncCaptacaoFromSheets(): Promise<SyncResult> {
  const credPath = process.env.GOOGLE_SHEETS_CREDENTIALS_PATH;
  const credJson = process.env.GOOGLE_SHEETS_CREDENTIALS_JSON;
  const sheetId = process.env.GOOGLE_SHEETS_ID;

  if ((!credPath && !credJson) || !sheetId) {
    return {
      sucesso: false,
      mensagem:
        "Integração não configurada: defina GOOGLE_SHEETS_ID e as credenciais (GOOGLE_SHEETS_CREDENTIALS_PATH ou GOOGLE_SHEETS_CREDENTIALS_JSON) no ambiente.",
      atualizados: [],
      naoEncontrados: [],
    };
  }

  let credentials: object | undefined;
  let resolved: string | undefined;
  if (credJson) {
    try {
      credentials = JSON.parse(credJson);
    } catch {
      return {
        sucesso: false,
        mensagem: "GOOGLE_SHEETS_CREDENTIALS_JSON não contém um JSON válido.",
        atualizados: [],
        naoEncontrados: [],
      };
    }
  } else {
    resolved = path.isAbsolute(credPath!) ? credPath! : path.join(process.cwd(), credPath!);
    if (!fs.existsSync(resolved)) {
      return {
        sucesso: false,
        mensagem: `Arquivo de credenciais não encontrado em "${resolved}". Coloque o JSON da conta de serviço nesse caminho.`,
        atualizados: [],
        naoEncontrados: [],
      };
    }
  }

  const tab = process.env.GOOGLE_SHEETS_TAB || "Página1";
  const colNome = process.env.GOOGLE_SHEETS_COL_NOME || "A";
  const colBruta = process.env.GOOGLE_SHEETS_COL_BRUTA || "B";
  const colLiquida = process.env.GOOGLE_SHEETS_COL_LIQUIDA || "C";
  const primeiraLinha = parseInt(process.env.GOOGLE_SHEETS_PRIMEIRA_LINHA || "2", 10);

  try {
    const auth = new google.auth.GoogleAuth({
      ...(credentials ? { credentials } : { keyFile: resolved }),
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });
    const sheets = google.sheets({ version: "v4", auth });

    const cols = [colNome, colBruta, colLiquida];
    const ranges = cols.map((c) => `${tab}!${c}${primeiraLinha}:${c}`);
    const resp = await sheets.spreadsheets.values.batchGet({
      spreadsheetId: sheetId,
      ranges,
    });

    const [nomes, brutas, liquidas] = (resp.data.valueRanges ?? []).map(
      (vr) => vr.values?.map((row) => row[0]) ?? []
    );

    const users = await prisma.user.findMany({ where: { papel: "ASSESSOR" } });
    const byName = new Map(users.map((u) => [normalizeName(u.nome), u]));

    const { mesReferencia } = currentMonthRange();
    const atualizados: SyncResult["atualizados"] = [];
    const naoEncontrados: string[] = [];

    for (let i = 0; i < (nomes?.length ?? 0); i++) {
      const rawNome = nomes[i];
      if (!rawNome || !String(rawNome).trim()) continue;
      const user = byName.get(normalizeName(String(rawNome)));
      if (!user) {
        naoEncontrados.push(String(rawNome).trim());
        continue;
      }
      const bruta = parseNumberBR(brutas?.[i]);
      const liquida = parseNumberBR(liquidas?.[i]);
      await prisma.captacao.upsert({
        where: { userId_mesReferencia: { userId: user.id, mesReferencia } },
        update: { captacaoBruta: bruta, captacaoLiquida: liquida, sincronizadoEm: new Date() },
        create: {
          userId: user.id,
          mesReferencia,
          captacaoBruta: bruta,
          captacaoLiquida: liquida,
        },
      });
      atualizados.push({ nome: user.nome, bruta, liquida });
    }

    const mensagem = `Sincronização concluída: ${atualizados.length} assessor(es) atualizado(s)${
      naoEncontrados.length ? `, ${naoEncontrados.length} nome(s) não encontrado(s)` : ""
    }.`;

    await prisma.syncLog.create({
      data: { sucesso: true, mensagem, naoEncontrados: naoEncontrados.join("; ") },
    });

    return { sucesso: true, mensagem, atualizados, naoEncontrados };
  } catch (e: any) {
    const mensagem = `Erro ao acessar o Google Sheets: ${e?.message ?? String(e)}. Verifique se a planilha foi compartilhada com o e-mail da conta de serviço.`;
    await prisma.syncLog.create({ data: { sucesso: false, mensagem } }).catch(() => {});
    return { sucesso: false, mensagem, atualizados: [], naoEncontrados: [] };
  }
}

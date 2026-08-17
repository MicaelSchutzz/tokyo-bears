const globalForCron = globalThis as unknown as { cronStarted?: boolean };

export function ensureCronStarted() {
  if (globalForCron.cronStarted) return;
  globalForCron.cronStarted = true;

  const cronExpr = process.env.SHEETS_SYNC_CRON;
  if (!cronExpr) return;

  import("node-cron").then(async (mod) => {
    const cron = mod.default;
    if (!cron.validate(cronExpr)) {
      console.warn(`[sheets-sync] Expressão cron inválida em SHEETS_SYNC_CRON: "${cronExpr}"`);
      return;
    }
    const { syncCaptacaoFromSheets } = await import("@/lib/sheets");
    cron.schedule(cronExpr, async () => {
      console.log("[sheets-sync] Executando sincronização agendada...");
      const r = await syncCaptacaoFromSheets();
      console.log(`[sheets-sync] ${r.mensagem}`);
    });
    console.log(`[sheets-sync] Sincronização automática agendada: "${cronExpr}"`);
  });
}

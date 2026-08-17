// Uso: npx tsx scripts/trocar-senha-master.ts "NovaSenhaForte"
import fs from "fs";

async function main() {
  for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)="?([^"]*)"?$/);
    if (m) process.env[m[1]] = m[2];
  }
  const senha = process.argv[2];
  if (!senha || senha.length < 10) {
    console.error("Informe uma senha com pelo menos 10 caracteres:");
    console.error('  npx tsx scripts/trocar-senha-master.ts "SuaSenhaForte"');
    process.exit(1);
  }
  const { PrismaClient } = await import("@prisma/client");
  const bcrypt = (await import("bcryptjs")).default;
  const p = new PrismaClient();
  await p.user.update({
    where: { usuario: "master" },
    data: { senhaHash: await bcrypt.hash(senha, 10) },
  });
  console.log("Senha do master atualizada com sucesso.");
  await p.$disconnect();
}

main();

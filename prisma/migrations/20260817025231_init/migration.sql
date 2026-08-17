-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "papel" TEXT NOT NULL DEFAULT 'ASSESSOR',
    "nivel" TEXT,
    "metaLigacoes" INTEGER NOT NULL DEFAULT 0,
    "metaReunioes" INTEGER NOT NULL DEFAULT 0,
    "metaCaptacaoBruta" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "metaCaptacaoLiquida" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "avatar" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyEntry" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "data" TEXT NOT NULL,
    "ligacoes" INTEGER NOT NULL DEFAULT 0,
    "reunioesMarcadas" INTEGER NOT NULL DEFAULT 0,
    "reunioesRealizadas" INTEGER NOT NULL DEFAULT 0,
    "bolo" INTEGER NOT NULL DEFAULT 0,
    "inicioTrabalho" TEXT,
    "ativacao" INTEGER NOT NULL DEFAULT 0,
    "desistiu" INTEGER NOT NULL DEFAULT 0,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Captacao" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "mesReferencia" TEXT NOT NULL,
    "captacaoBruta" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "captacaoLiquida" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "origem" TEXT NOT NULL DEFAULT 'google_sheets',
    "sincronizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Captacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NivelConfig" (
    "nivel" TEXT NOT NULL,
    "metaLigacoesPadrao" INTEGER NOT NULL,
    "metaReunioesPadrao" INTEGER NOT NULL,
    "metaCaptacaoBrutaPadrao" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "metaCaptacaoLiquidaPadrao" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "NivelConfig_pkey" PRIMARY KEY ("nivel")
);

-- CreateTable
CREATE TABLE "SyncLog" (
    "id" SERIAL NOT NULL,
    "executadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sucesso" BOOLEAN NOT NULL,
    "mensagem" TEXT NOT NULL,
    "naoEncontrados" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "SyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_usuario_key" ON "User"("usuario");

-- CreateIndex
CREATE UNIQUE INDEX "DailyEntry_userId_data_key" ON "DailyEntry"("userId", "data");

-- CreateIndex
CREATE UNIQUE INDEX "Captacao_userId_mesReferencia_key" ON "Captacao"("userId", "mesReferencia");

-- AddForeignKey
ALTER TABLE "DailyEntry" ADD CONSTRAINT "DailyEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Captacao" ADD CONSTRAINT "Captacao_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

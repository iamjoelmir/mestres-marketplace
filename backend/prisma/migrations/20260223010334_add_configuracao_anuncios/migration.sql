-- CreateTable
CREATE TABLE `Configuracao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nomeProjeto` VARCHAR(191) NOT NULL DEFAULT 'Mestres da Obra',
    `corPrimaria` VARCHAR(191) NOT NULL DEFAULT '#F97316',
    `corSecundaria` VARCHAR(191) NOT NULL DEFAULT '#FB923C',
    `logoUrl` VARCHAR(191) NULL,
    `faviconUrl` VARCHAR(191) NULL,
    `anunciosAtivos` BOOLEAN NOT NULL DEFAULT false,
    `updatedAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Anuncio` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `titulo` VARCHAR(191) NOT NULL,
    `imagemUrl` VARCHAR(191) NOT NULL,
    `linkDestino` VARCHAR(191) NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `posicao` INTEGER NOT NULL DEFAULT 0,
    `horaInicio` VARCHAR(191) NULL,
    `horaFim` VARCHAR(191) NULL,
    `dataInicio` DATETIME(3) NULL,
    `dataFim` DATETIME(3) NULL,
    `visualizacoes` INTEGER NOT NULL DEFAULT 0,
    `cliques` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Anuncio_ativo_idx`(`ativo`),
    INDEX `Anuncio_posicao_idx`(`posicao`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MetricaAnuncio` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `anuncioId` INTEGER NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `ip` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `MetricaAnuncio_anuncioId_idx`(`anuncioId`),
    INDEX `MetricaAnuncio_tipo_idx`(`tipo`),
    INDEX `MetricaAnuncio_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `MetricaAnuncio` ADD CONSTRAINT `MetricaAnuncio_anuncioId_fkey` FOREIGN KEY (`anuncioId`) REFERENCES `Anuncio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

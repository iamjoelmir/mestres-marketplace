-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `senha` VARCHAR(191) NOT NULL,
    `telefone` VARCHAR(191) NOT NULL,
    `role` ENUM('CLIENTE', 'PROFISSIONAL', 'ADMIN') NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    INDEX `User_email_idx`(`email`),
    INDEX `User_role_idx`(`role`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PerfilCliente` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `cidade` VARCHAR(191) NOT NULL,
    `estado` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `PerfilCliente_userId_key`(`userId`),
    INDEX `PerfilCliente_cidade_idx`(`cidade`),
    INDEX `PerfilCliente_estado_idx`(`estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PerfilProfissional` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `fotoPerfil` VARCHAR(191) NULL,
    `cidade` VARCHAR(191) NOT NULL,
    `estado` VARCHAR(191) NOT NULL,
    `regiao` VARCHAR(191) NOT NULL,
    `valorDiaria` DOUBLE NOT NULL,
    `valorMetroQuadrado` DOUBLE NULL,
    `telefoneWhatsApp` VARCHAR(191) NOT NULL,
    `aceitaLigacao` BOOLEAN NOT NULL DEFAULT true,
    `disponibilidade` ENUM('DISPONIVEL', 'OCUPADO') NOT NULL DEFAULT 'DISPONIVEL',
    `statusAprovacao` ENUM('PENDENTE', 'APROVADO', 'BLOQUEADO') NOT NULL DEFAULT 'PENDENTE',
    `instagram` VARCHAR(191) NULL,
    `facebook` VARCHAR(191) NULL,
    `descricao` TEXT NULL,
    `historiaProfissional` TEXT NULL,
    `anosExperiencia` INTEGER NULL,
    `cnpj` VARCHAR(191) NULL,
    `totalVisualizacoes` INTEGER NOT NULL DEFAULT 0,
    `totalContatos` INTEGER NOT NULL DEFAULT 0,
    `totalWhatsappCliques` INTEGER NOT NULL DEFAULT 0,
    `totalLigacoes` INTEGER NOT NULL DEFAULT 0,
    `scorePopularidade` DOUBLE NOT NULL DEFAULT 0,
    `mediaAvaliacoes` DOUBLE NOT NULL DEFAULT 0,
    `totalAvaliacoes` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `PerfilProfissional_userId_key`(`userId`),
    INDEX `PerfilProfissional_cidade_idx`(`cidade`),
    INDEX `PerfilProfissional_estado_idx`(`estado`),
    INDEX `PerfilProfissional_regiao_idx`(`regiao`),
    INDEX `PerfilProfissional_scorePopularidade_idx`(`scorePopularidade`),
    INDEX `PerfilProfissional_statusAprovacao_idx`(`statusAprovacao`),
    INDEX `PerfilProfissional_disponibilidade_idx`(`disponibilidade`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Categoria` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `descricao` VARCHAR(191) NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Categoria_nome_key`(`nome`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProfissaoProfissional` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `profissionalId` INTEGER NOT NULL,
    `categoriaId` INTEGER NOT NULL,
    `principal` BOOLEAN NOT NULL DEFAULT false,

    INDEX `ProfissaoProfissional_profissionalId_idx`(`profissionalId`),
    INDEX `ProfissaoProfissional_categoriaId_idx`(`categoriaId`),
    UNIQUE INDEX `ProfissaoProfissional_profissionalId_categoriaId_key`(`profissionalId`, `categoriaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TipoObraProfissional` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `profissionalId` INTEGER NOT NULL,
    `tipoObra` ENUM('PEQUENA', 'MEDIA', 'GRANDE', 'REPAROS') NOT NULL,

    INDEX `TipoObraProfissional_profissionalId_idx`(`profissionalId`),
    UNIQUE INDEX `TipoObraProfissional_profissionalId_tipoObra_key`(`profissionalId`, `tipoObra`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PortfolioImagem` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `profissionalId` INTEGER NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `descricao` VARCHAR(191) NULL,
    `ordem` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PortfolioImagem_profissionalId_idx`(`profissionalId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Avaliacao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `clienteId` INTEGER NOT NULL,
    `profissionalId` INTEGER NOT NULL,
    `estrelas` INTEGER NOT NULL,
    `comentario` TEXT NULL,
    `resposta` TEXT NULL,
    `curtidas` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Avaliacao_profissionalId_idx`(`profissionalId`),
    INDEX `Avaliacao_estrelas_idx`(`estrelas`),
    UNIQUE INDEX `Avaliacao_clienteId_profissionalId_key`(`clienteId`, `profissionalId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Favorito` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `clienteId` INTEGER NOT NULL,
    `profissionalId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Favorito_clienteId_idx`(`clienteId`),
    INDEX `Favorito_profissionalId_idx`(`profissionalId`),
    UNIQUE INDEX `Favorito_clienteId_profissionalId_key`(`clienteId`, `profissionalId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Contato` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `clienteId` INTEGER NOT NULL,
    `profissionalId` INTEGER NOT NULL,
    `tipoContato` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Contato_clienteId_idx`(`clienteId`),
    INDEX `Contato_profissionalId_idx`(`profissionalId`),
    INDEX `Contato_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RankingLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `profissionalId` INTEGER NOT NULL,
    `score` DOUBLE NOT NULL,
    `posicao` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `RankingLog_profissionalId_idx`(`profissionalId`),
    INDEX `RankingLog_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Badge` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `descricao` VARCHAR(191) NOT NULL,
    `icone` VARCHAR(191) NOT NULL,
    `cor` VARCHAR(191) NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Badge_nome_key`(`nome`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BadgeProfissional` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `profissionalId` INTEGER NOT NULL,
    `badgeId` INTEGER NOT NULL,
    `dataInicio` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dataFim` DATETIME(3) NULL,

    INDEX `BadgeProfissional_profissionalId_idx`(`profissionalId`),
    UNIQUE INDEX `BadgeProfissional_profissionalId_badgeId_key`(`profissionalId`, `badgeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Regiao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `cidade` VARCHAR(191) NOT NULL,
    `estado` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,

    INDEX `Regiao_cidade_estado_idx`(`cidade`, `estado`),
    UNIQUE INDEX `Regiao_cidade_estado_nome_key`(`cidade`, `estado`, `nome`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Cidade` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `estado` VARCHAR(191) NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,

    INDEX `Cidade_estado_idx`(`estado`),
    UNIQUE INDEX `Cidade_nome_estado_key`(`nome`, `estado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `PerfilCliente` ADD CONSTRAINT `PerfilCliente_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PerfilProfissional` ADD CONSTRAINT `PerfilProfissional_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProfissaoProfissional` ADD CONSTRAINT `ProfissaoProfissional_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProfissaoProfissional` ADD CONSTRAINT `ProfissaoProfissional_categoriaId_fkey` FOREIGN KEY (`categoriaId`) REFERENCES `Categoria`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TipoObraProfissional` ADD CONSTRAINT `TipoObraProfissional_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PortfolioImagem` ADD CONSTRAINT `PortfolioImagem_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Avaliacao` ADD CONSTRAINT `Avaliacao_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `PerfilCliente`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Avaliacao` ADD CONSTRAINT `Avaliacao_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Favorito` ADD CONSTRAINT `Favorito_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `PerfilCliente`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Favorito` ADD CONSTRAINT `Favorito_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Contato` ADD CONSTRAINT `Contato_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `PerfilCliente`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Contato` ADD CONSTRAINT `Contato_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RankingLog` ADD CONSTRAINT `RankingLog_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BadgeProfissional` ADD CONSTRAINT `BadgeProfissional_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BadgeProfissional` ADD CONSTRAINT `BadgeProfissional_badgeId_fkey` FOREIGN KEY (`badgeId`) REFERENCES `Badge`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

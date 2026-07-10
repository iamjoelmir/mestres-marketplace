-- CreateTable
CREATE TABLE `SolicitacaoOrcamento` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `clienteId` INTEGER NOT NULL,
    `profissionalId` INTEGER NOT NULL,
    `nomeCliente` VARCHAR(191) NOT NULL,
    `tamanhoObra` ENUM('PEQUENA', 'MEDIA', 'GRANDE', 'REPAROS') NOT NULL,
    `endereco` VARCHAR(191) NOT NULL,
    `tipoSolicitacao` VARCHAR(191) NOT NULL,
    `descricao` TEXT NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDENTE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `SolicitacaoOrcamento_clienteId_idx`(`clienteId`),
    INDEX `SolicitacaoOrcamento_profissionalId_idx`(`profissionalId`),
    INDEX `SolicitacaoOrcamento_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `SolicitacaoOrcamento` ADD CONSTRAINT `SolicitacaoOrcamento_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `PerfilCliente`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SolicitacaoOrcamento` ADD CONSTRAINT `SolicitacaoOrcamento_profissionalId_fkey` FOREIGN KEY (`profissionalId`) REFERENCES `PerfilProfissional`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

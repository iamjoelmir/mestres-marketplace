-- AlterTable
ALTER TABLE `perfilcliente` ADD COLUMN `bloqueado` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `telefone` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `perfilprofissional` ADD COLUMN `bloqueado` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `emDestaque` BOOLEAN NOT NULL DEFAULT false;

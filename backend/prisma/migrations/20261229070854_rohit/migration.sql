-- CreateTable
CREATE TABLE `AIModel` (
    `id` VARCHAR(100) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `provider` VARCHAR(80) NOT NULL,
    `tier` VARCHAR(50) NOT NULL DEFAULT 'Standard',
    `description` VARCHAR(255) NOT NULL DEFAULT '',
    `inputPrice` DECIMAL(10, 4) NOT NULL,
    `outputPrice` DECIMAL(10, 4) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `AIModel_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

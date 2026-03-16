-- CreateEnum
CREATE TYPE "EnergyUnit" AS ENUM ('kWh', 'MWh', 'GJ', 'MJ');

-- CreateEnum
CREATE TYPE "MaterialType" AS ENUM ('concrete', 'steel', 'wood', 'glass', 'aluminum', 'brick', 'insulation', 'other');

-- CreateEnum
CREATE TYPE "MaterialQuantityUnit" AS ENUM ('kg', 't', 'm3', 'm2');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sites" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "areaSqm" DOUBLE PRECISION NOT NULL,
    "parkingSpaces" INTEGER NOT NULL,
    "annualEnergyConsumption" DOUBLE PRECISION NOT NULL,
    "energyUnit" "EnergyUnit" NOT NULL,
    "employeeCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT,

    CONSTRAINT "sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_materials" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "materialType" "MaterialType" NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "quantityUnit" "MaterialQuantityUnit" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calculation_history" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "constructionCo2Kg" DOUBLE PRECISION NOT NULL,
    "operationCo2Kg" DOUBLE PRECISION NOT NULL,
    "totalCo2Kg" DOUBLE PRECISION NOT NULL,
    "co2PerSqm" DOUBLE PRECISION,
    "co2PerEmployee" DOUBLE PRECISION,
    "calculationVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "calculation_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "sites" ADD CONSTRAINT "sites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_materials" ADD CONSTRAINT "site_materials_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "calculation_history" ADD CONSTRAINT "calculation_history_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "DocumentationType" AS ENUM ('PRODUCT_OVERVIEW', 'TECHNICAL_ARCHITECTURE', 'API_REFERENCE', 'DEVELOPER_GUIDE', 'COMPREHENSIVE');

-- CreateTable
CREATE TABLE "documentations" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "type" "DocumentationType" NOT NULL DEFAULT 'COMPREHENSIVE',
    "productOverview" TEXT,
    "coreFeatures" JSONB,
    "technicalArchitecture" TEXT,
    "architectureDiagrams" JSONB,
    "dataModels" TEXT,
    "apiReference" TEXT,
    "workflows" JSONB,
    "useCases" JSONB,
    "techStack" JSONB,
    "securityFeatures" TEXT,
    "generatedFrom" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "diagramCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documentations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "documentations_projectId_key" ON "documentations"("projectId");

-- CreateIndex
CREATE INDEX "documentations_projectId_idx" ON "documentations"("projectId");

-- CreateIndex
CREATE INDEX "documentations_type_idx" ON "documentations"("type");

-- AddForeignKey
ALTER TABLE "documentations" ADD CONSTRAINT "documentations_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

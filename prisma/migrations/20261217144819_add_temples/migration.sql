-- CreateTable
CREATE TABLE "Temple" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Temple_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TempleAdmin" (
    "id" TEXT NOT NULL,
    "templeId" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TempleAdmin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TempleAdmin_adminId_idx" ON "TempleAdmin"("adminId");

-- CreateIndex
CREATE UNIQUE INDEX "TempleAdmin_templeId_adminId_key" ON "TempleAdmin"("templeId", "adminId");

-- AddForeignKey
ALTER TABLE "TempleAdmin" ADD CONSTRAINT "TempleAdmin_templeId_fkey" FOREIGN KEY ("templeId") REFERENCES "Temple"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TempleAdmin" ADD CONSTRAINT "TempleAdmin_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE;

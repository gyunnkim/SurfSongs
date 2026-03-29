-- CreateTable
CREATE TABLE "Track" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "artist" TEXT NOT NULL,
    "albumArt" TEXT,
    "spotifyId" TEXT,
    "appleMusicId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Track_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChartEntry" (
    "id" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "unifiedRank" INTEGER NOT NULL,
    "unifiedScore" DOUBLE PRECISION NOT NULL,
    "spotifyRank" INTEGER,
    "appleRank" INTEGER,
    "snapshotDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChartEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Track_spotifyId_key" ON "Track"("spotifyId");

-- CreateIndex
CREATE UNIQUE INDEX "Track_appleMusicId_key" ON "Track"("appleMusicId");

-- CreateIndex
CREATE INDEX "ChartEntry_country_snapshotDate_idx" ON "ChartEntry"("country", "snapshotDate");

-- CreateIndex
CREATE INDEX "ChartEntry_trackId_idx" ON "ChartEntry"("trackId");

-- AddForeignKey
ALTER TABLE "ChartEntry" ADD CONSTRAINT "ChartEntry_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

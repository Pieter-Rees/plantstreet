-- CreateEnum
CREATE TYPE "LiveAuctionStatus" AS ENUM ('open', 'closed', 'sold');

-- CreateTable
CREATE TABLE "LiveAuction" (
    "id" TEXT NOT NULL,
    "liveShowId" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "status" "LiveAuctionStatus" NOT NULL DEFAULT 'open',
    "startPriceCents" INTEGER NOT NULL,
    "currentBidCents" INTEGER,
    "bidIncrementCents" INTEGER NOT NULL DEFAULT 100,
    "buyNowPriceCents" INTEGER,
    "highBidderId" TEXT,
    "endedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LiveAuction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LiveBid" (
    "id" TEXT NOT NULL,
    "auctionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LiveBid_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LiveAuction_liveShowId_status_idx" ON "LiveAuction"("liveShowId", "status");

-- CreateIndex
CREATE INDEX "LiveBid_auctionId_createdAt_idx" ON "LiveBid"("auctionId", "createdAt");

-- AddForeignKey
ALTER TABLE "LiveAuction" ADD CONSTRAINT "LiveAuction_liveShowId_fkey" FOREIGN KEY ("liveShowId") REFERENCES "LiveShow"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LiveAuction" ADD CONSTRAINT "LiveAuction_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LiveAuction" ADD CONSTRAINT "LiveAuction_highBidderId_fkey" FOREIGN KEY ("highBidderId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LiveBid" ADD CONSTRAINT "LiveBid_auctionId_fkey" FOREIGN KEY ("auctionId") REFERENCES "LiveAuction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LiveBid" ADD CONSTRAINT "LiveBid_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Store official provider fixture ids without exposing database ids in the UI.
ALTER TABLE "Match" ADD COLUMN "externalFixtureId" TEXT;

CREATE UNIQUE INDEX "Match_externalFixtureId_key" ON "Match"("externalFixtureId");

CREATE TABLE "MatchPlayerStat" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "externalPlayerId" TEXT,
    "teamName" TEXT NOT NULL,
    "playerName" TEXT NOT NULL,
    "position" TEXT,
    "number" INTEGER,
    "grid" TEXT,
    "isStarter" BOOLEAN NOT NULL DEFAULT false,
    "minutes" INTEGER,
    "rating" DOUBLE PRECISION,
    "goals" INTEGER NOT NULL DEFAULT 0,
    "assists" INTEGER NOT NULL DEFAULT 0,
    "shotsTotal" INTEGER,
    "shotsOn" INTEGER,
    "passesTotal" INTEGER,
    "passesKey" INTEGER,
    "passesAccuracy" INTEGER,
    "tacklesTotal" INTEGER,
    "duelsTotal" INTEGER,
    "duelsWon" INTEGER,
    "dribblesAttempts" INTEGER,
    "dribblesSuccess" INTEGER,
    "foulsDrawn" INTEGER,
    "foulsCommitted" INTEGER,
    "cardsYellow" INTEGER NOT NULL DEFAULT 0,
    "cardsRed" INTEGER NOT NULL DEFAULT 0,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MatchPlayerStat_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MatchPlayerStat_matchId_provider_externalPlayerId_key"
    ON "MatchPlayerStat"("matchId", "provider", "externalPlayerId");

CREATE INDEX "MatchPlayerStat_matchId_teamName_idx" ON "MatchPlayerStat"("matchId", "teamName");

ALTER TABLE "MatchPlayerStat"
    ADD CONSTRAINT "MatchPlayerStat_matchId_fkey"
    FOREIGN KEY ("matchId") REFERENCES "Match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

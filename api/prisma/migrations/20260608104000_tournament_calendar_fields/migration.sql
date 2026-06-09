CREATE TYPE "TournamentStage" AS ENUM ('GROUP', 'R32', 'R16', 'QF', 'SF', 'TP', 'FINAL');

ALTER TABLE "Match"
  ADD COLUMN "matchNumber" INTEGER,
  ADD COLUMN "stage" "TournamentStage" NOT NULL DEFAULT 'GROUP',
  ADD COLUMN "groupName" TEXT,
  ADD COLUMN "homeTeamCode" TEXT,
  ADD COLUMN "awayTeamCode" TEXT,
  ADD COLUMN "venue" TEXT,
  ADD COLUMN "city" TEXT,
  ADD COLUMN "country" TEXT;

CREATE UNIQUE INDEX "Match_matchNumber_key" ON "Match"("matchNumber");
CREATE INDEX "Match_stage_startsAt_idx" ON "Match"("stage", "startsAt");
CREATE INDEX "Match_groupName_idx" ON "Match"("groupName");

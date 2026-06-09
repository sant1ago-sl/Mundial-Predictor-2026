import { describe, expect, it } from "vitest";
import { calculatePredictionScore, streakBonusForPosition } from "./scoring.js";

const startsAt = new Date("2026-06-20T18:00:00.000Z");
const early = new Date("2026-06-18T17:59:00.000Z");
const late = new Date("2026-06-20T17:00:00.000Z");

describe("calculatePredictionScore", () => {
  it("gives 5 base points for exact score plus early bonus", () => {
    expect(
      calculatePredictionScore(
        { homeScore: 2, awayScore: 1, createdAt: early },
        { homeScore: 2, awayScore: 1, startsAt }
      )
    ).toMatchObject({ basePoints: 5, earlyBonus: 1, winnerCorrect: true });
  });

  it("gives winner and goal-difference points when score is not exact", () => {
    expect(
      calculatePredictionScore(
        { homeScore: 3, awayScore: 1, createdAt: late },
        { homeScore: 2, awayScore: 0, startsAt }
      )
    ).toMatchObject({ basePoints: 5, earlyBonus: 0, winnerCorrect: true });
  });

  it("gives only winner points when the margin differs", () => {
    expect(
      calculatePredictionScore(
        { homeScore: 1, awayScore: 0, createdAt: late },
        { homeScore: 3, awayScore: 1, startsAt }
      )
    ).toMatchObject({ basePoints: 3 });
  });
});

describe("streakBonusForPosition", () => {
  it("adds 2 points on every third consecutive winner hit", () => {
    expect([1, 2, 3, 4, 5, 6].map(streakBonusForPosition)).toEqual([
      0, 0, 2, 0, 0, 2
    ]);
  });
});

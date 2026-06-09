export type ScoreLine = {
  homeScore: number;
  awayScore: number;
};

export type PredictionForScoring = ScoreLine & {
  createdAt: Date;
};

export type MatchForScoring = ScoreLine & {
  startsAt: Date;
};

export type PredictionScore = {
  basePoints: number;
  earlyBonus: number;
  winnerCorrect: boolean;
  totalBeforeStreak: number;
};

const outcome = ({ homeScore, awayScore }: ScoreLine) => {
  if (homeScore > awayScore) return "HOME";
  if (homeScore < awayScore) return "AWAY";
  return "DRAW";
};

export function calculatePredictionScore(
  prediction: PredictionForScoring,
  match: MatchForScoring
): PredictionScore {
  const exact =
    prediction.homeScore === match.homeScore &&
    prediction.awayScore === match.awayScore;
  const winnerCorrect = outcome(prediction) === outcome(match);
  const goalDiffCorrect =
    winnerCorrect &&
    Math.abs(prediction.homeScore - prediction.awayScore) ===
      Math.abs(match.homeScore - match.awayScore);

  let basePoints = 0;
  if (exact) {
    basePoints = 5;
  } else {
    if (winnerCorrect) basePoints += 3;
    if (goalDiffCorrect) basePoints += 2;
  }

  const earlyBonus =
    match.startsAt.getTime() - prediction.createdAt.getTime() >
    24 * 60 * 60 * 1000
      ? 1
      : 0;

  return {
    basePoints,
    earlyBonus,
    winnerCorrect,
    totalBeforeStreak: basePoints + earlyBonus
  };
}

export function streakBonusForPosition(consecutiveWinnerHits: number) {
  return consecutiveWinnerHits > 0 && consecutiveWinnerHits % 3 === 0 ? 2 : 0;
}

/**
 * Multi-Factor Weighted Scoring Algorithm for Community Resource Allocation
 * 
 * Factors and Weights:
 * 1. Need Level (40%): Self-reported need level (1–5) * 8 [Max: 40 pts]
 * 2. Urgency Level (30%): Self-reported urgency level (1–5) * 6 [Max: 30 pts]
 * 3. Community Votes (20%): (Votes received / Total votes cast) * 20 [Max: 20 pts]
 * 4. Waiting Time (10%): min(Days since submission, 30) * (10 / 30) [Max: 10 pts]
 * 
 * Total Score = Sum of all 4 factors (Scale 0 - 100)
 */

function calculateDaysSince(dateString) {
  const createdDate = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - createdDate);
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return Math.max(0, Math.round(diffDays * 10) / 10);
}

function calculateWeightedScore(request, totalVotesCast = 0) {
  const needLevel = Math.max(1, Math.min(5, Number(request.need_level) || 3));
  const urgency = Math.max(1, Math.min(5, Number(request.urgency) || 3));
  const requestVotes = Number(request.vote_count) || 0;
  const daysWaiting = calculateDaysSince(request.created_at);

  // 1. Need Score (Max 40)
  const needScore = Number((needLevel * 8).toFixed(2));

  // 2. Urgency Score (Max 30)
  const urgencyScore = Number((urgency * 6).toFixed(2));

  // 3. Community Vote Score (Max 20)
  let voteScore = 0;
  let votePercentage = 0;
  if (totalVotesCast > 0) {
    votePercentage = Number(((requestVotes / totalVotesCast) * 100).toFixed(1));
    voteScore = Number(((requestVotes / totalVotesCast) * 20).toFixed(2));
  }

  // 4. Waiting Time Score (Max 10, capped at 30 days)
  const cappedDays = Math.min(daysWaiting, 30);
  const waitingTimeScore = Number((cappedDays * (10 / 30)).toFixed(2));

  // Total Score (0 - 100)
  const totalScore = Number((needScore + urgencyScore + voteScore + waitingTimeScore).toFixed(2));

  // Generate plain-English explanation
  const explanation = generateExplanation({
    title: request.title,
    needLevel,
    needScore,
    urgency,
    urgencyScore,
    requestVotes,
    totalVotesCast,
    votePercentage,
    voteScore,
    daysWaiting,
    cappedDays,
    waitingTimeScore,
    totalScore
  });

  return {
    totalScore,
    breakdown: {
      need: {
        factor: 'Need Level',
        weight: '40%',
        maxPoints: 40,
        rawInput: `${needLevel} / 5`,
        score: needScore,
        formula: `${needLevel} × 8 = ${needScore} pts`
      },
      urgency: {
        factor: 'Urgency Level',
        weight: '30%',
        maxPoints: 30,
        rawInput: `${urgency} / 5`,
        score: urgencyScore,
        formula: `${urgency} × 6 = ${urgencyScore} pts`
      },
      communityVotes: {
        factor: 'Community Votes',
        weight: '20%',
        maxPoints: 20,
        rawInput: `${requestVotes} votes (${votePercentage}% of ${totalVotesCast} total)`,
        score: voteScore,
        formula: totalVotesCast > 0 
          ? `(${requestVotes} / ${totalVotesCast}) × 20 = ${voteScore} pts`
          : `(0 / 0) × 20 = 0 pts`
      },
      waitingTime: {
        factor: 'Waiting Time',
        weight: '10%',
        maxPoints: 10,
        rawInput: `${daysWaiting} days (capped at ${cappedDays}d)`,
        score: waitingTimeScore,
        formula: `${cappedDays} × (10 / 30) = ${waitingTimeScore} pts`
      }
    },
    explanation
  };
}

function generateExplanation(data) {
  const parts = [];

  // Need rationale
  if (data.needLevel >= 4) {
    parts.push(`High community need (${data.needLevel}/5) contributes heavily with ${data.needScore} of 40 potential points.`);
  } else {
    parts.push(`Moderate need level (${data.needLevel}/5) grants ${data.needScore}/40 points.`);
  }

  // Urgency rationale
  if (data.urgency >= 4) {
    parts.push(`Immediate urgency rating of ${data.urgency}/5 adds ${data.urgencyScore} of 30 urgency points.`);
  } else {
    parts.push(`Urgency rating of ${data.urgency}/5 adds ${data.urgencyScore}/30 points.`);
  }

  // Votes rationale
  if (data.totalVotesCast === 0) {
    parts.push(`No community votes cast yet across the platform.`);
  } else if (data.requestVotes > 0) {
    parts.push(`Backed by ${data.requestVotes} community vote(s) (${data.votePercentage}% of total votes), adding ${data.voteScore}/20 points.`);
  } else {
    parts.push(`Has not received any community votes yet (0/20 pts).`);
  }

  // Waiting time rationale
  if (data.daysWaiting >= 25) {
    parts.push(`Long-standing queue priority (${data.daysWaiting} days waiting) yields ${data.waitingTimeScore}/10 time-based fairness points.`);
  } else if (data.daysWaiting >= 5) {
    parts.push(`Submitted ${data.daysWaiting} days ago, gaining ${data.waitingTimeScore}/10 waiting points.`);
  } else {
    parts.push(`Recently submitted (${data.daysWaiting} days ago), earning ${data.waitingTimeScore}/10 waiting points.`);
  }

  return parts.join(' ');
}

module.exports = {
  calculateWeightedScore,
  calculateDaysSince
};

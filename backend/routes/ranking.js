const express = require('express');
const router = express.Router();
const db = require('../db');
const { calculateWeightedScore } = require('../algorithm/weightedScore');

// GET /api/ranking (Public ranking list with explainability details)
router.get('/', (req, res) => {
  try {
    const { category, minScore } = req.query;

    // 1. Fetch total votes cast across all requests
    const totalVotesResult = db.prepare('SELECT COUNT(*) as count FROM votes').get();
    const totalVotesCast = totalVotesResult ? totalVotesResult.count : 0;

    // 2. Fetch all requests with submitter info and vote count
    let query = `
      SELECT 
        r.id,
        r.title,
        r.description,
        r.category,
        r.need_level,
        r.urgency,
        r.quantity_needed,
        r.submitted_by,
        r.created_at,
        u.username as submitter_name,
        COUNT(v.id) as vote_count
      FROM requests r
      LEFT JOIN users u ON r.submitted_by = u.id
      LEFT JOIN votes v ON r.id = v.request_id
    `;

    const params = [];
    if (category && category !== 'All') {
      query += ' WHERE r.category = ?';
      params.push(category);
    }

    query += ' GROUP BY r.id';

    const rawRequests = db.prepare(query).all(...params);

    // 3. Compute weighted score and explainability breakdown for every request
    const scoredRequests = rawRequests.map(item => {
      const scoreData = calculateWeightedScore(item, totalVotesCast);
      return {
        ...item,
        totalScore: scoreData.totalScore,
        breakdown: scoreData.breakdown,
        explanation: scoreData.explanation
      };
    });

    // 4. Sort descending by totalScore (ties broken by urgency, need_level, then older created_at)
    scoredRequests.sort((a, b) => {
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }
      if (b.urgency !== a.urgency) {
        return b.urgency - a.urgency;
      }
      if (b.need_level !== a.need_level) {
        return b.need_level - a.need_level;
      }
      return new Date(a.created_at) - new Date(b.created_at);
    });

    // 5. Assign rank numbers
    const rankedRequests = scoredRequests.map((item, index) => ({
      rank: index + 1,
      ...item
    }));

    // Filter by minScore if specified
    const filteredRankings = minScore 
      ? rankedRequests.filter(r => r.totalScore >= Number(minScore))
      : rankedRequests;

    res.json({
      rankedRequests: filteredRankings,
      totalVotesCast,
      totalRequests: rankedRequests.length,
      algorithmWeights: {
        needWeight: '40% (Need Level 1-5 × 8)',
        urgencyWeight: '30% (Urgency Level 1-5 × 6)',
        voteWeight: '20% (Vote Share × 20)',
        waitingWeight: '10% (Days Waiting [Max 30d] × 10/30)'
      }
    });
  } catch (err) {
    console.error('Error generating rankings:', err);
    res.status(500).json({ error: 'Failed to compute ranked allocations.' });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// POST /api/votes (Cast 1 vote per member)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { requestId } = req.body;

    if (!requestId) {
      return res.status(400).json({ error: 'Request ID is required to cast a vote.' });
    }

    // 1. Verify target request exists
    const request = db.prepare('SELECT id, title FROM requests WHERE id = ?').get(requestId);
    if (!request) {
      return res.status(404).json({ error: 'The specified resource request was not found.' });
    }

    // 2. Check if this community member has already voted
    const existingVote = db.prepare('SELECT * FROM votes WHERE user_id = ?').get(req.user.id);
    if (existingVote) {
      return res.status(400).json({
        error: 'You have already cast your community vote. Each member gets exactly 1 immutable vote.'
      });
    }

    // 3. Insert the vote
    db.prepare('INSERT INTO votes (user_id, request_id) VALUES (?, ?)').run(req.user.id, requestId);

    // 4. Return updated total and item vote count
    const updatedCount = db.prepare('SELECT COUNT(*) as count FROM votes WHERE request_id = ?').get(requestId).count;
    const totalVotes = db.prepare('SELECT COUNT(*) as count FROM votes').get().count;

    res.status(201).json({
      message: `Vote successfully recorded for "${request.title}"!`,
      votedRequestId: requestId,
      updatedRequestVotes: updatedCount,
      totalVotesCast: totalVotes
    });
  } catch (err) {
    console.error('Error casting vote:', err);
    res.status(500).json({ error: 'Failed to cast vote.' });
  }
});

// GET /api/votes/mine (Check current user vote status)
router.get('/mine', authenticateToken, (req, res) => {
  try {
    const vote = db.prepare(`
      SELECT v.request_id, v.voted_at, r.title as request_title
      FROM votes v
      JOIN requests r ON v.request_id = r.id
      WHERE v.user_id = ?
    `).get(req.user.id);

    if (vote) {
      res.json({
        hasVoted: true,
        votedRequestId: vote.request_id,
        votedRequestTitle: vote.request_title,
        votedAt: vote.voted_at
      });
    } else {
      res.json({
        hasVoted: false,
        votedRequestId: null,
        votedRequestTitle: null,
        votedAt: null
      });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch your voting status.' });
  }
});

module.exports = router;

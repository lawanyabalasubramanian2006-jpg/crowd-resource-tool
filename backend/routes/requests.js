const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// GET /api/requests (Public)
router.get('/', optionalAuth, (req, res) => {
  try {
    const { category, search } = req.query;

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
    const conditions = [];

    if (category && category !== 'All') {
      conditions.push('r.category = ?');
      params.push(category);
    }

    if (search && search.trim()) {
      conditions.push('(r.title LIKE ? OR r.description LIKE ? OR r.category LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY r.id ORDER BY r.created_at DESC';

    const requests = db.prepare(query).all(...params);

    // If user is authenticated, determine if they voted on any of these
    let userVotedRequestId = null;
    if (req.user) {
      const vote = db.prepare('SELECT request_id FROM votes WHERE user_id = ?').get(req.user.id);
      if (vote) {
        userVotedRequestId = vote.request_id;
      }
    }

    res.json({
      requests,
      userVotedRequestId
    });
  } catch (err) {
    console.error('Error fetching requests:', err);
    res.status(500).json({ error: 'Failed to fetch resource requests.' });
  }
});

// GET /api/requests/:id (Public)
router.get('/:id', (req, res) => {
  try {
    const requestId = Number(req.params.id);
    const request = db.prepare(`
      SELECT 
        r.*,
        u.username as submitter_name,
        COUNT(v.id) as vote_count
      FROM requests r
      LEFT JOIN users u ON r.submitted_by = u.id
      LEFT JOIN votes v ON r.id = v.request_id
      WHERE r.id = ?
      GROUP BY r.id
    `).get(requestId);

    if (!request) {
      return res.status(404).json({ error: 'Resource request not found.' });
    }

    res.json({ request });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch request details.' });
  }
});

// POST /api/requests (Community members only)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { title, description, category, need_level, urgency, quantity_needed } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Description is required.' });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ error: 'Category is required.' });
    }

    const need = Math.max(1, Math.min(5, parseInt(need_level, 10) || 3));
    const urg = Math.max(1, Math.min(5, parseInt(urgency, 10) || 3));
    const qty = Math.max(1, parseInt(quantity_needed, 10) || 1);

    const insert = db.prepare(`
      INSERT INTO requests (title, description, category, need_level, urgency, quantity_needed, submitted_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      title.trim(),
      description.trim(),
      category.trim(),
      need,
      urg,
      qty,
      req.user.id
    );

    const newRequest = db.prepare(`
      SELECT 
        r.*,
        u.username as submitter_name,
        0 as vote_count
      FROM requests r
      LEFT JOIN users u ON r.submitted_by = u.id
      WHERE r.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({
      message: 'Resource request submitted successfully!',
      request: newRequest
    });
  } catch (err) {
    console.error('Error creating request:', err);
    res.status(500).json({ error: 'Failed to create resource request.' });
  }
});

module.exports = router;

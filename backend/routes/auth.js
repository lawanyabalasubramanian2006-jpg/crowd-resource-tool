const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

const MAX_MEMBERS = 100;

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    // 1. Check Max Members Cap (Max 100 community members)
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    if (userCount >= MAX_MEMBERS) {
      return res.status(403).json({
        error: `Community registration limit reached (Maximum ${MAX_MEMBERS} members allowed).`
      });
    }

    // 2. Check if username or email already exists
    const existing = db.prepare('SELECT id, username, email FROM users WHERE username = ? OR email = ?').get(username.trim(), email.trim().toLowerCase());
    if (existing) {
      if (existing.username.toLowerCase() === username.trim().toLowerCase()) {
        return res.status(409).json({ error: 'Username is already taken.' });
      }
      return res.status(409).json({ error: 'Email address is already registered.' });
    }

    // 3. Hash password and insert
    const passwordHash = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (username, email, password_hash, role)
      VALUES (?, ?, ?, 'member')
    `).run(username.trim(), email.trim().toLowerCase(), passwordHash);

    const newUser = {
      id: result.lastInsertRowid,
      username: username.trim(),
      email: email.trim().toLowerCase(),
      role: 'member'
    };

    const token = jwt.sign(newUser, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: newUser
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'An error occurred during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;

    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    const user = db.prepare(`
      SELECT * FROM users 
      WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)
    `).get(usernameOrEmail.trim(), usernameOrEmail.trim());

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. User not found.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials. Incorrect password.' });
    }

    const payload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    // Check if user has already voted
    const userVote = db.prepare('SELECT request_id FROM votes WHERE user_id = ?').get(user.id);

    res.json({
      message: 'Login successful!',
      token,
      user: {
        ...payload,
        hasVoted: !!userVote,
        votedRequestId: userVote ? userVote.request_id : null
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'An error occurred during login.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT id, username, email, role, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const userVote = db.prepare('SELECT request_id, voted_at FROM votes WHERE user_id = ?').get(user.id);

    res.json({
      user: {
        ...user,
        hasVoted: !!userVote,
        votedRequestId: userVote ? userVote.request_id : null
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

// GET /api/auth/stats (Community membership stats)
router.get('/stats', (req, res) => {
  try {
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const requestCount = db.prepare('SELECT COUNT(*) as count FROM requests').get().count;
    const voteCount = db.prepare('SELECT COUNT(*) as count FROM votes').get().count;

    res.json({
      totalMembers: userCount,
      maxMembers: MAX_MEMBERS,
      remainingSlots: Math.max(0, MAX_MEMBERS - userCount),
      totalRequests: requestCount,
      totalVotes: voteCount
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch community statistics.' });
  }
});

module.exports = router;

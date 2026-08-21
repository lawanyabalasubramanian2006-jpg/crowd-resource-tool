const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'database.sqlite');

let dbInstance = null;

// Synchronous-compatible helper wrapper
class DatabaseWrapper {
  constructor() {
    this.ready = false;
    this.initPromise = this.init();
  }

  async init() {
    const SQL = await initSqlJs();
    if (fs.existsSync(dbPath)) {
      try {
        const fileBuffer = fs.readFileSync(dbPath);
        dbInstance = new SQL.Database(fileBuffer);
      } catch (err) {
        console.warn('Could not read existing database, creating fresh:', err.message);
        dbInstance = new SQL.Database();
      }
    } else {
      dbInstance = new SQL.Database();
    }

    this.ready = true;
    this.createTables();
    this.seedInitialData();
    this.save();
    return dbInstance;
  }

  save() {
    if (!dbInstance) return;
    try {
      const data = dbInstance.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(dbPath, buffer);
    } catch (err) {
      console.error('Error saving SQLite database to disk:', err);
    }
  }

  createTables() {
    // 1. Users table (Max 100 enforced at app logic)
    dbInstance.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'member',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Resource Requests table
    dbInstance.run(`
      CREATE TABLE IF NOT EXISTS requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        need_level INTEGER NOT NULL CHECK(need_level BETWEEN 1 AND 5),
        urgency INTEGER NOT NULL CHECK(urgency BETWEEN 1 AND 5),
        quantity_needed INTEGER NOT NULL DEFAULT 1,
        submitted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Votes table (Enforces exactly one vote per user)
    dbInstance.run(`
      CREATE TABLE IF NOT EXISTS votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
        voted_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  seedInitialData() {
    const userRes = dbInstance.exec('SELECT COUNT(*) as count FROM users');
    const userCount = userRes.length > 0 && userRes[0].values.length > 0 ? userRes[0].values[0][0] : 0;

    if (userCount === 0) {
      const passwordHash = bcrypt.hashSync('password123', 10);

      // Insert demo community members
      const insertUser = (username, email, role, date) => {
        dbInstance.run(
          `INSERT INTO users (username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)`,
          [username, email, passwordHash, role, date]
        );
        const lastId = dbInstance.exec('SELECT last_insert_rowid()')[0].values[0][0];
        return lastId;
      };

      const u1 = insertUser('alex_community', 'alex@community.org', 'member', '2026-08-01 10:00:00');
      const u2 = insertUser('maria_health', 'maria@community.org', 'member', '2026-08-05 12:00:00');
      const u3 = insertUser('david_safety', 'david@community.org', 'member', '2026-08-10 09:30:00');
      const u4 = insertUser('sarah_shelter', 'sarah@community.org', 'member', '2026-08-12 14:15:00');
      const u5 = insertUser('community_admin', 'admin@community.org', 'admin', '2026-08-01 08:00:00');

      // Insert realistic community resource requests
      const insertRequest = (title, desc, cat, need, urg, qty, submittedBy, createdAt) => {
        dbInstance.run(
          `INSERT INTO requests (title, description, category, need_level, urgency, quantity_needed, submitted_by, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [title, desc, cat, need, urg, qty, submittedBy, createdAt]
        );
        return dbInstance.exec('SELECT last_insert_rowid()')[0].values[0][0];
      };

      const r1 = insertRequest(
        'Emergency Backup Generator & Fuel',
        'High-capacity diesel generator to ensure continuous power for the community emergency clinic and refrigeration for medical supplies during power outages.',
        'Emergency & Power',
        5,
        5,
        2,
        u1,
        '2026-08-01 11:00:00'
      );

      const r2 = insertRequest(
        'Clean Water Filtration & Purification Kits',
        'Gravity-fed portable water filter systems for neighborhoods affected by recent pipeline contamination, providing up to 5,000 liters of safe drinking water daily.',
        'Water & Sanitation',
        5,
        4,
        15,
        u2,
        '2026-08-06 09:00:00'
      );

      const r3 = insertRequest(
        'Automated External Defibrillators (AED) & First Aid Kits',
        'Commercial-grade AED defibrillators and comprehensive trauma first aid packs to be stationed at community centers and youth sports grounds.',
        'Healthcare',
        4,
        5,
        4,
        u3,
        '2026-08-11 14:30:00'
      );

      const r4 = insertRequest(
        'Winter Thermal Blankets & Emergency Shelter Packs',
        'Heavy-duty thermal insulated blankets and waterproof temporary emergency pop-up shelter units for vulnerable families during severe winter conditions.',
        'Shelter & Warmth',
        4,
        4,
        50,
        u4,
        '2026-08-14 16:00:00'
      );

      const r5 = insertRequest(
        'High-Speed Community Wi-Fi Hotspots & Solar Batteries',
        'Rugged solar-powered mesh Wi-Fi nodes to provide reliable public internet access for students doing homework and remote job seekers in underserved areas.',
        'Technology & Education',
        3,
        3,
        10,
        u1,
        '2026-08-18 10:00:00'
      );

      const r6 = insertRequest(
        'Non-Perishable Food Pantry Stocking',
        'Bulk staples including grains, canned proteins, baby formula, and dry legumes for the weekly neighborhood pantry supporting over 120 families.',
        'Food & Nutrition',
        4,
        3,
        100,
        u2,
        '2026-08-20 08:30:00'
      );

      // Insert sample community votes (1 per member)
      const insertVote = (userId, reqId, votedAt) => {
        dbInstance.run(
          `INSERT INTO votes (user_id, request_id, voted_at) VALUES (?, ?, ?)`,
          [userId, reqId, votedAt]
        );
      };

      insertVote(u1, r1, '2026-08-02 11:00:00');
      insertVote(u2, r1, '2026-08-06 14:00:00');
      insertVote(u3, r2, '2026-08-11 10:00:00');
      insertVote(u4, r3, '2026-08-13 16:00:00');
      insertVote(u5, r1, '2026-08-15 09:00:00');
    }
  }

  // Helper matching better-sqlite3 API
  prepare(sql) {
    const self = this;
    return {
      all(...params) {
        if (!dbInstance) throw new Error('Database not initialized yet');
        // If first arg is an array, flatten
        const flatParams = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
        const stmt = dbInstance.prepare(sql);
        try {
          stmt.bind(flatParams);
          const rows = [];
          while (stmt.step()) {
            rows.push(stmt.getAsObject());
          }
          return rows;
        } finally {
          stmt.free();
        }
      },

      get(...params) {
        if (!dbInstance) throw new Error('Database not initialized yet');
        const flatParams = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
        const stmt = dbInstance.prepare(sql);
        try {
          stmt.bind(flatParams);
          if (stmt.step()) {
            return stmt.getAsObject();
          }
          return undefined;
        } finally {
          stmt.free();
        }
      },

      run(...params) {
        if (!dbInstance) throw new Error('Database not initialized yet');
        const flatParams = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
        dbInstance.run(sql, flatParams);
        const lastInsertRowid = dbInstance.exec('SELECT last_insert_rowid()')[0].values[0][0];
        const changes = dbInstance.getRowsModified();
        self.save();
        return {
          lastInsertRowid,
          changes
        };
      }
    };
  }

  exec(sql) {
    if (!dbInstance) throw new Error('Database not initialized yet');
    dbInstance.exec(sql);
    this.save();
  }
}

const db = new DatabaseWrapper();

module.exports = db;

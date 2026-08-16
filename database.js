/**
 * database.js — SQLite database setup, schema migrations, and seeding
 * Uses better-sqlite3 for synchronous, fast, zero-config access
 */
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'taskflow.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');   // Write-Ahead Logging for concurrency
    db.pragma('foreign_keys = ON');    // Enforce referential integrity
    db.pragma('synchronous = NORMAL'); // Balance safety vs performance
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      email       TEXT    UNIQUE NOT NULL,
      password_hash TEXT  NOT NULL,
      avatar_initials TEXT DEFAULT 'U',
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Categories table (per-user)
    CREATE TABLE IF NOT EXISTS categories (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id  INTEGER NOT NULL,
      name     TEXT    NOT NULL,
      color    TEXT    DEFAULT '#0051d5',
      icon     TEXT    DEFAULT 'label',
      is_system INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Tasks table
    CREATE TABLE IF NOT EXISTS tasks (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER NOT NULL,
      category_id  INTEGER,
      title        TEXT    NOT NULL,
      description  TEXT    DEFAULT '',
      priority     TEXT    DEFAULT 'medium',
      status       TEXT    DEFAULT 'active',
      due_date     TEXT,
      completed_at TEXT,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    -- Indexes for fast lookups
    CREATE INDEX IF NOT EXISTS idx_tasks_user_id   ON tasks(user_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_status    ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_due_date  ON tasks(due_date);
    CREATE INDEX IF NOT EXISTS idx_cats_user_id    ON categories(user_id);
  `);
}

/**
 * Seed default categories for a newly registered user
 */
function seedDefaultCategories(userId) {
  const db = getDb();
  const defaults = [
    { name: 'Work',     color: '#0051d5', icon: 'work'          },
    { name: 'Personal', color: '#009668', icon: 'person'         },
    { name: 'Health',   color: '#ba1a1a', icon: 'favorite'       },
    { name: 'Learning', color: '#7c4dff', icon: 'school'         },
  ];

  const insert = db.prepare(
    'INSERT INTO categories (user_id, name, color, icon, is_system) VALUES (?, ?, ?, ?, 1)'
  );

  const insertMany = db.transaction((cats) => {
    for (const c of cats) insert.run(userId, c.name, c.color, c.icon);
  });

  insertMany(defaults);
}

// ─── User operations ────────────────────────────────────────────────────────

function createUser({ name, email, passwordHash }) {
  const db = getDb();
  const initials = name
    .split(' ')
    .map(w => w[0].toUpperCase())
    .slice(0, 2)
    .join('');
  const stmt = db.prepare(
    'INSERT INTO users (name, email, password_hash, avatar_initials) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(name, email, passwordHash, initials);
  seedDefaultCategories(result.lastInsertRowid);
  return result.lastInsertRowid;
}

function getUserByEmail(email) {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function getUserById(id) {
  const db = getDb();
  return db.prepare('SELECT id, name, email, avatar_initials, created_at FROM users WHERE id = ?').get(id);
}

// ─── Category operations ─────────────────────────────────────────────────────

function getCategoriesByUser(userId) {
  const db = getDb();
  return db.prepare('SELECT * FROM categories WHERE user_id = ? ORDER BY is_system DESC, name ASC').all(userId);
}

function createCategory({ userId, name, color, icon }) {
  const db = getDb();
  const stmt = db.prepare(
    'INSERT INTO categories (user_id, name, color, icon) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(userId, name, color || '#0051d5', icon || 'label');
  return result.lastInsertRowid;
}

function deleteCategory(id, userId) {
  const db = getDb();
  // Null-out tasks in this category first (FK is SET NULL but explicit is clearer)
  db.prepare('UPDATE tasks SET category_id = NULL WHERE category_id = ? AND user_id = ?').run(id, userId);
  const result = db.prepare('DELETE FROM categories WHERE id = ? AND user_id = ?').run(id, userId);
  return result.changes;
}

// ─── Task operations ─────────────────────────────────────────────────────────

function getTasksByUser(userId, { status, categoryId, search } = {}) {
  const db = getDb();
  let sql = `
    SELECT t.*, c.name as category_name, c.color as category_color, c.icon as category_icon
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
  `;
  const params = [userId];

  if (status && status !== 'all') {
    sql += ' AND t.status = ?';
    params.push(status);
  }
  if (categoryId) {
    sql += ' AND t.category_id = ?';
    params.push(categoryId);
  }
  if (search && search.trim()) {
    sql += ' AND (t.title LIKE ? OR t.description LIKE ?)';
    const q = `%${search.trim()}%`;
    params.push(q, q);
  }

  sql += " ORDER BY CASE t.priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.due_date ASC, t.created_at DESC";

  return db.prepare(sql).all(...params);
}

function getTaskById(id, userId) {
  const db = getDb();
  return db.prepare(`
    SELECT t.*, c.name as category_name, c.color as category_color
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.id = ? AND t.user_id = ?
  `).get(id, userId);
}

function createTask({ userId, categoryId, title, description, priority, dueDate }) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO tasks (user_id, category_id, title, description, priority, due_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    userId,
    categoryId || null,
    title,
    description || '',
    priority || 'medium',
    dueDate || null
  );
  return getTaskById(result.lastInsertRowid, userId);
}

function updateTask(id, userId, fields) {
  const db = getDb();
  const allowed = ['title', 'description', 'priority', 'status', 'category_id', 'due_date', 'completed_at'];
  const updates = [];
  const values = [];

  for (const [key, val] of Object.entries(fields)) {
    if (allowed.includes(key)) {
      updates.push(`${key} = ?`);
      values.push(val);
    }
  }

  if (updates.length === 0) return null;

  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id, userId);

  db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...values);
  return getTaskById(id, userId);
}

function deleteTask(id, userId) {
  const db = getDb();
  const result = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, userId);
  return result.changes;
}

// ─── Stats operations ────────────────────────────────────────────────────────

function getStats(userId) {
  const db = getDb();

  const total = db.prepare('SELECT COUNT(*) as count FROM tasks WHERE user_id = ?').get(userId).count;
  const completed = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'completed'").get(userId).count;
  const active = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Today's tasks
  const today = new Date().toISOString().split('T')[0];
  const completedToday = db.prepare(
    "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'completed' AND completed_at LIKE ?"
  ).get(userId, `${today}%`).count;

  // Overdue tasks (active tasks with due_date in the past)
  const now = new Date().toISOString();
  const overdue = db.prepare(
    "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'active' AND due_date IS NOT NULL AND due_date < ?"
  ).get(userId, now).count;

  // Upcoming deadline (nearest future due date)
  const upcoming = db.prepare(`
    SELECT t.title, t.due_date, c.name as category_name
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND t.status = 'active' AND t.due_date IS NOT NULL AND t.due_date > ?
    ORDER BY t.due_date ASC LIMIT 1
  `).get(userId, now);

  // Weekly completions (last 7 days)
  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().split('T')[0];
    const count = db.prepare(
      "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'completed' AND completed_at LIKE ?"
    ).get(userId, `${dayStr}%`).count;
    weekly.push({ date: dayStr, count });
  }

  // Streak
  const streak = calculateStreak(userId, db);

  return { total, completed, active, completionRate, completedToday, overdue, upcoming, weekly, streak };
}

function calculateStreak(userId, db) {
  // Count consecutive days (going back from today) where at least 1 task was completed
  let streak = 0;
  const check = db.prepare(
    "SELECT COUNT(*) as count FROM tasks WHERE user_id = ? AND status = 'completed' AND completed_at LIKE ?"
  );
  for (let i = 0; i < 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toISOString().split('T')[0];
    const { count } = check.get(userId, `${dayStr}%`);
    if (count > 0) streak++;
    else if (i > 0) break; // Allow today to have 0 (streak is still active if yesterday had any)
  }
  return streak;
}

module.exports = {
  getDb,
  createUser,
  getUserByEmail,
  getUserById,
  getCategoriesByUser,
  createCategory,
  deleteCategory,
  getTasksByUser,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getStats,
};

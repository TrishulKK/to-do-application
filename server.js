/**
 * server.js — TaskFlow Express REST API Server
 *
 * Routes:
 *   POST   /api/auth/register
 *   POST   /api/auth/login
 *   GET    /api/auth/me
 *   GET    /api/tasks
 *   POST   /api/tasks
 *   PUT    /api/tasks/:id
 *   DELETE /api/tasks/:id
 *   GET    /api/tasks/stats
 *   GET    /api/categories
 *   POST   /api/categories
 *   DELETE /api/categories/:id
 *   POST   /api/ai/analyze
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');

const db = require('./database');
const auth = require('./auth');
const ai = require('./ai');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE','OPTIONS'] }));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Rate limiting on auth routes (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { error: 'Too many attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), version: '1.0.0' });
});

// ─── Auth Routes ──────────────────────────────────────────────────────────────

app.post('/api/auth/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }
    if (!auth.validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }
    if (!auth.validatePassword(password)) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = db.getUserByEmail(email.toLowerCase().trim());
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await auth.hashPassword(password);
    const userId = db.createUser({
      name: auth.sanitizeString(name, 100),
      email: email.toLowerCase().trim(),
      passwordHash,
    });

    const user = db.getUserById(userId);
    const token = auth.generateToken(userId);

    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const user = db.getUserByEmail(email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await auth.verifyPassword(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = auth.generateToken(user.id);
    const { password_hash, ...safeUser } = user;

    res.json({ token, user: safeUser });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

app.get('/api/auth/me', auth.authMiddleware, (req, res) => {
  const user = db.getUserById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

// ─── Task Routes ──────────────────────────────────────────────────────────────

app.get('/api/tasks', auth.authMiddleware, (req, res) => {
  try {
    const { status, category_id, search } = req.query;
    const tasks = db.getTasksByUser(req.userId, {
      status,
      categoryId: category_id ? parseInt(category_id) : undefined,
      search,
    });
    res.json({ tasks });
  } catch (err) {
    console.error('Get tasks error:', err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.get('/api/tasks/stats', auth.authMiddleware, (req, res) => {
  try {
    const stats = db.getStats(req.userId);
    res.json({ stats });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.post('/api/tasks', auth.authMiddleware, (req, res) => {
  try {
    const { title, description, priority, category_id, due_date } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const task = db.createTask({
      userId: req.userId,
      categoryId: category_id || null,
      title: auth.sanitizeString(title, 200),
      description: auth.sanitizeString(description || '', 1000),
      priority: ['high', 'medium', 'low'].includes(priority) ? priority : 'medium',
      dueDate: due_date || null,
    });

    res.status(201).json({ task });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.put('/api/tasks/:id', auth.authMiddleware, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid task ID' });

    const existing = db.getTaskById(id, req.userId);
    if (!existing) return res.status(404).json({ error: 'Task not found' });

    const { title, description, priority, category_id, due_date, status } = req.body;
    const fields = {};

    if (title !== undefined)       fields.title = auth.sanitizeString(title, 200);
    if (description !== undefined) fields.description = auth.sanitizeString(description, 1000);
    if (priority !== undefined && ['high', 'medium', 'low'].includes(priority)) fields.priority = priority;
    if (category_id !== undefined) fields.category_id = category_id || null;
    if (due_date !== undefined)    fields.due_date = due_date || null;

    if (status !== undefined) {
      if (!['active', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status value' });
      }
      fields.status = status;
      // Track when it was completed
      fields.completed_at = status === 'completed' ? new Date().toISOString() : null;
    }

    const task = db.updateTask(id, req.userId, fields);
    res.json({ task });
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

app.delete('/api/tasks/:id', auth.authMiddleware, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid task ID' });

    const changes = db.deleteTask(id, req.userId);
    if (changes === 0) return res.status(404).json({ error: 'Task not found' });

    res.json({ success: true });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

// ─── Category Routes ──────────────────────────────────────────────────────────

app.get('/api/categories', auth.authMiddleware, (req, res) => {
  try {
    const categories = db.getCategoriesByUser(req.userId);
    res.json({ categories });
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.post('/api/categories', auth.authMiddleware, (req, res) => {
  try {
    const { name, color, icon } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    const id = db.createCategory({
      userId: req.userId,
      name: auth.sanitizeString(name, 50),
      color: color || '#0051d5',
      icon: icon || 'label',
    });

    const categories = db.getCategoriesByUser(req.userId);
    const created = categories.find(c => c.id === id);
    res.status(201).json({ category: created });
  } catch (err) {
    console.error('Create category error:', err);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

app.delete('/api/categories/:id', auth.authMiddleware, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid category ID' });

    const changes = db.deleteCategory(id, req.userId);
    if (changes === 0) return res.status(404).json({ error: 'Category not found' });

    res.json({ success: true });
  } catch (err) {
    console.error('Delete category error:', err);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// ─── AI Route ─────────────────────────────────────────────────────────────────

app.post('/api/ai/analyze', auth.authMiddleware, (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'title is required' });

    const categories = db.getCategoriesByUser(req.userId);
    const analysis = ai.analyzeTask(title, categories);
    res.json({ analysis });
  } catch (err) {
    console.error('AI analyze error:', err);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

// ─── SPA Fallback ─────────────────────────────────────────────────────────────
// Any non-API route serves the SPA index.html

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Error handler ────────────────────────────────────────────────────────────

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║       TaskFlow Server Running            ║');
  console.log(`║   http://localhost:${PORT}                  ║`);
  console.log('╚══════════════════════════════════════════╝\n');

  // Initialize DB on startup
  db.getDb();
  console.log('✅ Database initialized');
  console.log('✅ JWT auth ready');
  console.log('✅ AI smart features ready');
  console.log('✅ All routes registered\n');
});

module.exports = app;

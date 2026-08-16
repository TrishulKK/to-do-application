# ✅ TaskFlow — AI-Powered To-Do App

> A full-stack, production-grade task management web application with an offline AI engine, real-time stats, JWT authentication, and a polished Material Design 3 interface.

---

## 📸 Overview

TaskFlow is a complete to-do application built with **Node.js + Express** on the backend and a **single-page application (SPA)** on the frontend. It requires no build tools — just `node server.js` and you're live.

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)

### 1. Install dependencies
```bash
cd app
npm install
```

### 2. Start the server
```bash
node server.js
```

### 3. Open in browser
```
http://localhost:3000
```

> For auto-restart on file changes (development mode):
> ```bash
> npm run dev
> ```

---

## 📁 Project Structure

```
app/
├── server.js          # Express REST API server
├── database.js        # SQLite database schema + CRUD operations
├── auth.js            # JWT generation, bcrypt hashing, auth middleware
├── ai.js              # Offline NLP engine — smart task analysis
├── package.json       # Dependencies and npm scripts
├── taskflow.db        # SQLite database (auto-created on first run)
├── README.md          # You are here
└── public/
    └── index.html     # Unified SPA — all views merged into one file
```

---

## 🛠️ Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Runtime     | Node.js                           |
| Framework   | Express.js                        |
| Database    | SQLite via `better-sqlite3`       |
| Auth        | JWT (`jsonwebtoken`) + bcrypt     |
| AI/NLP      | Custom offline rule-based engine  |
| Frontend    | Vanilla HTML + JS SPA             |
| Styling     | Tailwind CSS CDN + Custom CSS     |
| Icons       | Google Material Symbols           |
| Fonts       | Google Fonts (Inter)              |

---

## 🔌 API Reference

### Authentication

| Method | Endpoint               | Auth | Description                  |
|--------|------------------------|------|------------------------------|
| `POST` | `/api/auth/register`   | ❌   | Create a new account         |
| `POST` | `/api/auth/login`      | ❌   | Sign in and receive JWT      |
| `GET`  | `/api/auth/me`         | ✅   | Get current user info        |

**Register body:**
```json
{
  "name": "Alex Johnson",
  "email": "alex@example.com",
  "password": "yourpassword"
}
```

**Login response:**
```json
{
  "token": "<jwt>",
  "user": { "id": 1, "name": "Alex Johnson", "email": "alex@example.com" }
}
```

---

### Tasks

| Method   | Endpoint            | Auth | Description                           |
|----------|---------------------|------|---------------------------------------|
| `GET`    | `/api/tasks`        | ✅   | List tasks (supports filters)         |
| `POST`   | `/api/tasks`        | ✅   | Create a new task                     |
| `PUT`    | `/api/tasks/:id`    | ✅   | Update a task (title, priority, etc.) |
| `DELETE` | `/api/tasks/:id`    | ✅   | Delete a task                         |
| `GET`    | `/api/tasks/stats`  | ✅   | Dashboard stats + weekly chart data   |

**Query params for `GET /api/tasks`:**
```
?status=active|completed|all
?search=keyword
?category_id=3
```

**Create/Update task body:**
```json
{
  "title": "Fix the login bug",
  "description": "Optional notes",
  "priority": "high",
  "category_id": 2,
  "due_date": "2024-12-31T18:00:00.000Z",
  "status": "completed"
}
```

---

### Categories

| Method   | Endpoint               | Auth | Description             |
|----------|------------------------|------|-------------------------|
| `GET`    | `/api/categories`      | ✅   | List all categories     |
| `POST`   | `/api/categories`      | ✅   | Create a category       |
| `DELETE` | `/api/categories/:id`  | ✅   | Delete a category       |

**Create category body:**
```json
{
  "name": "Finance",
  "color": "#f59e0b",
  "icon": "payments"
}
```

---

### AI Analysis

| Method | Endpoint           | Auth | Description                    |
|--------|--------------------|------|--------------------------------|
| `POST` | `/api/ai/analyze`  | ✅   | Analyze a task title with NLP  |

**Request:**
```json
{ "title": "URGENT: Fix production server crash ASAP!" }
```

**Response:**
```json
{
  "analysis": {
    "priority": "high",
    "category": "Work",
    "due_date": null,
    "urgency": 85,
    "tips": [
      "This task looks high-priority — consider scheduling it first.",
      "Adding a due date helps you stay on track."
    ]
  }
}
```

---

### Health

| Method | Endpoint       | Auth | Description       |
|--------|----------------|------|-------------------|
| `GET`  | `/api/health`  | ❌   | Server liveness   |

---

## 🤖 AI Smart Features

The built-in AI engine (`ai.js`) runs **100% offline** — no API keys, no cloud services.

### What it detects:

| Feature              | How it works                                                                  |
|----------------------|-------------------------------------------------------------------------------|
| **Priority**         | Scans for words like "urgent", "ASAP", "critical", "important", "deadline"    |
| **Category**         | Maps keywords to Work, Personal, Health, Learning                             |
| **Due Date**         | Parses "today", "tomorrow", "next Monday", "in 3 days", "end of week", etc.   |
| **Urgency Score**    | 0–100 score combining priority level, due proximity, and keyword signals      |
| **Productivity Tips**| Contextual suggestions based on the analysis result                           |

### Example keyword mappings:

```
"URGENT fix server"     → High priority, Work category, urgency 85
"morning yoga routine"  → Low priority, Health category, urgency 0
"study for exam"        → Medium priority, Learning category
"call doctor tomorrow"  → Medium priority, Health category, due: tomorrow
```

---

## 🎨 Features

### 🔐 Authentication
- Register/Login with name, email, and password
- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens expire after 7 days, stored in `localStorage`
- All task/category routes are protected — returns `401` without a valid token
- Rate limiting on auth routes: 20 requests / 15 minutes

### 📋 Task Management
- Create, edit, complete, and delete tasks
- Priority levels: 🔴 High · 🔵 Medium · 🟢 Low
- Optional due date with human-friendly display ("In 2h", "Tomorrow", "3d overdue")
- Assign tasks to categories with custom colors
- Real-time text search across title and description
- Filter by priority, status, or category

### 📊 Dashboard & Stats
- Live completion rate progress bar
- Streak counter (consecutive days with completed tasks)
- Upcoming deadline widget
- Overdue task alerts with notification badge
- Weekly bar chart (last 7 days of completions)

### 🎯 Three Views
1. **Dashboard (All Tasks)** — Full list + stats cards + quick-add input
2. **Active Tasks** — Focus mode toggle, priority-sorted list
3. **Completed Tasks** — Grouped by date (Today / Yesterday / Earlier)

### ⌨️ Keyboard Shortcuts

| Key          | Action              |
|--------------|---------------------|
| `Ctrl+K`     | Focus search bar    |
| `Ctrl+N`     | Open new task modal |
| `1`          | Dashboard view      |
| `2`          | Active tasks view   |
| `3`          | Completed tasks view|
| `Esc`        | Close modal/menus   |

---

## 🗄️ Database Schema

```sql
-- Users
CREATE TABLE users (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT NOT NULL,
  email            TEXT UNIQUE NOT NULL,
  password_hash    TEXT NOT NULL,
  avatar_initials  TEXT,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Categories (4 defaults seeded per user: Work, Personal, Health, Learning)
CREATE TABLE categories (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  name       TEXT NOT NULL,
  color      TEXT DEFAULT '#0051d5',
  icon       TEXT DEFAULT 'label',
  is_system  INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tasks
CREATE TABLE tasks (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL,
  category_id  INTEGER,
  title        TEXT NOT NULL,
  description  TEXT,
  priority     TEXT DEFAULT 'medium',   -- 'high' | 'medium' | 'low'
  status       TEXT DEFAULT 'active',   -- 'active' | 'completed'
  due_date     TEXT,
  completed_at TEXT,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);
```

---

## 🛡️ Security

- **SQL Injection** — All queries use parameterized statements (`better-sqlite3` prepared statements)
- **XSS Prevention** — All user content is HTML-escaped via `escHtml()` before rendering
- **Password Security** — bcrypt with 10 salt rounds; raw passwords never stored
- **Auth Middleware** — Every protected route validates the JWT before processing
- **CORS** — Configured headers on all API responses
- **Input Validation** — Email format, password length (min 8), and status enum validated server-side
- **Rate Limiting** — Auth endpoints throttled to prevent brute force

---

## ⚙️ Environment & Configuration

The app works out of the box with zero configuration. Optional environment variables:

| Variable       | Default         | Description                    |
|----------------|-----------------|--------------------------------|
| `PORT`         | `3000`          | HTTP port to listen on         |
| `JWT_SECRET`   | Auto-generated  | Secret for signing JWT tokens  |
| `DB_PATH`      | `./taskflow.db` | Path to the SQLite database    |

Set them in a `.env` file (requires `dotenv`) or as shell environment variables.

---

## 📦 npm Scripts

```bash
npm start       # Start the server (node server.js)
npm run dev     # Start with nodemon (auto-restart on changes)
```

---

## 🤝 Default Categories

Every new account is seeded with 4 default categories:

| Category  | Color     | Icon     |
|-----------|-----------|----------|
| Work      | `#0051d5` | work     |
| Personal  | `#009668` | person   |
| Health    | `#ba1a1a` | favorite |
| Learning  | `#7c4dff` | school   |

You can create additional custom categories and delete non-system ones.

---

## 📝 License

MIT — free to use, modify, and distribute.

---

> Built with ❤️ using Node.js, Express, SQLite, and vanilla JavaScript.

/**
 * ai.js — Smart Features Engine
 *
 * Provides rule-based NLP for:
 *  1. Priority detection from task title
 *  2. Category suggestion from task title
 *  3. Natural language date parsing
 *  4. Sentiment scoring (urgency)
 *
 * Completely offline — no API keys, no cloud calls, deterministic output.
 */

// ─── Priority Detection ──────────────────────────────────────────────────────

const HIGH_PRIORITY_PATTERNS = [
  /\b(urgent|urgently|asap|a\.s\.a\.p|critical|emergency|immediately|deadline|overdue|rush|must|crucial|vital|top.?priority|high.?priority|important|blocker)\b/i,
  /\b(client|boss|ceo|cto|board|stakeholder).*(presentation|meeting|review|call)\b/i,
  /\b(fix|resolve|solve|patch|hotfix).*(bug|issue|crash|error|outage|prod)\b/i,
  /!{2,}/,  // Multiple exclamation marks
  /⚠️|🔴|🚨|❗/,
];

const LOW_PRIORITY_PATTERNS = [
  /\b(someday|eventually|maybe|consider|nice.?to.?have|backlog|whenever|if.?time|low.?priority|optional|can.?wait|no.?rush)\b/i,
  /\b(idea|brainstorm|explore|research|look.?into|think.?about|dream|wish)\b/i,
];

/**
 * Detect priority level from task title text
 * @param {string} title
 * @returns {'high' | 'medium' | 'low'}
 */
function detectPriority(title) {
  if (!title) return 'medium';
  const text = title.toLowerCase();

  for (const pattern of HIGH_PRIORITY_PATTERNS) {
    if (pattern.test(text)) return 'high';
  }

  for (const pattern of LOW_PRIORITY_PATTERNS) {
    if (pattern.test(text)) return 'low';
  }

  return 'medium';
}

// ─── Category Suggestion ──────────────────────────────────────────────────────

const CATEGORY_PATTERNS = {
  Work: [
    /\b(meeting|standup|sprint|deadline|project|client|report|presentation|proposal|review|email|invoice|contract|budget|quarterly|stakeholder|team|colleague|manager|deploy|release|launch|pr|pull.?request|ticket|jira|slack|confluence|confluence|docs|document|office|desk|agenda|kpi|okr|roadmap|feedback)\b/i,
  ],
  Health: [
    /\b(workout|exercise|gym|run|jog|yoga|meditation|meditate|sleep|doctor|dentist|therapy|medicine|pill|diet|nutrition|calories|water|steps|walk|hike|bike|swim|stretch|mental.?health|mindfulness|breathing|rest|nap)\b/i,
  ],
  Learning: [
    /\b(read|book|course|lesson|study|learn|practice|tutorial|udemy|coursera|youtube|podcast|article|blog|research|skill|training|certification|exam|test|quiz|chapter|notes|flashcard|anki|project.*(learn|study|practice))\b/i,
  ],
  Personal: [
    /\b(groceries|grocery|shopping|cook|meal|recipe|family|friend|birthday|party|event|travel|vacation|holiday|home|house|clean|laundry|dishes|repair|bank|tax|insurance|payment|bill|phone|car|appointment|gift|date|social)\b/i,
  ],
};

/**
 * Suggest a category name from task title
 * @param {string} title
 * @param {Array<{name: string}>} userCategories - list of user's categories
 * @returns {string | null} category name or null if no match
 */
function suggestCategory(title, userCategories = []) {
  if (!title) return null;

  const categoryNames = userCategories.map(c => c.name);

  for (const [catName, patterns] of Object.entries(CATEGORY_PATTERNS)) {
    // Only suggest categories the user actually has
    if (!categoryNames.includes(catName)) continue;

    for (const pattern of patterns) {
      if (pattern.test(title)) return catName;
    }
  }

  return null;
}

// ─── Natural Language Date Parsing ───────────────────────────────────────────

/**
 * Parse natural language date expressions into ISO date strings
 * @param {string} text
 * @returns {string | null} ISO datetime string or null
 */
function parseNaturalDate(text) {
  if (!text || typeof text !== 'string') return null;
  const t = text.toLowerCase().trim();

  const now = new Date();
  const result = new Date(now);

  // "today"
  if (/\btoday\b/.test(t)) {
    result.setHours(23, 59, 0, 0);
    return result.toISOString();
  }

  // "tomorrow"
  if (/\btomorrow\b/.test(t)) {
    result.setDate(result.getDate() + 1);
    result.setHours(23, 59, 0, 0);
    return result.toISOString();
  }

  // "next monday/tuesday/.../sunday"
  const dayMatch = t.match(/\bnext\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/);
  if (dayMatch) {
    const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
    const targetDay = days.indexOf(dayMatch[1]);
    const diff = (targetDay - result.getDay() + 7) % 7 || 7;
    result.setDate(result.getDate() + diff);
    result.setHours(23, 59, 0, 0);
    return result.toISOString();
  }

  // "in N days/weeks"
  const inMatch = t.match(/\bin\s+(\d+)\s+(day|days|week|weeks)\b/);
  if (inMatch) {
    const n = parseInt(inMatch[1]);
    const unit = inMatch[2];
    result.setDate(result.getDate() + (unit.startsWith('week') ? n * 7 : n));
    result.setHours(23, 59, 0, 0);
    return result.toISOString();
  }

  // "this friday/monday/..."
  const thisMatch = t.match(/\bthis\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/);
  if (thisMatch) {
    const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
    const targetDay = days.indexOf(thisMatch[1]);
    const diff = (targetDay - result.getDay() + 7) % 7;
    result.setDate(result.getDate() + (diff === 0 ? 7 : diff));
    result.setHours(23, 59, 0, 0);
    return result.toISOString();
  }

  // "end of week" / "end of month"
  if (/end.?of.?week/.test(t)) {
    const daysUntilFriday = (5 - result.getDay() + 7) % 7 || 7;
    result.setDate(result.getDate() + daysUntilFriday);
    result.setHours(23, 59, 0, 0);
    return result.toISOString();
  }

  if (/end.?of.?month/.test(t)) {
    result.setMonth(result.getMonth() + 1, 0); // Last day of current month
    result.setHours(23, 59, 0, 0);
    return result.toISOString();
  }

  // Standard date formats: YYYY-MM-DD or MM/DD/YYYY
  const isoMatch = t.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const parsed = new Date(`${isoMatch[0]}T23:59:00`);
    if (!isNaN(parsed)) return parsed.toISOString();
  }

  return null;
}

// ─── Urgency Scoring ──────────────────────────────────────────────────────────

/**
 * Compute a 0–100 urgency score considering priority, due date, and keywords
 * @param {{priority: string, due_date: string, title: string}} task
 * @returns {number}
 */
function computeUrgency(task) {
  let score = 0;

  // Priority weight
  if (task.priority === 'high')   score += 40;
  if (task.priority === 'medium') score += 20;

  // Due date proximity
  if (task.due_date) {
    const hoursUntilDue = (new Date(task.due_date) - new Date()) / 3600000;
    if (hoursUntilDue < 0)    score += 40; // Overdue
    else if (hoursUntilDue < 2)   score += 35;
    else if (hoursUntilDue < 6)   score += 25;
    else if (hoursUntilDue < 24)  score += 20;
    else if (hoursUntilDue < 72)  score += 10;
  }

  // Keyword modifier
  if (HIGH_PRIORITY_PATTERNS.some(p => p.test(task.title))) score += 20;

  return Math.min(100, score);
}

// ─── Full Analysis (called by /api/ai/analyze) ─────────────────────────────

/**
 * Run full smart analysis on a task title
 * @param {string} title
 * @param {Array} userCategories
 * @returns {{ priority: string, category: string|null, due_date: string|null, urgency: number, tips: string[] }}
 */
function analyzeTask(title, userCategories = []) {
  const priority = detectPriority(title);
  const category = suggestCategory(title, userCategories);
  const due_date = parseNaturalDate(title);
  const urgency = computeUrgency({ priority, due_date, title });

  const tips = [];
  if (priority === 'high')  tips.push('This task looks high-priority — consider scheduling it first.');
  if (!due_date)            tips.push('Adding a due date helps you stay on track.');
  if (!category)            tips.push('Assigning a category makes it easier to filter later.');

  return { priority, category, due_date, urgency, tips };
}

module.exports = {
  detectPriority,
  suggestCategory,
  parseNaturalDate,
  computeUrgency,
  analyzeTask,
};

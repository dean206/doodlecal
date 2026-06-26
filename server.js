const express = require('express');
const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Database setup
const db = new Database(process.env.DB_PATH || 'polls.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS polls (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    organizer TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS time_slots (
    id TEXT PRIMARY KEY,
    poll_id TEXT NOT NULL,
    label TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (poll_id) REFERENCES polls(id)
  );

  CREATE TABLE IF NOT EXISTS votes (
    id TEXT PRIMARY KEY,
    poll_id TEXT NOT NULL,
    slot_id TEXT NOT NULL,
    voter_name TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (poll_id) REFERENCES polls(id),
    FOREIGN KEY (slot_id) REFERENCES time_slots(id)
  );
`);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── API ──────────────────────────────────────────────────────────────────────

// Create a poll
app.post('/api/polls', (req, res) => {
  const { title, description, organizer, slots } = req.body;
  if (!title || !organizer || !slots?.length) {
    return res.status(400).json({ error: 'title, organizer, and slots are required' });
  }

  const pollId = uuidv4();
  db.prepare('INSERT INTO polls (id, title, description, organizer) VALUES (?, ?, ?, ?)')
    .run(pollId, title, description || '', organizer);

  const insertSlot = db.prepare('INSERT INTO time_slots (id, poll_id, label, sort_order) VALUES (?, ?, ?, ?)');
  slots.forEach((label, i) => insertSlot.run(uuidv4(), pollId, label, i));

  res.json({ pollId });
});

// Get poll data (for voting page)
app.get('/api/polls/:id', (req, res) => {
  const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(req.params.id);
  if (!poll) return res.status(404).json({ error: 'Poll not found' });

  const slots = db.prepare('SELECT * FROM time_slots WHERE poll_id = ? ORDER BY sort_order').all(poll.id);

  // For each slot, get voters
  const votes = db.prepare('SELECT * FROM votes WHERE poll_id = ?').all(poll.id);
  const votesBySlot = {};
  for (const v of votes) {
    if (!votesBySlot[v.slot_id]) votesBySlot[v.slot_id] = [];
    votesBySlot[v.slot_id].push(v.voter_name);
  }

  res.json({
    poll,
    slots: slots.map(s => ({
      ...s,
      voters: votesBySlot[s.id] || [],
      count: (votesBySlot[s.id] || []).length
    }))
  });
});

// Submit votes (one person, multiple slots)
app.post('/api/polls/:id/vote', (req, res) => {
  const { voterName, slotIds } = req.body;
  if (!voterName || !slotIds?.length) {
    return res.status(400).json({ error: 'voterName and slotIds are required' });
  }

  const poll = db.prepare('SELECT id FROM polls WHERE id = ?').get(req.params.id);
  if (!poll) return res.status(404).json({ error: 'Poll not found' });

  // Remove existing votes from this person for this poll (allow re-voting)
  db.prepare('DELETE FROM votes WHERE poll_id = ? AND voter_name = ?').run(poll.id, voterName);

  const insert = db.prepare('INSERT INTO votes (id, poll_id, slot_id, voter_name) VALUES (?, ?, ?, ?)');
  for (const slotId of slotIds) {
    insert.run(uuidv4(), poll.id, slotId, voterName);
  }

  res.json({ ok: true });
});

// ── Pages ────────────────────────────────────────────────────────────────────

app.get('/poll/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'vote.html'));
});

app.get('/results/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'results.html'));
});

app.listen(PORT, () => {
  console.log(`Meeting Poll running at http://localhost:${PORT}`);
});

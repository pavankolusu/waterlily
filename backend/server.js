const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 4000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'survey.db');

if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, '');
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL DEFAULT 'text',
    required INTEGER NOT NULL DEFAULT 1
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id INTEGER NOT NULL,
    question_id INTEGER NOT NULL,
    answer TEXT,
    FOREIGN KEY (submission_id) REFERENCES submissions(id),
    FOREIGN KEY (question_id) REFERENCES questions(id)
  )`);
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/questions', (_req, res) => {
  db.all('SELECT id, title, description, type, required FROM questions ORDER BY id ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB_ERROR', details: err.message });
    res.json(rows);
  });
});

app.post('/api/submissions', (req, res) => {
  const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];

  db.all('SELECT id, required FROM questions', [], (qErr, qRows) => {
    if (qErr) return res.status(500).json({ error: 'DB_ERROR', details: qErr.message });

    const requiredIds = qRows.filter(q => q.required === 1).map(q => q.id);
    const provided = new Map(answers.map(a => [a.questionId, a.answer]));
    for (const rq of requiredIds) {
      const v = provided.get(rq);
      if (v === undefined || v === null || String(v).trim() === '') {
        return res.status(400).json({ error: 'VALIDATION_ERROR', message: `Missing answer for required question ${rq}` });
      }
    }

    db.run('INSERT INTO submissions DEFAULT VALUES', function (sErr) {
      if (sErr) return res.status(500).json({ error: 'DB_ERROR', details: sErr.message });
      const submissionId = this.lastID;

      const stmt = db.prepare('INSERT INTO responses (submission_id, question_id, answer) VALUES (?, ?, ?)');
      for (const a of answers) stmt.run([submissionId, a.questionId, String(a.answer ?? '')]);
      stmt.finalize((fErr) => {
        if (fErr) return res.status(500).json({ error: 'DB_ERROR', details: fErr.message });
        res.status(201).json({ submissionId });
      });
    });
  });
});

app.get('/api/submissions/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'BAD_REQUEST' });

  db.get('SELECT id, created_at FROM submissions WHERE id = ?', [id], (sErr, submission) => {
    if (sErr) return res.status(500).json({ error: 'DB_ERROR', details: sErr.message });
    if (!submission) return res.status(404).json({ error: 'NOT_FOUND' });

    const sql = `
      SELECT q.id as questionId, q.title, q.description, q.type, q.required, r.answer
      FROM responses r
      JOIN questions q ON q.id = r.question_id
      WHERE r.submission_id = ?
      ORDER BY q.id ASC
    `;
    db.all(sql, [id], (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB_ERROR', details: err.message });
      res.json({ submission: { id: submission.id, createdAt: submission.created_at }, items: rows });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});

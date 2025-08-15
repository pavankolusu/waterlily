const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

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

  db.run('DELETE FROM questions');
  const stmt = db.prepare('INSERT INTO questions (title, description, type, required) VALUES (?, ?, ?, ?)');
  stmt.run(['Your full name', 'Please enter your legal name', 'text', 1]);
  stmt.run(['Your age', 'Enter age in years', 'number', 1]);
  stmt.run(['Gender', 'Type male/female/other', 'text', 0]);
  stmt.run(['Annual household income (USD)', 'Numbers only', 'number', 0]);
  stmt.run(['Pre-existing conditions', 'E.g., diabetes, hypertension', 'text', 0]);
  stmt.finalize(() => {
    console.log('Seed complete. Questions inserted.');
    db.close();
  });
});

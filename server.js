const express = require('express');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'students.db'));
db.exec(`CREATE TABLE IF NOT EXISTS students (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  roll   TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name   TEXT NOT NULL,
  email  TEXT NOT NULL,
  course TEXT NOT NULL,
  year   INTEGER NOT NULL CHECK (year BETWEEN 1 AND 4),
  marks  REAL NOT NULL CHECK (marks BETWEEN 0 AND 100)
)`);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Returns [values] when valid, or sends a 400 and returns null
function read(req, res) {
  const b = req.body;
  const text = k => String(b[k] ?? '').trim();
  const [roll, name, email, course] = ['roll', 'name', 'email', 'course'].map(text);
  const year = Number(b.year), marks = text('marks') === '' ? NaN : Number(b.marks);
  let error;
  if (!roll || !name || !course) error = 'Roll number, name and course are required.';
  else if (!/^\S+@\S+\.\S+$/.test(email)) error = 'Enter a valid email address.';
  else if (![1, 2, 3, 4].includes(year)) error = 'Year must be 1 to 4.';
  else if (!(marks >= 0 && marks <= 100)) error = 'Marks must be 0 to 100.';
  if (error) { res.status(400).json({ error }); return null; }
  return [roll, name, email, course, year, marks];
}

app.get('/api/students', (req, res) => {
  res.json(db.prepare('SELECT * FROM students ORDER BY roll').all());
});

app.post('/api/students', (req, res) => {
  const v = read(req, res);
  if (!v) return;
  const r = db.prepare('INSERT INTO students (roll,name,email,course,year,marks) VALUES (?,?,?,?,?,?)').run(...v);
  res.status(201).json({ id: Number(r.lastInsertRowid) });
});

app.put('/api/students/:id', (req, res) => {
  const v = read(req, res);
  if (!v) return;
  const r = db.prepare('UPDATE students SET roll=?,name=?,email=?,course=?,year=?,marks=? WHERE id=?').run(...v, Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: 'Student not found.' });
  res.json({ ok: true });
});

app.delete('/api/students/:id', (req, res) => {
  const r = db.prepare('DELETE FROM students WHERE id=?').run(Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: 'Student not found.' });
  res.status(204).end();
});

app.use((err, req, res, next) => {
  if (String(err.message).includes('UNIQUE'))
    return res.status(409).json({ error: 'That roll number is already in use.' });
  console.error(err);
  res.status(err.status || 500).json({ error: 'The request could not be completed.' });
});

app.listen(process.env.PORT || 3000, () => console.log(`Open http://localhost:${process.env.PORT || 3000}`));

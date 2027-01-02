// Database tables (Cloudflare D1 = SQLite). They are created automatically the first time the site runs,
// so there is no SQL to paste anywhere.
const NOW = "(strftime('%Y-%m-%dT%H:%M:%fZ','now'))";
const COMMON = `id TEXT PRIMARY KEY, title TEXT NOT NULL, subject TEXT NOT NULL CHECK (subject IN ('maths','reasoning','exams')), chapter TEXT, exam TEXT`;

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS notes (${COMMON}, file_path TEXT NOT NULL, file_size INTEGER, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT ${NOW})`,
  `CREATE TABLE IF NOT EXISTS videos (${COMMON}, url TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT ${NOW})`,
  `CREATE TABLE IF NOT EXISTS tests (${COMMON}, minutes INTEGER NOT NULL DEFAULT 8 CHECK (minutes BETWEEN 1 AND 180), published INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT ${NOW})`,
  `CREATE TABLE IF NOT EXISTS questions (position INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, test_id TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE, question TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL, c TEXT NOT NULL, d TEXT NOT NULL, answer INTEGER NOT NULL CHECK (answer BETWEEN 0 AND 3), explanation TEXT, created_at TEXT NOT NULL DEFAULT ${NOW})`,
  `CREATE INDEX IF NOT EXISTS questions_test ON questions (test_id, position)`,
  `CREATE TABLE IF NOT EXISTS announcements (id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT ${NOW})`,
  `CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK (id = 1), youtube TEXT, whatsapp TEXT, telegram TEXT, about TEXT, approach TEXT, photo_path TEXT)`,
  `INSERT OR IGNORE INTO settings (id) VALUES (1)`,
  `CREATE TABLE IF NOT EXISTS enquiries (id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT ${NOW})`,
  `CREATE TABLE IF NOT EXISTS lessons (id TEXT PRIMARY KEY, subject TEXT NOT NULL, pos INTEGER NOT NULL DEFAULT 0, title TEXT NOT NULL, summary TEXT, body TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL DEFAULT ${NOW})`,
  `CREATE INDEX IF NOT EXISTS lessons_subject ON lessons (subject, pos)`,
  `CREATE TABLE IF NOT EXISTS hits (k TEXT NOT NULL, t INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS hits_k ON hits (k, t)`
];

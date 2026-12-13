CREATE TABLE users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name          TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'barn' CHECK (role IN ('forelder', 'barn'))
);

CREATE TABLE chores (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    name   TEXT NOT NULL,
    points INTEGER NOT NULL DEFAULT 1 CHECK (points BETWEEN 1 AND 10),
    active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE completed_chores (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id  INTEGER NOT NULL REFERENCES users(id),
    chore_id INTEGER NOT NULL REFERENCES chores(id),
    done_at  TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX idx_completed_user ON completed_chores(user_id);
CREATE INDEX idx_completed_done_at ON completed_chores(done_at);

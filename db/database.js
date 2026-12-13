const path = require('path');
const Database = require('better-sqlite3');

const file = process.env.DB_FILE || path.join(__dirname, '..', 'ryddeapp.db');

const db = new Database(file);
db.pragma('foreign_keys = ON');

module.exports = db;

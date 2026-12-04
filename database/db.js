const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(
    path.join(__dirname, 'football.db'),
    (err) => {
        if (err) {
            console.log('Database connection failed:', err.message);
        } else {
            console.log('Connected to SQLite database');
        }
    }
);

db.run(`
    CREATE TABLE IF NOT EXISTS players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        team TEXT NOT NULL,
        position TEXT NOT NULL,
        jerseyNumber INTEGER,
        age INTEGER,
        height TEXT,
        weight INTEGER,
        college TEXT
    )
`);

db.run('ALTER TABLE players ADD COLUMN headshot TEXT', (err) => {
    if (err && !err.message.includes('duplicate column name')) {
        console.log(err.message);
    }
});

db.run(`
    CREATE TABLE IF NOT EXISTS depth_charts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team TEXT NOT NULL,
        unit TEXT NOT NULL,
        slot TEXT NOT NULL,
        playerId INTEGER NOT NULL,
        UNIQUE(team, unit, slot)
    )
`);

module.exports = db;
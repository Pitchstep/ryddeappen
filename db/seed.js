// Lager tabellene på nytt og fyller dem med testdata.
// Kjøres med: npm run seed

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const db = require('./database');

// Alle testbrukerne har samme passord, så det er lett å teste
const TEST_PASSWORD = 'ryddig123';

const users = [
    { username: 'kari', name: 'Kari', role: 'forelder' },
    { username: 'ola', name: 'Ola', role: 'forelder' },
    { username: 'emma', name: 'Emma', role: 'barn' },
    { username: 'jonas', name: 'Jonas', role: 'barn' }
];

const chores = [
    ['Tømme oppvaskmaskinen', 2],
    ['Ta ut søpla', 1],
    ['Støvsuge stua', 3],
    ['Vaske badet', 4],
    ['Rydde rommet sitt', 2],
    ['Lage middag', 4],
    ['Dekke på bordet', 1],
    ['Henge opp klesvask', 2],
    ['Mate katten', 1],
    ['Tørke støv', 2]
];

// Hvor ofte hver person gjør noe en vanlig dag (0 til 1).
// Ulike tall gjør at statistikken får noe å vise.
const howOften = { kari: 0.9, ola: 0.55, emma: 0.6, jonas: 0.35 };

function formatDate(d) {
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
        `${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function seed() {
    db.exec(`
        DROP TABLE IF EXISTS completed_chores;
        DROP TABLE IF EXISTS chores;
        DROP TABLE IF EXISTS users;
    `);
    db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

    const hash = bcrypt.hashSync(TEST_PASSWORD, 10);
    const insertUser = db.prepare('INSERT INTO users (username, password_hash, name, role) VALUES (?, ?, ?, ?)');
    const userIds = {};
    for (const u of users) {
        userIds[u.username] = insertUser.run(u.username, hash, u.name, u.role).lastInsertRowid;
    }

    const insertChore = db.prepare('INSERT INTO chores (name, points) VALUES (?, ?)');
    const choreIds = chores.map(([name, points]) => insertChore.run(name, points).lastInsertRowid);

    // Registreringer de siste 40 dagene
    const insertDone = db.prepare('INSERT INTO completed_chores (user_id, chore_id, done_at) VALUES (?, ?, ?)');
    const addAll = db.transaction(() => {
        for (let daysAgo = 40; daysAgo >= 0; daysAgo--) {
            for (const username of Object.keys(howOften)) {
                if (Math.random() > howOften[username]) continue;

                const count = randomInt(1, 2);
                for (let i = 0; i < count; i++) {
                    const when = new Date();
                    when.setDate(when.getDate() - daysAgo);
                    when.setHours(randomInt(8, 21), randomInt(0, 59));
                    if (when > new Date()) continue;

                    const choreId = choreIds[randomInt(0, choreIds.length - 1)];
                    insertDone.run(userIds[username], choreId, formatDate(when));
                }
            }
        }
    });
    addAll();
}

if (require.main === module) {
    seed();
    const count = db.prepare('SELECT COUNT(*) AS n FROM completed_chores').get().n;
    console.log(`Databasen er klar med ${users.length} brukere, ${chores.length} oppgaver og ${count} registreringer.`);
}

module.exports = { seed, TEST_PASSWORD };

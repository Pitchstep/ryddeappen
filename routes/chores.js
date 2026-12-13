const express = require('express');
const db = require('../db/database');
const { requireLogin, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireLogin);

// Gjør om til et positivt heltall, eller null hvis det ikke går
function toId(value) {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 ? n : null;
}

// --- Oppgaver ---

router.get('/chores', (req, res) => {
    const chores = db.prepare('SELECT id, name, points FROM chores WHERE active = 1 ORDER BY name').all();
    res.json(chores);
});

router.post('/chores', requireAdmin, (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const points = Number(body.points);

    if (name.length < 2 || name.length > 60) {
        return res.status(400).json({ error: 'Navnet må være mellom 2 og 60 tegn' });
    }
    if (!Number.isInteger(points) || points < 1 || points > 10) {
        return res.status(400).json({ error: 'Poeng må være et heltall fra 1 til 10' });
    }

    const exists = db.prepare('SELECT id FROM chores WHERE LOWER(name) = LOWER(?) AND active = 1').get(name);
    if (exists) {
        return res.status(409).json({ error: 'Det finnes allerede en oppgave med det navnet' });
    }

    const result = db.prepare('INSERT INTO chores (name, points) VALUES (?, ?)').run(name, points);
    res.status(201).json({ id: result.lastInsertRowid, name, points });
});

// Oppgaven blir bare skjult (active = 0), så den gamle historikken ikke forsvinner
router.delete('/chores/:id', requireAdmin, (req, res) => {
    const id = toId(req.params.id);
    const result = db.prepare('UPDATE chores SET active = 0 WHERE id = ? AND active = 1').run(id);

    if (result.changes === 0) {
        return res.status(404).json({ error: 'Fant ikke oppgaven' });
    }
    res.json({ message: 'Oppgaven er slettet' });
});

// --- Utførte oppgaver ---

router.get('/completed', (req, res) => {
    let limit = toId(req.query.limit) || 100;
    if (limit > 500) limit = 500;

    const rows = db.prepare(`
        SELECT cc.id, cc.done_at, cc.user_id, u.name AS user, c.name AS chore, c.points
        FROM completed_chores cc
        JOIN users u ON u.id = cc.user_id
        JOIN chores c ON c.id = cc.chore_id
        ORDER BY cc.done_at DESC, cc.id DESC
        LIMIT ?
    `).all(limit);

    res.json(rows);
});

router.post('/completed', (req, res) => {
    const choreId = toId((req.body || {}).chore_id);
    const chore = choreId && db.prepare('SELECT * FROM chores WHERE id = ? AND active = 1').get(choreId);

    if (!chore) {
        return res.status(400).json({ error: 'Velg en gyldig oppgave' });
    }

    // Brukeren hentes fra sesjonen, ikke fra det klienten sender
    const result = db.prepare('INSERT INTO completed_chores (user_id, chore_id) VALUES (?, ?)')
        .run(req.session.userId, chore.id);

    const row = db.prepare('SELECT id, done_at FROM completed_chores WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ id: row.id, chore: chore.name, points: chore.points, done_at: row.done_at });
});

router.delete('/completed/:id', (req, res) => {
    const row = db.prepare('SELECT * FROM completed_chores WHERE id = ?').get(toId(req.params.id));

    if (!row) {
        return res.status(404).json({ error: 'Fant ikke registreringen' });
    }
    if (row.user_id !== req.session.userId && req.session.role !== 'forelder') {
        return res.status(403).json({ error: 'Du kan bare angre dine egne registreringer' });
    }

    db.prepare('DELETE FROM completed_chores WHERE id = ?').run(row.id);
    res.json({ message: 'Registreringen er fjernet' });
});

module.exports = router;

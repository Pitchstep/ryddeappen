const express = require('express');
const db = require('../db/database');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

// Finner datoen perioden starter, som tekst (YYYY-MM-DD)
function periodStart(period) {
    const d = new Date();

    if (period === 'week') {
        // Uka starter på mandag. getDay() gir 0 for søndag.
        const daysSinceMonday = (d.getDay() + 6) % 7;
        d.setDate(d.getDate() - daysSinceMonday);
    } else if (period === 'month') {
        d.setDate(1);
    } else {
        return '0000-01-01';
    }

    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

router.get('/stats', requireLogin, (req, res) => {
    const period = req.query.period || 'week';

    if (!['week', 'month', 'all'].includes(period)) {
        return res.status(400).json({ error: 'Perioden må være week, month eller all' });
    }

    // LEFT JOIN gjør at også de som ikke har gjort noe kommer med (med 0)
    const rows = db.prepare(`
        SELECT u.id, u.name,
               COUNT(cc.id) AS count,
               COALESCE(SUM(c.points), 0) AS points
        FROM users u
        LEFT JOIN completed_chores cc ON cc.user_id = u.id AND cc.done_at >= ?
        LEFT JOIN chores c ON c.id = cc.chore_id
        GROUP BY u.id
        ORDER BY points DESC, count DESC, u.name
    `).all(periodStart(period));

    res.json(rows);
});

module.exports = router;

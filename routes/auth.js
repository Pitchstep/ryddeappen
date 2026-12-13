const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db/database');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res, next) => {
    const { username, password } = req.body || {};

    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
        return res.status(400).json({ error: 'Skriv inn brukernavn og passord' });
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username.trim().toLowerCase());

    // Samme melding om brukeren ikke finnes eller passordet er feil,
    // så man ikke kan finne ut hvilke brukernavn som finnes
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: 'Feil brukernavn eller passord' });
    }

    // Ny sesjons-id ved innlogging
    req.session.regenerate(err => {
        if (err) return next(err);
        req.session.userId = user.id;
        req.session.role = user.role;
        res.json({ id: user.id, name: user.name, role: user.role });
    });
});

router.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.json({ message: 'Du er logget ut' });
    });
});

router.get('/me', requireLogin, (req, res) => {
    const user = db.prepare('SELECT id, username, name, role FROM users WHERE id = ?').get(req.session.userId);
    if (!user) {
        return res.status(401).json({ error: 'Du må logge inn først' });
    }
    res.json(user);
});

module.exports = router;

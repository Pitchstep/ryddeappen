const path = require('path');
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/auth');
const choreRoutes = require('./routes/chores');
const statsRoutes = require('./routes/stats');

const app = express();

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || 'bytt-denne-hemmeligheten',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24 * 7 // en uke
    }
}));

// Sidene i appen krever innlogging. login.html, css og js er åpne.
const protectedPages = ['/', '/index.html', '/historikk.html', '/statistikk.html', '/admin.html'];
app.get(protectedPages, (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect('/login.html');
    }
    next();
});

app.use('/api', authRoutes);
app.use('/api', statsRoutes);
app.use('/api', choreRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Fant ikke dette endepunktet' });
});

app.use(express.static(path.join(__dirname, 'public')));

// Ugyldig JSON og andre feil
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Ugyldig JSON' });
    }
    console.error(err);
    res.status(500).json({ error: 'Noe gikk galt på serveren' });
});

module.exports = app;

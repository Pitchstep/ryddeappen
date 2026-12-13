function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Du må logge inn først' });
    }
    next();
}

function requireAdmin(req, res, next) {
    if (req.session.role !== 'forelder') {
        return res.status(403).json({ error: 'Bare foreldre kan gjøre dette' });
    }
    next();
}

module.exports = { requireLogin, requireAdmin };

// routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');
const db = require('../db');

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }

    try {
        // Syntaxe mysql2 avec promise()
        const [rows] = await db.query(
            'SELECT * FROM utilisateurs WHERE email = ? LIMIT 1',
            [email]
        );

        const user = rows[0];
        if (!user) {
            return res.status(401).json({ message: 'Identifiants invalides.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Identifiants invalides.' });
        }

        const token = jwt.sign(
            { id: user.id, nom: user.nom, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({
            message: 'Connexion réussie.',
            token,
            utilisateur: { id: user.id, nom: user.nom, email: user.email } // ← "utilisateur" pas "user"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', async (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Token manquant.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const [rows] = await db.query(
            'SELECT id, nom, email FROM utilisateurs WHERE id = ?',
            [decoded.id]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Utilisateur introuvable.' });
        }

        return res.json(rows[0]);

    } catch (err) {
        return res.status(401).json({ message: 'Token invalide ou expiré.' });
    }
});

module.exports = router;
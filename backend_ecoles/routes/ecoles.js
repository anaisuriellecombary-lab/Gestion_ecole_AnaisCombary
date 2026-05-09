const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/ecoles
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM ecoles ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/ecoles
router.post('/', async (req, res) => {
    const { libelle, code, telephone, adresse, email } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO ecoles (libelle, code, telephone, adresse, email) VALUES (?, ?, ?, ?, ?)',
            [libelle, code, telephone, adresse, email]
        );
        res.status(201).json({ id: result.insertId, libelle, code, telephone, adresse, email });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/ecoles/:id
router.put('/:id', async (req, res) => {
    const { libelle, code, telephone, adresse, email } = req.body;
    try {
        await db.query(
            'UPDATE ecoles SET libelle=?, code=?, telephone=?, adresse=?, email=? WHERE id=?',
            [libelle, code, telephone, adresse, email, req.params.id]
        );
        res.json({ message: 'École mise à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/ecoles/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM ecoles WHERE id = ?', [req.params.id]);
        res.json({ message: 'École supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
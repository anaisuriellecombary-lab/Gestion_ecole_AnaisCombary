const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM anneeacademiques ORDER BY id ASC'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

router.post('/', async (req, res) => {
    const { libelle, date_debut, date_fin, est_active } = req.body;
    if (!libelle) return res.status(400).json({ message: 'Le libellé est requis.' });
    try {
        const [result] = await db.query(
            'INSERT INTO anneeacademiques (libelle, date_debut, date_fin, est_active) VALUES (?, ?, ?, ?)',
            [libelle, date_debut, date_fin, est_active ? 1 : 0]
        );
        res.status(201).json({ id: result.insertId, libelle });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/anneeacademiques/:id
router.put('/:id', async (req, res) => {
    const { libelle, date_debut, date_fin, est_active } = req.body;
    try {
        await db.query(
            'UPDATE anneeacademiques SET libelle=?, date_debut=?, date_fin=?, est_active=? WHERE id=?',
            [libelle, date_debut, date_fin, est_active ? 1 : 0, req.params.id]
        );
        res.json({ message: 'Année académique mise à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/anneeacademiques/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM anneeacademiques WHERE id = ?', [req.params.id]);
        res.json({ message: 'Année académique supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
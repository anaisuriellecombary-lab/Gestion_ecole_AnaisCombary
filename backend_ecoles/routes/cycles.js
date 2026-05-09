const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/cycles
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM cycles ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/cycles
router.post('/', async (req, res) => {
    const { libelle, duree_annees } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO cycles (libelle, duree_annees) VALUES (?, ?)',
            [libelle, duree_annees]
        );
        res.status(201).json({ id: result.insertId, libelle, duree_annees });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/cycles/:id
router.put('/:id', async (req, res) => {
    const { libelle, duree_annees } = req.body;
    try {
        await db.query(
            'UPDATE cycles SET libelle=?, duree_annees=? WHERE id=?',
            [libelle, duree_annees, req.params.id]
        );
        res.json({ message: 'Cycle mis à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/cycles/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM cycles WHERE id = ?', [req.params.id]);
        res.json({ message: 'Cycle supprimé.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
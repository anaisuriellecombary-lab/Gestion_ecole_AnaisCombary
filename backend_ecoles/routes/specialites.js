const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/specialites
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM specialites ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/specialites
router.post('/', async (req, res) => {
    const { libelle, description, filieres_id } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO specialites (libelle, description, filieres_id) VALUES (?, ?, ?)',
            [libelle, description, filieres_id]
        );
        res.status(201).json({ id: result.insertId, libelle, description, filieres_id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/specialites/:id
router.put('/:id', async (req, res) => {
    const { libelle, description, filieres_id } = req.body;
    try {
        await db.query(
            'UPDATE specialites SET libelle=?, description=?, filieres_id=? WHERE id=?',
            [libelle, description, filieres_id, req.params.id]
        );
        res.json({ message: 'Spécialité mise à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/specialites/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM specialites WHERE id = ?', [req.params.id]);
        res.json({ message: 'Spécialité supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
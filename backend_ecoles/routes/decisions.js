const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/décision
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM decisions ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/décision
router.post('/', async (req, res) => {
    const { libelle, description } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO decisions (libelle, description) VALUES (?,  ?)',
            [libelle, description]
        );
        res.status(201).json({ id: result.insertId, libelle, description });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/décision/:id
router.put('/:id', async (req, res) => {
    const { libelle, code, description } = req.body;
    try {
        await db.query(
            'UPDATE decisions SET libelle=?, description=? WHERE id=?',
            [libelle, code, description, req.params.id]
        );
        res.json({ message: 'Decision mise à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/décision/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM decisions WHERE id = ?', [req.params.id]);
        res.json({ message: 'Decision supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
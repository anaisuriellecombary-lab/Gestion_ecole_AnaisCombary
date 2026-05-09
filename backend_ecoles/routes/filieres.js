const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/filieres
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM filieres ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/filieres
router.post('/', async (req, res) => {
    const { libelle, code, description } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO filieres (libelle, code, description) VALUES (?, ?, ?)',
            [libelle, code, description]
        );
        res.status(201).json({ id: result.insertId, libelle, code, description });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/filieres/:id
router.put('/:id', async (req, res) => {
    const { libelle, code, description } = req.body;
    try {
        await db.query(
            'UPDATE filieres SET libelle=?, code=?, description=? WHERE id=?',
            [libelle, code, description, req.params.id]
        );
        res.json({ message: 'Filière mise à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/filieres/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM filieres WHERE id = ?', [req.params.id]);
        res.json({ message: 'Filière supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/civilités 
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM civilites ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/civilités 
router.post('/', async (req, res) => {
    const { libelle, abreviation } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO civilites (libelle, abreviation) VALUES (?, ?)',
            [libelle, abreviation]
        );
        res.status(201).json({ id: result.insertId, libelle, abreviation });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/civilités /:id
router.put('/:id', async (req, res) => {
    const { libelle, abreviation } = req.body;
    try {
        await db.query(
            'UPDATE civilités  SET libelle=?, abreviation=? WHERE id=?',
            [libelle, abreviation, req.params.id]
        );
        res.json({ message: 'Civilité mise à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/civilités /:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM civilites WHERE id = ?', [req.params.id]);
        res.json({ message: 'École supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
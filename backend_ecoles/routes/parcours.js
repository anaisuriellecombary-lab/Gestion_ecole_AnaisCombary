const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
      SELECT p.id, p.libelle,
             s.libelle AS specialite,
             n.libelle AS niveau,
             c.libelle AS cycle
      FROM parcours p
      LEFT JOIN specialites s ON s.id = p.specialites_id
      LEFT JOIN niveaux     n ON n.id = p.niveaux_id
      LEFT JOIN cycles      c ON c.id = p.cycles_id
      ORDER BY p.libelle
    `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

router.post('/', async (req, res) => {
    const { libelle, specialites_id, niveaux_id, cycles_id } = req.body;
    if (!libelle) return res.status(400).json({ message: 'Le libellé est requis.' });
    try {
        const [result] = await db.query(
            'INSERT INTO parcours (libelle, specialites_id, niveaux_id, cycles_id) VALUES (?, ?, ?, ?)',
            [libelle, specialites_id, niveaux_id, cycles_id]
        );
        res.status(201).json({ id: result.insertId, libelle });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/parcours/:id
router.put('/:id', async (req, res) => {
    const { libelle, specialites_id, niveaux_id, cycles_id } = req.body;
    try {
        await db.query(
            'UPDATE parcours SET libelle=?, specialites_id=?, niveaux_id=?, cycles_id=? WHERE id=?',
            [libelle, specialites_id, niveaux_id, cycles_id, req.params.id]
        );
        res.json({ message: 'Parcours mis à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/parcours/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM parcours WHERE id = ?', [req.params.id]);
        res.json({ message: 'Parcours supprimé.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
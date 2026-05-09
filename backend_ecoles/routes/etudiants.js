const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/etudiants
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM etudiants ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// ✅ GET /api/etudiants/non-inscrits
router.get('/non-inscrits', async (req, res) => {
    const sql = `
        SELECT e.id, e.nom, e.prenoms
        FROM etudiants e
        WHERE e.id NOT IN (
            SELECT etudiants_id FROM inscriptions
            WHERE annee_academique_id = (
                SELECT id FROM anneeacademiques WHERE est_active = 1
            )
        )
        ORDER BY e.nom, e.prenoms
    `;
    try {
        const [rows] = await db.query(sql);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/etudiants
router.post('/', async (req, res) => {
    const { nom, prenoms, pays_id, civilites_id, dateNaissance, email, telephone } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO etudiants (nom, prenoms, pays_id, civilites_id, dateNaissance, email, telephone) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [nom, prenoms, pays_id, civilites_id, dateNaissance, email, telephone]
        );
        res.status(201).json({ id: result.insertId, nom, prenoms, pays_id, civilites_id, dateNaissance, email, telephone });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/etudiants/:id
router.put('/:id', async (req, res) => {
    const { nom, prenoms, pays_id, civilites_id, dateNaissance, email, telephone } = req.body;
    try {
        await db.query(
            'UPDATE etudiants SET nom=?, prenoms=?, pays_id=?, civilites_id=?, dateNaissance=?, email=?, telephone=? WHERE id=?',
            [nom, prenoms, pays_id, civilites_id, dateNaissance, email, telephone, req.params.id]
        );
        res.json({ message: 'Étudiant mis à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/etudiants/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM etudiants WHERE id = ?', [req.params.id]);
        res.json({ message: 'Étudiant supprimé.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
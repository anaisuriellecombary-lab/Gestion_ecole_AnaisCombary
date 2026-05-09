const express = require('express');
const router = express.Router();
const db = require('../db');



router.get('/non-inscrits', async (req, res) => {
    const sql = `
        SELECT e.id, e.nom, e.prenoms
        FROM etudiants e
        WHERE e.id NOT IN (
            SELECT etudiants_id FROM inscriptions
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

// GET /api/inscriptions?annee_id=1
router.get('/', async (req, res) => {
    const { annee_id } = req.query;

    let sql = `
        SELECT
            i.id,
            i.etudiants_id,           -- ✅ IDs nécessaires pour prépopuler le formulaire edit
            i.annee_academique_id,
            i.parcours_id,
            i.decisions_id,
            CONCAT(e.nom, ' ', e.prenoms) AS etudiant,
            a.libelle                      AS annee_academique,
            p.libelle                      AS parcours,
            d.libelle                      AS decision,
            i.dateInscription
        FROM inscriptions i
        JOIN etudiants        e ON e.id = i.etudiants_id
        JOIN anneeacademiques a ON a.id = i.annee_academique_id
        JOIN parcours         p ON p.id = i.parcours_id
        JOIN decisions        d ON d.id = i.decisions_id
    `;

    const params = [];
    if (annee_id) {
        sql += ' WHERE i.annee_academique_id = ?';
        params.push(annee_id);
    }

    sql += ' ORDER BY i.dateInscription DESC';

    try {
        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// POST /api/inscriptions
router.post('/', async (req, res) => {
    const { etudiants_id, parcours_id, annee_academique_id, decisions_id, dateInscription } = req.body;

    if (!etudiants_id || !parcours_id || !annee_academique_id || !decisions_id) {
        return res.status(400).json({ message: 'Tous les champs sont requis.' });
    }

    try {
        const [result] = await db.query(
            `INSERT INTO inscriptions
        (etudiants_id, parcours_id, annee_academique_id, decisions_id, dateInscription)
       VALUES (?, ?, ?, ?, ?)`,
            [etudiants_id, parcours_id, annee_academique_id, decisions_id, dateInscription || new Date()]
        );
        res.status(201).json({ id: result.insertId, message: 'Inscription créée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/inscriptions/:id
router.put('/:id', async (req, res) => {
    const { etudiants_id, parcours_id, annee_academique_id, decisions_id, dateInscription } = req.body;
    try {
        await db.query(
            'UPDATE inscriptions SET etudiants_id=?, parcours_id=?, annee_academique_id=?, decisions_id=?, dateInscription=? WHERE id=?',
            [etudiants_id, parcours_id, annee_academique_id, decisions_id, dateInscription, req.params.id]
        );
        res.json({ message: 'Inscription mise à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/inscriptions/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM inscriptions WHERE id = ?', [req.params.id]);
        res.json({ message: 'Inscription supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
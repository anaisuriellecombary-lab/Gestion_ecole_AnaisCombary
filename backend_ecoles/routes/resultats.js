const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/resultats?annee_id=&parcours_id=
router.get('/', async (req, res) => {
    const { annee_id, parcours_id } = req.query;
    let sql = `
        SELECT
            r.id,
            r.etudiants_id,            -- ✅ IDs pour prépopuler le formulaire edit
            r.annee_academique_id,
            r.parcours_id,
            r.decisions_id,
            CONCAT(e.nom, ' ', e.prenoms) AS etudiant,
            a.libelle                      AS annee_academique,
            p.libelle                      AS parcours,
            d.libelle                      AS decision,
            r.observation
        FROM resultats r
        JOIN etudiants        e ON e.id = r.etudiants_id
        JOIN anneeacademiques a ON a.id = r.annee_academique_id
        JOIN parcours         p ON p.id = r.parcours_id
        JOIN decisions        d ON d.id = r.decisions_id
        WHERE 1=1
    `;
    const params = [];
    if (annee_id) { sql += ' AND r.annee_academique_id = ?'; params.push(annee_id); }
    if (parcours_id) { sql += ' AND r.parcours_id = ?'; params.push(parcours_id); }
    sql += ' ORDER BY r.created_at DESC';

    try {
        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// GET /api/resultats/search?q=
router.get('/search', async (req, res) => {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json([]);
    try {
        const [rows] = await db.query(`
            SELECT
                r.id,
                r.etudiants_id,            -- ✅ idem
                r.annee_academique_id,
                r.parcours_id,
                r.decisions_id,
                CONCAT(e.nom, ' ', e.prenoms) AS etudiant,
                a.libelle                      AS annee_academique,
                p.libelle                      AS parcours,
                d.libelle                      AS decision,
                r.observation
            FROM resultats r
            JOIN etudiants        e ON e.id = r.etudiants_id
            JOIN anneeacademiques a ON a.id = r.annee_academique_id
            JOIN parcours         p ON p.id = r.parcours_id
            JOIN decisions        d ON d.id = r.decisions_id
            WHERE e.nom LIKE ? OR e.prenoms LIKE ?
            ORDER BY r.created_at DESC
        `, [`%${q}%`, `%${q}%`]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// ✅ GET /api/resultats/non-inscrits — étudiants sans résultat sur l'année active
// ⚠️ Doit être déclaré AVANT tout router.get('/:id')
router.get('/non-inscrits', async (req, res) => {
    const sql = `
        SELECT e.id, e.nom, e.prenoms
        FROM etudiants e
        WHERE e.id NOT IN (
            SELECT etudiants_id FROM resultats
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

// POST /api/resultats
router.post('/', async (req, res) => {
    const { etudiants_id, annee_academique_id, parcours_id, decisions_id, observation } = req.body;
    if (!etudiants_id || !annee_academique_id || !parcours_id || !decisions_id) {
        return res.status(400).json({ message: 'Tous les champs sont requis.' });
    }
    try {
        const [result] = await db.query(
            `INSERT INTO resultats (etudiants_id, annee_academique_id, parcours_id, decisions_id, observation)
       VALUES (?, ?, ?, ?, ?)`,
            [etudiants_id, annee_academique_id, parcours_id, decisions_id, observation || '']
        );
        res.status(201).json({ id: result.insertId, message: 'Résultat ajouté.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/resultats/:id
router.put('/:id', async (req, res) => {
    const { decisions_id, observation } = req.body;
    try {
        await db.query(
            'UPDATE resultats SET decisions_id = ?, observation = ? WHERE id = ?',
            [decisions_id, observation, req.params.id]
        );
        res.json({ message: 'Résultat mis à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// PUT /api/resultats/:id
router.put('/:id', async (req, res) => {
    const { decisions_id, observation } = req.body;
    try {
        await db.query(
            'UPDATE resultats SET decisions_id = ?, observation = ? WHERE id = ?',
            [decisions_id, observation, req.params.id]
        );
        res.json({ message: 'Résultat mis à jour.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// DELETE /api/resultats/:id
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM resultats WHERE id = ?', [req.params.id]);
        res.json({ message: 'Résultat supprimé.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
const express = require('express');
const router = express.Router(); // ← corrigé
const db = require('../db');

// GET /api/certificats/search?q=...
router.get('/search', async (req, res) => {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json([]);
    try {
        const [rows] = await db.query(`
      SELECT DISTINCT
        e.id, e.nom, e.prenoms,
        c.libelle AS civilite
      FROM etudiants e
      JOIN civilites c ON c.id = e.civilites_id
      JOIN inscriptions i ON i.etudiants_id = e.id
      WHERE e.nom LIKE ? OR e.prenoms LIKE ?
      LIMIT 10
    `, [`%${q}%`, `%${q}%`]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

// GET /api/certificats/:etudiant_id
router.get('/:etudiant_id', async (req, res) => {
    try {
        const [rows] = await db.query(`
      SELECT
        e.nom, e.prenoms, e.dateNaissance,
        c.libelle  AS civilite,
        py.libelle AS pays,
        p.libelle  AS parcours,
        f.libelle  AS filiere,
        cy.libelle AS cycle,
        a.libelle  AS annee_academique
      FROM inscriptions i
      JOIN etudiants        e  ON e.id  = i.etudiants_id
      JOIN civilites        c  ON c.id  = e.civilites_id
      JOIN pays             py ON py.id = e.pays_id
      JOIN parcours         p  ON p.id  = i.parcours_id
      JOIN specialites      s  ON s.id  = p.specialites_id
      JOIN filieres         f  ON f.id  = s.filieres_id
      JOIN cycles           cy ON cy.id = p.cycles_id
      JOIN anneeacademiques a  ON a.id  = i.annee_academique_id
      WHERE i.etudiants_id = ?
      ORDER BY a.date_debut DESC
      LIMIT 1
    `, [req.params.etudiant_id]);

        if (!rows[0]) return res.status(404).json({ message: 'Aucune inscription trouvée.' });
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
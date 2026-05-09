const express = require('express');
const router = express.Router();
const db = require('../db');

// Pas de vérification de token — route publique interne
router.get('/', async (req, res) => {
    try {
        const [[{ total_etudiants }]] = await db.query('SELECT COUNT(*) AS total_etudiants FROM etudiants');
        const [[{ total_inscriptions }]] = await db.query('SELECT COUNT(*) AS total_inscriptions FROM inscriptions');
        const [[{ total_parcours }]] = await db.query('SELECT COUNT(*) AS total_parcours FROM parcours');
        const [[annee_active]] = await db.query('SELECT libelle FROM anneeacademiques WHERE est_active = 1 LIMIT 1');

        const [decisions] = await db.query(`
      SELECT d.libelle, COUNT(*) AS total
      FROM resultats r
      JOIN decisions d ON d.id = r.decisions_id
      GROUP BY d.libelle
    `);

        const [par_annee] = await db.query(`
      SELECT a.libelle, COUNT(*) AS total
      FROM inscriptions i
      JOIN anneeacademiques a ON a.id = i.annee_academique_id
      GROUP BY a.libelle
      ORDER BY a.date_debut ASC
    `);

        const [par_filiere] = await db.query(`
      SELECT f.libelle, COUNT(DISTINCT i.etudiants_id) AS total
      FROM inscriptions i
      JOIN parcours p ON p.id = i.parcours_id
      JOIN specialites s ON s.id = p.specialites_id
      JOIN filieres f ON f.id = s.filieres_id
      GROUP BY f.libelle
      ORDER BY total DESC
    `);

        res.json({
            total_etudiants,
            total_inscriptions,
            total_parcours,
            annee_active: annee_active?.libelle || '—',
            decisions,
            par_annee,
            par_filiere,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM pays ORDER BY id ASC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});



router.post('/', async (req, res) => {
    const { libelle, code, nationalite } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO pays (libelle,code, nationalite) VALUES (?, ?, ?)',
            [libelle, code, nationalite]
        );
        res.status(201).json({ id: result.insertId, libelle, code, nationalite });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});


router.put('/:id', (req, res) => {
    const { id } = req.params;
    const data = req.body;

    const champs = Object.keys(data);
    if (champs.length === 0) return res.status(400).json({ message: 'Aucune donnée.' });

    const setClause = champs.map(k => `${k} = ?`).join(', ');
    const valeurs = [...Object.values(data), id];

    db.query(`UPDATE pays SET ${setClause} WHERE id = ?`, valeurs, (err, result) => {
        if (err) return res.status(500).json({ message: err.sqlMessage });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Non trouvé.' });
        res.json({ id, ...data });
    });
});


router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM pays WHERE id = ?', [req.params.id]);
        res.json({ message: 'pays supprimée.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Erreur serveur.' });
    }
});

module.exports = router;
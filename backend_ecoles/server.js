require('dotenv').config();
const express = require("express");
const cors = require("cors");
const app = express();

// ── Middlewares ───────────────────────────────────────────────────────────────
// app.use(cors());            // autorise les requêtes depuis React (localhost:5173)
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());    // parse le corps des requêtes en JSON

// ── Routes ────────────────────────────────────────────────────────────────────
const authRouter = require("./routes/auth");
const ecolesRouter = require("./routes/ecoles");
const filieresRouter = require("./routes/filieres");
const cyclesRouter = require("./routes/cycles");
const specialitesRouter = require("./routes/specialites");
const civilitesRouter = require("./routes/civilites");
const etudiantsRouter = require("./routes/etudiants");
const paysRouter = require("./routes/pays");
const decisionsRouter = require("./routes/decisions");


app.use("/api/auth", authRouter);
app.use("/api/ecoles", ecolesRouter);
app.use("/api/filieres", filieresRouter);
app.use("/api/cycles", cyclesRouter);
app.use("/api/etudiants", etudiantsRouter);
app.use("/api/specialites", specialitesRouter);
app.use("/api/civilites", civilitesRouter);
app.use("/api/pays", paysRouter);
app.use("/api/decisions", decisionsRouter);

app.use('/api/inscriptions', require('./routes/inscriptions'));
app.use('/api/parcours', require('./routes/parcours'));
app.use('/api/anneeacademiques', require('./routes/anneeacademiques'));
app.use('/api/niveaux', require('./routes/niveaux'));
app.use('/api/certificats', require('./routes/certificats'));
app.use('/api/resultats', require('./routes/resultats'));
app.use('/api/dashboard', require('./routes/dashboard'));


// ── Démarrage du serveur ──────────────────────────────────────────────────────
const PORT = 8000;
app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
});


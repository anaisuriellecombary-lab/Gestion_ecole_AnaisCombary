// db.js — version corrigée
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "gestion_ecoles",
}).promise(); // ← .promise() gère la connexion tout seul

// Supprimer le db.connect() — il n'existe pas sur l'objet promise
console.log("✅ Instance MySQL créée");

module.exports = db;
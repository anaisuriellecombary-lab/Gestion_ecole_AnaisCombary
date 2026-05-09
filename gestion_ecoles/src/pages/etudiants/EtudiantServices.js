import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/etudiants";

// Récupérer tous les étudiants
export const getEtudiants = () => {
    return axios.get(API_URL);
};

// Ajouter un étudiant
export const createEtudiant = (etudiant) => {
    return axios.post(API_URL, etudiant);
};

// Modifier un étudiant
export const updateEtudiant = (id, etudiant) => {
    return axios.put(`${API_URL}/${id}`, etudiant);
};

// Supprimer un étudiant
export const deleteEtudiant = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
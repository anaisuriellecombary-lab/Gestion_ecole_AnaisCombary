import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/ecoles";

// Récupérer tous les étudiants
export const getEcoles = () => {
    return axios.get(API_URL);
};

// Ajouter un étudiant
export const createEcole = (ecoles) => {
    return axios.post(API_URL, ecoles);
};

// Modifier un étudiant
export const updateEcole = (id, ecoles) => {
    return axios.put(`${API_URL}/${id}`, ecoles);
};

// Supprimer un étudiant
export const deleteEcole = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
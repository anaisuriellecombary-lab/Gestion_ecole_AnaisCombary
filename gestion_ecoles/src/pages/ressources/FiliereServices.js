import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/filieres";

// Récupérer tous les filières
export const getFilieres = () => {
    return axios.get(API_URL);
};

// Ajouter un filière
export const createFiliere = (filieres) => {
    return axios.post(API_URL, filieres);
};

// Modifier un filière
export const updateFiliere = (id, filieres) => {
    return axios.put(`${API_URL}/${id}`, filieres);
};

// Supprimer un filière
export const deleteFiliere = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
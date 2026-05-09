import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/pays";

// Récupérer tous les pays
export const getPays = () => {
    return axios.get(API_URL);
};

// Ajouter un pays
export const createPays = (pays) => {
    return axios.post(API_URL, pays);
};

// Modifier un pays
export const updatePays = (id, pays) => {
    return axios.put(`${API_URL}/${id}`, pays);
};

// Supprimer un pays
export const deletePays = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
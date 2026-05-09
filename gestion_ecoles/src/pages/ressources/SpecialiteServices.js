import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/specialites";

// Récupérer tous les spécialités
export const getSpecialites = () => {
    return axios.get(API_URL);
};

// Ajouter un spécialité
export const createSpecialite = (specialites) => {
    return axios.post(API_URL, specialites);
};

// Modifier un spécialité
export const updateSpecialite = (id, specialites) => {
    return axios.put(`${API_URL}/${id}`, specialites);
};

// Supprimer un spécialité
export const deleteSpecialite = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
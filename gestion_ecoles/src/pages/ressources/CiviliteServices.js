import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/civilites";

// Récupérer tous les Civilités
export const getCivilites = () => {
    return axios.get(API_URL);
};

// Ajouter un Civilité
export const createCivilite = (civilites) => {
    return axios.post(API_URL, civilites);
};

// Modifier un Civilité
export const updateCivilite = (id, civilites) => {
    return axios.put(`${API_URL}/${id}`, civilites);
};

// Supprimer un Civilité
export const deleteCivilite = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
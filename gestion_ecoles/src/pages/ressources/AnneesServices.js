import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/anneeacademiques";


export const getAnneeacademique = () => {
    return axios.get(API_URL);
};


export const createAnneeacademique = (Anneeacademiques) => {
    return axios.post(API_URL, Anneeacademiques);
};


export const updateAnneeacademique = (id, Anneeacademiques) => {
    return axios.put(`${API_URL}/${id}`, Anneeacademiques);
};


export const deleteAnneeacademique = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
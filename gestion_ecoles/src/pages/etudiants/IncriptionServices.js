import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/inscriptions";


export const getInscription = () => {
    return axios.get(API_URL);
};


export const createInscription = (inscriptions) => {
    return axios.post(API_URL, inscriptions);
};


export const updateInscription = (id, inscriptions) => {
    return axios.put(`${API_URL}/${id}`, inscriptions);
};


export const deleteInscription = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
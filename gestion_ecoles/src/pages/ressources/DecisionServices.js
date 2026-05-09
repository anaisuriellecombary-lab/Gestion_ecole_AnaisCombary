import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/decisions";


export const getDecisions = () => {
    return axios.get(API_URL);
};


export const createDecision = (decisions) => {
    return axios.post(API_URL, decisions);
};


export const updateDecision = (id, decisions) => {
    return axios.put(`${API_URL}/${id}`, decisions);
};


export const deleteDecision = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
import axios from "axios";

// URL de base de ton backend
const API_URL = "/api/cycles";


export const getCycles = () => {
    return axios.get(API_URL);
};


export const createCycle = (ecoles) => {
    return axios.post(API_URL, ecoles);
};


export const updateCycle = (id, ecoles) => {
    return axios.put(`${API_URL}/${id}`, ecoles);
};


export const deleteCycle = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
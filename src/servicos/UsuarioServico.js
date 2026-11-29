import { getToken } from '../seguranca/Autenticacao';

const API_URL = 'https://anime-api-3zhn.onrender.com';

export const loginAPI = async (email, senha) => {
    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha })
    });
    return await response.json();
};

export const cadastraUsuarioAPI = async (usuario) => {
    const response = await fetch(`${API_URL}/usuario`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(usuario)
    });
    return await response.json();
};

export const getProprioUsuarioAPI = async () => {
    const response = await fetch(`${API_URL}/usuario/me`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "authorization": getToken()
        }
    });
    if (!response.ok) {
        throw new Error("Sessão expirada ou inválida");
    }
    return await response.json();
};

export const atualizaProprioUsuarioAPI = async (dados) => {
    const response = await fetch(`${API_URL}/usuario/me`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "authorization": getToken()
        },
        body: JSON.stringify(dados)
    });
    return await response.json();
};
import { jwtDecode } from "jwt-decode";

const NOMEAPP = 'animeapp';

export const getToken = () => {
    const localStorageAutenticacao = localStorage.getItem(NOMEAPP + '/autenticacao');
    const autenticacao = localStorageAutenticacao ?
        JSON.parse(localStorageAutenticacao) : null;

    if (autenticacao === null) {
        return null;
    }

    if (autenticacao.auth === false || !autenticacao.token) {
        return null;
    } else {
        const decoded = jwtDecode(autenticacao.token);
        if (decoded.exp <= Math.floor(new Date() / 1000)) {
            console.log('Token expirado');
            logout();
            throw new Error("Token expirado");
        } else {
            return autenticacao.token;
        }
    }
};

export const getUsuario = () => {
    const localStorageAutenticacao = localStorage.getItem(NOMEAPP + '/autenticacao');
    const autenticacao = localStorageAutenticacao ?
        JSON.parse(localStorageAutenticacao) : null;

    if (autenticacao === null) {
        return null;
    }

    if (autenticacao.auth === false || !autenticacao.token) {
        return null;
    } else {
        const decoded = jwtDecode(autenticacao.token);
        if (decoded.exp <= Math.floor(new Date() / 1000)) {
            console.log('Token expirado');
            logout();
            throw new Error("Token expirado");
        } else {
            return decoded.usuario;
        }
    }
};

export const isAdmin = () => {
    try {
        const usuario = getUsuario();
        return usuario ? usuario.tipo === 'A' : false;
    } catch (err) {
        return false;
    }
};

export const gravaAutenticacao = (json) => {
    localStorage.setItem(NOMEAPP + '/autenticacao', JSON.stringify(json));
};

export const logout = () => {
    localStorage.setItem(NOMEAPP + '/autenticacao', JSON.stringify({
        "auth": false,
        "token": ""
    }));
};
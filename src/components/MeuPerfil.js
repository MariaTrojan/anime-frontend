import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProprioUsuarioAPI, atualizaProprioUsuarioAPI } from '../servicos/UsuarioServico';
import WithAuth from '../seguranca/WithAuth';

function MeuPerfil() {
    const navigate = useNavigate();
    const [usuario, setUsuario] = useState({ email: "", nome: "", telefone: "", tipo: "", senha: "" });
    const [mensagem, setMensagem] = useState({ tipo: "", texto: "" });
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        getProprioUsuarioAPI()
            .then((dados) => {
                setUsuario({ ...dados, senha: "" });
                setCarregando(false);
            })
            .catch(() => {
                navigate("/login", { replace: true });
            });
    }, [navigate]);

    const handleSalvar = async (e) => {
        e.preventDefault();
        setMensagem({ tipo: "", texto: "" });
        try {
            const res = await atualizaProprioUsuarioAPI({
                nome: usuario.nome,
                senha: usuario.senha
            });
            if (res.status === "success") {
                setMensagem({ tipo: "success", texto: res.message });
                setUsuario({ ...usuario, senha: "" });
            } else {
                setMensagem({ tipo: "danger", texto: res.message || "Erro ao atualizar." });
            }
        } catch (err) {
            navigate("/login", { replace: true });
        }
    };

    if (carregando) {
        return <div className="p-4">Carregando dados do perfil...</div>;
    }

    return (
        <div className="card shadow-sm p-4">
            <h4 className="mb-3 fw-bold">Meus Dados de Login</h4>

            {mensagem.texto && (
                <div className={`alert alert-${mensagem.tipo}`}>{mensagem.texto}</div>
            )}

            <form onSubmit={handleSalvar}>
                <div className="mb-3">
                    <label className="form-label fw-bold">Email (Login)</label>
                    <input type="email" className="form-control" value={usuario.email} disabled />
                </div>

                <div className="mb-3">
                    <label className="form-label fw-bold">Tipo de Usuário</label>
                    <input
                        type="text"
                        className="form-control"
                        value={usuario.tipo === 'A' ? 'Administrador' : 'Usuário Comum'}
                        disabled
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label fw-bold">Nome</label>
                    <input
                        type="text"
                        className="form-control"
                        value={usuario.nome}
                        onChange={(e) => setUsuario({ ...usuario, nome: e.target.value })}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label fw-bold">Nova Senha (deixe em branco para manter a atual)</label>
                    <input
                        type="password"
                        className="form-control"
                        value={usuario.senha}
                        onChange={(e) => setUsuario({ ...usuario, senha: e.target.value })}
                    />
                </div>

                <button type="submit" className="btn btn-primary">Salvar Alterações</button>
            </form>
        </div>
    );
}

export default WithAuth(MeuPerfil);
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { gravaAutenticacao, getToken } from '../seguranca/Autenticacao';
import { loginAPI, cadastraUsuarioAPI } from '../servicos/UsuarioServico';

function Login() {
    const [modoCadastro, setModoCadastro] = useState(false);
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [nome, setNome] = useState("");
    const [mensagem, setMensagem] = useState({ tipo: "", texto: "" });
    const [autenticado, setAutenticado] = useState(false);
    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
        try {
            if (getToken()) {
                setAutenticado(true);
            }
        } catch (err) {
            setMensagem({ tipo: "danger", texto: "Sessão expirada. Faça login novamente." });
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setCarregando(true);
        setMensagem({ tipo: "", texto: "" });

        try {
            if (modoCadastro) {
                const res = await cadastraUsuarioAPI({ email, senha, nome});
                if (res.status === "success") {
                    setMensagem({ tipo: "success", texto: "Conta criada! Agora faça seu login." });
                    setModoCadastro(false);
                    setSenha("");
                } else {
                    setMensagem({ tipo: "danger", texto: res.message || "Erro ao cadastrar." });
                }
            } else {
                const json = await loginAPI(email, senha);
                if (json.auth === true) {
                    gravaAutenticacao(json);
                    setAutenticado(true);
                } else {
                    setMensagem({ tipo: "danger", texto: json.message || "Email ou senha inválidos." });
                }
            }
        } catch (err) {
            setMensagem({ tipo: "danger", texto: err.message });
        } finally {
            setCarregando(false);
        }
    };

    if (autenticado) {
        return <Navigate to="/privado" replace />;
    }

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-12 col-md-5">
                    <div className="card shadow-sm p-4">
                        <div className="text-center mb-4">
                            <div
                                className="d-inline-flex mx-auto mb-2 shadow-sm"
                                style={{
                                    borderRadius: '10px',
                                    overflow: 'hidden',
                                    border: '1px solid #dee2e6',
                                    lineHeight: 0
                                }}
                            >
                                <img
                                    src="/sasuke.jpeg"
                                    alt="Sasuke"
                                    style={{ width: '52px', height: '52px', objectFit: 'cover' }}
                                />
                                <img
                                    src="/naruto.jpeg"
                                    alt="Naruto"
                                    style={{ width: '52px', height: '52px', objectFit: 'cover' }}
                                />
                            </div>
                            <h3 className="mb-0 fw-bold">Gestor de Animes</h3>
                            <small className="text-muted d-block mt-1">
                                {modoCadastro ? "Criar Nova Conta" : "Acesso ao Sistema"}
                            </small>
                        </div>

                            {mensagem.texto && (
                                <div className={`alert alert-${mensagem.tipo}`}>{mensagem.texto}</div>
                            )}

                        <form onSubmit={handleSubmit}>
                            {modoCadastro && (
                                <>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold">Nome</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={nome}
                                            onChange={(e) => setNome(e.target.value)}
                                            maxLength={50}
                                            required
                                        />
                                    </div>
                                </>
                            )}

                            <div className="mb-3">
                                <label className="form-label fw-bold">Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    maxLength={50}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-bold">Senha</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    maxLength={20}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100 mb-2"
                                disabled={carregando}
                            >
                                {carregando ? "Aguarde..." : modoCadastro ? "Cadastrar" : "Entrar"}
                            </button>
                        </form>

                        <button
                            type="button"
                            className="btn btn-link w-100 text-decoration-none"
                            onClick={() => {
                                setModoCadastro(!modoCadastro);
                                setMensagem({ tipo: "", texto: "" });
                            }}
                        >
                            {modoCadastro ? "Já tem conta? Fazer login" : "Não tem conta? Criar login"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
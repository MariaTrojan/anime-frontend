import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getToken, getUsuario, logout } from './seguranca/Autenticacao';
import WithAuth from './seguranca/WithAuth';
import Login from './components/Login';
import MeuPerfil from './components/MeuPerfil';
import TabelaAcompanhamento from './components/TabelaAcompanhamento';
import GerenciadorAnimes from './components/GerenciadorAnimes';
import GerenciadorEstudios from './components/GerenciadorEstudios';

const API_URL = 'https://anime-api-3zhn.onrender.com';

function PainelPrivado() {
  const usuario = getUsuario();
  const [abaAtiva, setAbaAtiva] = useState('acompanhamentos');
  const [acompanhamentos, setAcompanhamentos] = useState([]);
  const [animes, setAnimes] = useState([]);
  const [estudios, setEstudios] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    let token;
    try {
      token = getToken();
    } catch (err) {
      setCarregando(false);
      window.location.href = '/login';
      return;
    }

    const headersAuth = {
      'Content-Type': 'application/json',
      'authorization': token
    };

    try {
      const resAcomp = await fetch(`${API_URL}/acompanhamento`, { headers: headersAuth });
      if (resAcomp.status === 401) {
        window.location.href = '/login';
        return;
      }
      if (resAcomp.ok) {
        const dadosAcomp = await resAcomp.json();
        setAcompanhamentos(Array.isArray(dadosAcomp) ? dadosAcomp : []);
      }
    } catch (err) {
      console.error('Erro ao buscar acompanhamentos:', err);
    }

    try {
      const resAnimes = await fetch(`${API_URL}/anime`, { headers: headersAuth });
      if (resAnimes.status === 401) {
        window.location.href = '/login';
        return;
      }
      if (resAnimes.ok) {
        const dadosAnimes = await resAnimes.json();
        setAnimes(Array.isArray(dadosAnimes) ? dadosAnimes : []);
      }
    } catch (err) {
      console.error('Erro ao buscar animes:', err);
    }

    try {
      const resEstudios = await fetch(`${API_URL}/estudio`, { headers: headersAuth });
      if (resEstudios.status === 401) {
        window.location.href = '/login';
        return;
      }
      if (resEstudios.ok) {
        const dadosEstudios = await resEstudios.json();
        setEstudios(Array.isArray(dadosEstudios) ? dadosEstudios : []);
      }
    } catch (err) {
      console.error('Erro ao buscar estúdios:', err);
    }

    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const handleExcluir = async (id, titulo) => {
    if (window.confirm(`Deseja remover "${titulo}" da sua lista?`)) {
      try {
        const token = getToken();
        const res = await fetch(`${API_URL}/acompanhamento/${id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'authorization': token
          }
        });

        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }

        if (!res.ok) {
          const dataErr = await res.json().catch(() => ({}));
          throw new Error(dataErr.message || 'Erro ao remover acompanhamento');
        }
        carregarDados();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className="container py-4">
      <header className="pb-3 mb-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-inline-flex"
            style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid #dee2e6' }}
          >
            <img src="/sasuke.jpeg" alt="Sasuke" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
            <img src="/naruto.jpeg" alt="Naruto" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
          </div>
          <div>
            <h1 className="h3 mb-0 fw-bold">Gestor de Animes</h1>
            <small className="text-muted">Painel de Controle e Histórico</small>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className="text-muted small">
            Olá, <strong>{usuario?.nome || 'Usuário'}</strong> ({usuario?.tipo === 'A' ? 'Admin' : 'Usuário'})
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={handleLogout}
          >
            Sair
          </button>
        </div>
      </header>

      {erro && <div className="alert alert-danger">{erro}</div>}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${abaAtiva === 'acompanhamentos' ? 'active fw-bold' : ''}`}
            onClick={() => setAbaAtiva('acompanhamentos')}
          >
            Meu Acompanhamento
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${abaAtiva === 'animes' ? 'active fw-bold' : ''}`}
            onClick={() => setAbaAtiva('animes')}
          >
            Catálogo de Animes
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${abaAtiva === 'estudios' ? 'active fw-bold' : ''}`}
            onClick={() => setAbaAtiva('estudios')}
          >
            Estúdios
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${abaAtiva === 'perfil' ? 'active fw-bold' : ''}`}
            onClick={() => setAbaAtiva('perfil')}
          >
            Meu Perfil
          </button>
        </li>
      </ul>

      {abaAtiva === 'acompanhamentos' && (
        <TabelaAcompanhamento
          acompanhamentos={acompanhamentos}
          animes={animes}
          carregando={carregando}
          carregarDados={carregarDados}
          apiUrl={API_URL}
          onExcluir={handleExcluir}
        />
      )}

      {abaAtiva === 'animes' && (
        <GerenciadorAnimes
          animes={animes}
          estudios={estudios}
          carregarDados={carregarDados}
          apiUrl={API_URL}
        />
      )}

      {abaAtiva === 'estudios' && (
        <GerenciadorEstudios
          estudios={estudios}
          carregarDados={carregarDados}
          apiUrl={API_URL}
        />
      )}

      {abaAtiva === 'perfil' && <MeuPerfil />}
    </div>
  );
}

const PainelPrivadoProtegido = WithAuth(PainelPrivado);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/privado" element={<PainelPrivadoProtegido />} />
        <Route path="*" element={<Navigate to="/privado" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
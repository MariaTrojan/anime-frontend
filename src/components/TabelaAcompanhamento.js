import React, { useState } from 'react';
import { getToken} from '../seguranca/Autenticacao';

export default function TabelaAcompanhamento({
  acompanhamentos,
  animes = [],
  carregando,
  carregarDados,
  apiUrl,
  onExcluir
}) {
  const estadoInicial = {
    id: null,
    anime_id: '',
    status: 'Assistindo',
    episodios_assistidos: 0,
    nota: ''
  };

  const [formAcomp, setFormAcomp] = useState(estadoInicial);
  const [editando, setEditando] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  const mostrarMensagem = (tipo, texto) => {
    setMensagem({ tipo, texto });
    setTimeout(() => setMensagem(null), 4000);
  };

  const handleEditar = (item) => {
    setFormAcomp({
      id: item.id,
      anime_id: item.anime_id,
      status: item.status,
      episodios_assistidos: item.episodios_assistidos,
      nota: item.nota !== null && item.nota !== undefined ? item.nota : ''
    });
    setEditando(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelar = () => {
    setFormAcomp(estadoInicial);
    setEditando(false);
  };

  // Pro navegador n ficar recarregando
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editando) {
      const jaExiste = acompanhamentos.some(
        (item) => Number(item.anime_id) === Number(formAcomp.anime_id)
      );
      if (jaExiste) {
        mostrarMensagem('danger', 'Este anime já está na sua lista! Use o botão Editar para atualizar.');
        return;
      }
    }

    const eps = parseInt(formAcomp.episodios_assistidos) || 0;

    if (eps < 0) {
      mostrarMensagem('danger', 'A quantidade de episódios vistos não pode ser negativa.');
      return;
    }

    const animeSelecionado = animes.find(a => Number(a.id) === Number(formAcomp.anime_id));
    if (animeSelecionado && animeSelecionado.total_episodios && eps > animeSelecionado.total_episodios) {
      mostrarMensagem(
        'danger',
        `Você não pode assistir ${eps} episódios, pois o anime só tem ${animeSelecionado.total_episodios} episódios.`
      );
      return;
    }

    // editando usa o PUT, senão POST
    const metodo = editando ? 'PUT' : 'POST';
    const payload = {
      ...(editando ? { id: formAcomp.id } : {}),
      anime_id: parseInt(formAcomp.anime_id),
      status: formAcomp.status,
      episodios_assistidos: eps,
      nota: formAcomp.nota !== '' ? parseFloat(formAcomp.nota) : null
    };

    //Manda os dados pra API
    try {
      const res = await fetch(`${apiUrl}/acompanhamento`, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json',
          'authorization': getToken()
        },
        body: JSON.stringify(payload)
      });

      if (res.status === 401) {
        window.location.href = '/login';
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Falha ao salvar acompanhamento');
      }

      mostrarMensagem(
        'success',
        editando ? 'Acompanhamento atualizado com sucesso!' : 'Anime adicionado à sua lista!'
      );

      handleCancelar();
      if (carregarDados) carregarDados();
    } catch (err) {
      mostrarMensagem('danger', 'Erro: ' + err.message);
    }
  };

  const animeAtual = animes.find(a => Number(a.id) === Number(formAcomp.anime_id));

  return (
    <div>
      {mensagem && (
        <div className={`alert alert-${mensagem.tipo} alert-dismissible fade show`} role="alert">
          {mensagem.texto}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMensagem(null)}
          ></button>
        </div>
      )}

      <div className="card shadow-sm p-3 mb-4">
        <h5 className="mb-3">
          {editando ? '✏️ Editar Acompanhamento' : ' Adicionar Anime ao Meu Acompanhamento'}
        </h5>
        <form onSubmit={handleSubmit} className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small fw-bold">Anime *</label>
            <select
              className="form-select form-select-sm"
              required
              disabled={editando} 
              value={formAcomp.anime_id}
              onChange={(e) => setFormAcomp({ ...formAcomp, anime_id: e.target.value })}
            >
              <option value="">Selecione um anime...</option>
              {animes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.titulo} {a.total_episodios ? `(${a.total_episodios} eps)` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-bold">Status *</label>
            <select
              className="form-select form-select-sm"
              value={formAcomp.status}
              onChange={(e) => setFormAcomp({ ...formAcomp, status: e.target.value })}
            >
              <option value="Assistindo">Assistindo</option>
              <option value="Completo">Completo</option>
              <option value="Planejo Assistir">Planejo Assistir</option>
              <option value="Dropado">Dropado</option>
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-bold">Eps Vistos</label>
            <input
              type="number"
              min="0"
              max={animeAtual?.total_episodios || undefined}
              className="form-control form-select-sm"
              value={formAcomp.episodios_assistidos}
              onChange={(e) => setFormAcomp({ ...formAcomp, episodios_assistidos: e.target.value })}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-bold">Nota (0 a 10)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              className="form-control form-select-sm"
              value={formAcomp.nota}
              onChange={(e) => setFormAcomp({ ...formAcomp, nota: e.target.value })}
            />
          </div>

          <div className="col-md-1 d-flex gap-1">
            <button type="submit" className={`btn btn-sm ${editando ? 'btn-success' : 'btn-primary'} w-100`}>
              {editando ? 'Salvar' : 'Adicionar'}
            </button>
            {editando && (
              <button type="button" className="btn btn-sm btn-secondary" onClick={handleCancelar}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Anime</th>
                  <th>Status</th>
                  <th>Episódios Vistos</th>
                  <th>Nota</th>
                  <th className="text-end">Ações</th>
                </tr>
              </thead>
              <tbody>
                {carregando ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">Carregando lista...</td>
                  </tr>
                ) : acompanhamentos.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      Nenhum anime na sua lista ainda.
                    </td>
                  </tr>
                ) : (
                  acompanhamentos.map((item) => { // transformar listas de dados em elementos visuais
                    const anime = animes.find((a) => Number(a.id) === Number(item.anime_id));
                    const titulo = item.anime_titulo || anime?.titulo || `Anime #${item.anime_id}`;

                    return (
                      <tr key={item.id}>
                        <td className="fw-semibold text-dark">{titulo}</td>
                        <td>
                          <span
                            className={`badge ${
                              item.status === 'Completo'
                                ? 'bg-success'
                                : item.status === 'Assistindo'
                                ? 'bg-primary'
                                : item.status === 'Dropado'
                                ? 'bg-danger'
                                : 'bg-secondary'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td>
                          {item.episodios_assistidos}
                          {anime?.total_episodios ? ` / ${anime.total_episodios}` : ''} eps
                        </td>
                        <td>
                          {item.nota !== null && item.nota !== undefined ? (
                            <span className="text-warning fw-bold">★ {item.nota}/10</span>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => handleEditar(item)}
                          >
                            Editar
                          </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => onExcluir(item.id, titulo)}
                            >
                              Excluir
                            </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
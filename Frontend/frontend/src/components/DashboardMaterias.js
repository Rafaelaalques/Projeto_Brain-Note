import { useState, useEffect } from "react";
import "./DashboardMaterias.css"; // CSS separado para o dashboard

function DashboardMaterias({ usuario }) {
  const [materias, setMaterias] = useState([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [editando, setEditando] = useState(null);
  const [editNome, setEditNome] = useState("");
  const [editDescricao, setEditDescricao] = useState("");

  // Buscar matérias do usuário
  useEffect(() => {
    const fetchMaterias = async () => {
      try {
        const resposta = await fetch(`http://localhost:3000/materias/${usuario.id_usuarios}`);
        const dados = await resposta.json();
        // Garantir que dados seja array
        setMaterias(Array.isArray(dados) ? dados : []);
      } catch (err) {
        console.error("Erro ao buscar matérias:", err);
        setMaterias([]); // fallback
      }
    };
    fetchMaterias();
  }, [usuario]);

  // Cadastrar nova matéria
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resposta = await fetch("http://localhost:3000/materias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_usuarios: usuario.id_usuarios, nome, descricao }),
      });
      const dados = await resposta.json();
      setMaterias(prev => [dados, ...prev]);
      setNome("");
      setDescricao("");
    } catch (err) {
      console.error(err);
      alert("Erro ao cadastrar matéria");
    }
  };

  // Excluir matéria
  const excluirMateria = async (id_materias) => {
    try {
      await fetch(`http://localhost:3000/materias/${id_materias}`, { method: "DELETE" });
      setMaterias(prev => prev.filter(m => m.id_materias !== id_materias));
    } catch (err) {
      console.error(err);
    }
  };

  // Salvar edição
  const salvarEdicao = async (id_materias) => {
    try {
      const resposta = await fetch(`http://localhost:3000/materias/${id_materias}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: editNome, descricao: editDescricao }),
      });
      const atualizado = await resposta.json();
      setMaterias(prev => prev.map(m => m.id_materias === atualizado.id_materias ? atualizado : m));
      setEditando(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-container">
      <h2>Minhas Matérias</h2>
      <p>Bem-vindo(a) {usuario.nome}! Aqui você pode organizar suas matérias 📚</p>

      {/* Formulário de cadastro */}
      <form onSubmit={handleSubmit} className="form-materia">
        <input 
          type="text" 
          placeholder="Nome da Matéria" 
          value={nome} 
          onChange={e => setNome(e.target.value)} 
          required 
        />
        <input 
          type="text" 
          placeholder="Descrição" 
          value={descricao} 
          onChange={e => setDescricao(e.target.value)} 
        />
        <button type="submit">Cadastrar Matéria</button>
      </form>

      {/* Lista de matérias em estilo dashboard */}
      <div className="materias-grid">
        {materias.length === 0 ? (
          <p>Nenhuma matéria cadastrada.</p>
        ) : (
          materias.map(m => (
            <div key={m.id_materias} className="materia-card">
              {editando === m.id_materias ? (
                <>
                  <input value={editNome} onChange={e => setEditNome(e.target.value)} />
                  <input value={editDescricao} onChange={e => setEditDescricao(e.target.value)} />
                  <button onClick={() => salvarEdicao(m.id_materias)}>Salvar</button>
                  <button onClick={() => setEditando(null)}>Cancelar</button>
                </>
              ) : (
                <>
                  <h3>{m.nome}</h3>
                  <p>{m.descricao}</p>
                  <div className="card-buttons">
                    <button onClick={() => { setEditando(m.id_materias); setEditNome(m.nome); setEditDescricao(m.descricao || ""); }}>Editar</button>
                    <button onClick={() => excluirMateria(m.id_materias)}>Excluir</button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default DashboardMaterias;

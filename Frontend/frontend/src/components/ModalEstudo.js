import { useState, useEffect } from "react";
import './ModalEstudo.css'; // importa o CSS acima

function ModalEstudo({ usuario, onClose }) {
  const [materias, setMaterias] = useState([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [editando, setEditando] = useState(null);
  const [editNome, setEditNome] = useState("");
  const [editDescricao, setEditDescricao] = useState("");

  useEffect(() => {
    const fetchMaterias = async () => {
      try {
        const resposta = await fetch(`http://localhost:3000/materias/${usuario.id_usuarios}`);
        const dados = await resposta.json();
        setMaterias(dados);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMaterias();
  }, [usuario]);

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
      setNome(""); setDescricao("");
    } catch (err) { console.error(err); }
  };

  const excluirMateria = async (id) => {
    await fetch(`http://localhost:3000/materias/${id}`, { method: "DELETE" });
    setMaterias(prev => prev.filter(m => m.id_materias !== id));
  };

  const salvarEdicao = async (id) => {
    const resposta = await fetch(`http://localhost:3000/materias/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: editNome, descricao: editDescricao }),
    });
    const atualizado = await resposta.json();
    setMaterias(prev => prev.map(m => m.id_materias === id ? atualizado : m));
    setEditando(null);
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Minhas Matérias</h2>
        <form onSubmit={handleSubmit}>
          <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Nome da Matéria" required />
          <input value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Descrição" />
          <button type="submit">Cadastrar</button>
        </form>

        {materias.map(m => (
          <div key={m.id_materias} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "10px", borderRadius: "5px" }}>
            {editando === m.id_materias ? (
              <>
                <input value={editNome} onChange={e => setEditNome(e.target.value)} />
                <input value={editDescricao} onChange={e => setEditDescricao(e.target.value)} />
                <button type="button" onClick={() => salvarEdicao(m.id_materias)}>Salvar</button>
                <button type="button" onClick={() => setEditando(null)}>Cancelar</button>
              </>
            ) : (
              <>
                <strong>{m.nome}</strong> — {m.descricao}
                <div style={{ marginTop: "5px" }}>
                  <button type="button" onClick={() => { setEditando(m.id_materias); setEditNome(m.nome); setEditDescricao(m.descricao || ""); }}>Editar</button>
                  <button type="button" onClick={() => excluirMateria(m.id_materias)}>Excluir</button>
                </div>
              </>
            )}
          </div>
        ))}

        <button onClick={onClose}>Fechar</button>
      </div>
    </div>
  );
}

export default ModalEstudo;

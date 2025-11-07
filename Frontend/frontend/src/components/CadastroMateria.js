import { useState, useEffect } from "react";

function CadastroMateria({ usuario }) {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [materias, setMaterias] = useState([]);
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
        console.error("Erro ao buscar matérias:", err);
      }
    };
    if (usuario) fetchMaterias();
  }, [usuario]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resposta = await fetch("http://localhost:3000/materias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_usuarios: usuario.id_usuarios, nome, descricao }),
      });
      if (!resposta.ok) throw new Error("Erro ao cadastrar matéria");
      const dados = await resposta.json();
      setNome("");
      setDescricao("");
      setMaterias(prev => [dados, ...prev]);
    } catch (err) {
      console.error("Erro ao cadastrar matéria:", err);
      alert("Erro ao cadastrar matéria. Verifique o console.");
    }
  };

  const excluirMateria = async (id_materias) => {
    try {
      await fetch(`http://localhost:3000/materias/${id_materias}`, { method: "DELETE" });
      setMaterias(prev => prev.filter(m => m.id_materias !== id_materias));
    } catch (err) {
      console.error("Erro ao excluir matéria:", err);
    }
  };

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
      console.error("Erro ao atualizar matéria:", err);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        padding: "20px 50px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>Bem-vindo, {usuario.nome}!</h1>
      <p>Organize suas matérias e acompanhe seu progresso 📚</p>

      <div style={{ display: "flex", gap: "30px", marginTop: "20px" }}>
        {/* Formulário lado esquerdo */}
        <div style={{ flex: 1, backgroundColor: "#fff", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}>
          <h2>Adicionar Matéria</h2>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            <input type="text" placeholder="Nome da Matéria" value={nome} onChange={e => setNome(e.target.value)} required style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }} />
            <input type="text" placeholder="Descrição" value={descricao} onChange={e => setDescricao(e.target.value)} style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }} />
            <button type="submit" style={{ padding: "10px", borderRadius: "5px", border: "none", backgroundColor: "#4caf50", color: "#fff", cursor: "pointer" }}>Cadastrar</button>
          </form>
        </div>

        {/* Lista de matérias lado direito */}
        <div style={{ flex: 2 }}>
          <h2>Minhas Matérias</h2>
          {materias.length === 0 ? (
            <p>Nenhuma matéria cadastrada ainda.</p>
          ) : (
            <div style={{ display: "grid", gap: "15px" }}>
              {materias.map(m => (
                <div key={m.id_materias} style={{ backgroundColor: "#fff", padding: "15px", borderRadius: "8px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
                  {editando === m.id_materias ? (
                    <>
                      <input value={editNome} onChange={e => setEditNome(e.target.value)} style={{ padding: "5px", marginBottom: "5px", width: "100%" }} />
                      <input value={editDescricao} onChange={e => setEditDescricao(e.target.value)} style={{ padding: "5px", marginBottom: "5px", width: "100%" }} />
                      <button type="button" onClick={() => salvarEdicao(m.id_materias)}>Salvar</button>
                      <button type="button" onClick={() => setEditando(null)}>Cancelar</button>
                    </>
                  ) : (
                    <>
                      <h3>{m.nome}</h3>
                      <p>{m.descricao}</p>
                      <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                        <button type="button" onClick={() => { setEditando(m.id_materias); setEditNome(m.nome); setEditDescricao(m.descricao || ""); }}>Editar</button>
                        <button type="button" onClick={() => excluirMateria(m.id_materias)}>Excluir</button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CadastroMateria;

import { useState, useEffect } from "react";

function CadastroMateria({ usuario }) {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [materias, setMaterias] = useState([]);

  // Busca as matérias do usuário
  useEffect(() => {
    const fetchMaterias = async () => {
      try {
        const resposta = await fetch(`http://localhost:5000/materias/${usuario.id_usuarios}`);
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
      const resposta = await fetch("http://localhost:5000/materias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_usuarios: usuario.id_usuarios,
          nome,
          descricao
        })
      });

      if (!resposta.ok) throw new Error("Erro ao cadastrar matéria");

      const dados = await resposta.json();
      console.log("Matéria cadastrada:", dados);

      // Limpar campos
      setNome("");
      setDescricao("");

      // Atualizar lista
      setMaterias(prev => [...prev, dados]);

      alert("Matéria cadastrada com sucesso!");
    } catch (err) {
      console.error("Erro ao cadastrar matéria:", err);
      alert("Erro ao cadastrar matéria. Verifique o console.");
    }
  };

  return (
    <div className="cadastro-container">
      <h1>Cadastro de Matéria</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Nome da Matéria:</label>
          <input
            type="text"
            value={nome}
            onChange={e => setNome(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Descrição:</label>
          <input
            type="text"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
          />
        </div>
        <button type="submit">Cadastrar Matéria</button>
      </form>

      <div className="lista-materias">
        <h2>Matérias cadastradas</h2>
        {materias.length === 0 ? (
          <p>Nenhuma matéria cadastrada ainda.</p>
        ) : (
          <ul>
            {materias.map(m => (
              <li key={m.id_materias}>
                <strong>{m.nome}</strong> — {m.descricao}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default CadastroMateria;










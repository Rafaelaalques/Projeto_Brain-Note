import { useState } from "react";
import CadastroMateria from "./CadastroMateria";

function CadastroUsuario() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [usuario, setUsuario] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resposta = await fetch('http://localhost:5000/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, senha })
      });

      if (!resposta.ok) throw new Error("Erro ao cadastrar usuário");

      const dados = await resposta.json();
      console.log("Usuário cadastrado:", dados);
      setUsuario(dados);
      alert("Usuário cadastrado com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao cadastrar usuário");
    }
  };

  if (usuario) return <CadastroMateria usuario={usuario} />;

  return (
    <div className="cadastro-container">
      <h1>Bem-Vindo ao Brain Note!</h1>
      <p>Vamos começar? Realize o seu cadastro!</p>
      <h2>Cadastro de Usuário</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Nome:</label>
          <input type="text" value={nome} onChange={e => setNome(e.target.value)} required />
        </div>
        <div>
          <label>Email:</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <label>Senha:</label>
          <input type="password" value={senha} onChange={e => setSenha(e.target.value)} required />
        </div>
        <button type="submit">Cadastrar</button>
      </form>
    </div>
  );
}

export default CadastroUsuario;

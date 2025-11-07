import { useState } from "react";
import CadastroMateria from "./CadastroMateria";

function CadastroUsuario({ setUsuarioLogado, mudarTela }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resposta = await fetch("http://localhost:3000/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });

      if (!resposta.ok) throw new Error("Erro ao cadastrar usuário");

      const dados = await resposta.json();
      setUsuarioLogado(dados);
      alert("Usuário cadastrado com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao cadastrar usuário");
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundImage: `url("/fundo-estudo.jpg")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          padding: "40px",
          borderRadius: "10px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
          width: "400px",
          maxWidth: "90%",
          textAlign: "center",
        }}
      >
        <h1>Bem-Vindo ao Brain Note!</h1>
        <p>Vamos começar? Realize o seu cadastro!</p>
        <h2>Cadastro de Usuário</h2>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            marginTop: "20px",
          }}
        >
          <input
            type="text"
            placeholder="Nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          />
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
          />
          <button
            type="submit"
            style={{
              padding: "10px",
              borderRadius: "5px",
              border: "none",
              backgroundColor: "#4caf50",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Cadastrar
          </button>
        </form>

        <p style={{ marginTop: "15px" }}>
          Já tem conta?{" "}
          <span
            onClick={() => mudarTela("login")}
            style={{ color: "blue", cursor: "pointer" }}
          >
            Voltar ao Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default CadastroUsuario;

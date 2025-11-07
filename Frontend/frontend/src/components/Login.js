import { useState } from "react";

function Login({ setUsuarioLogado, mudarTela }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !senha) {
      alert("Preencha todos os campos!");
      return;
    }

    try {
      setCarregando(true);

      const resposta = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      if (!resposta.ok) {
        const erro = await resposta.json();
        throw new Error(erro.erro || "Email ou senha incorretos");
      }

      const dados = await resposta.json();

      console.log("🟢 Login bem-sucedido:", dados);

      // ✅ Salva o usuário logado corretamente
      setUsuarioLogado(dados);

      // ✅ Redireciona para o painel
      mudarTela("painel");

    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setCarregando(false);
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
          width: "350px",
          maxWidth: "90%",
          textAlign: "center",
        }}
      >
        <h1>Bem-Vindo ao Brain Note!</h1>
        <h2>Login de Usuário</h2>

        <form
          onSubmit={handleLogin}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            marginTop: "20px",
          }}
        >
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              padding: "10px",
              borderRadius: "5px",
              border: "1px solid #ccc",
            }}
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{
              padding: "10px",
              borderRadius: "5px",
              border: "1px solid #ccc",
            }}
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
            disabled={carregando}
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p style={{ marginTop: "15px" }}>
          Não tem conta?{" "}
          <span
            onClick={() => mudarTela("cadastro")}
            style={{ color: "blue", cursor: "pointer" }}
          >
            Cadastre-se
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;

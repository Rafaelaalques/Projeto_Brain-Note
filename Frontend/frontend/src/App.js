import './App.css';
import { useState } from "react"; 
import CadastroUsuario from "./components/CadastroUsuario";
import Login from "./components/Login";
import Painel from "./components/Painel";

function App() {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [tela, setTela] = useState("login"); // login | cadastro | painel

  const handleLogout = () => {
    setUsuarioLogado(null);
    setTela("login"); // volta para tela de login
  };

  return (
    <>
      {!usuarioLogado ? (
        <div className="app-background">
          {tela === "login" ? (
            <Login setUsuarioLogado={setUsuarioLogado} mudarTela={setTela} />
          ) : (
            <CadastroUsuario setUsuarioLogado={setUsuarioLogado} mudarTela={setTela} />
          )}
        </div>
      ) : (
        <Painel usuario={usuarioLogado} logout={handleLogout} />
      )}
    </>
  );
}

export default App;

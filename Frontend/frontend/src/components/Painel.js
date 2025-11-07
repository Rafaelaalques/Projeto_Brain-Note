import { useState } from "react";
import DashboardMaterias from "./DashboardMaterias";
import Planejamento from "./Planejamento";
import EvolucaoDiaria from "./EvolucaoDiaria";

function Painel({ usuario, logout }) {
  const [telaAtiva, setTelaAtiva] = useState("materias");

  return (
    <div className="painel-container">
      {/* Menu lateral */}
      <aside className="menu-lateral">
        <h2>Brain Note</h2>
        <p>Bem-vindo(a), {usuario.nome}</p>
        <ul>
          <li
            className={telaAtiva === "materias" ? "ativo" : ""}
            onClick={() => setTelaAtiva("materias")}
          >
            Matérias
          </li>
          <li
            className={telaAtiva === "planejamento" ? "ativo" : ""}
            onClick={() => setTelaAtiva("planejamento")}
          >
            Planejamento
          </li>
          <li
            className={telaAtiva === "evolucao" ? "ativo" : ""}
            onClick={() => setTelaAtiva("evolucao")}
          >
            Evolução Diária
          </li>
        </ul>

        {/* Botão de logout */}
        <button
          onClick={logout}
          style={{
            marginTop: "auto",
            padding: "0.5rem 1rem",
            border: "none",
            borderRadius: "8px",
            background: "orange",
            color: "white",
            cursor: "pointer",
          }}
        >
          Sair
        </button>
      </aside>

      {/* Conteúdo */}
      <main className="conteudo">
        {telaAtiva === "materias" && <DashboardMaterias usuario={usuario} />}
        {telaAtiva === "planejamento" && <Planejamento usuario={usuario} />}
        {telaAtiva === "evolucao" && <EvolucaoDiaria usuario={usuario} />}
      </main>
    </div>
  );
}

export default Painel;

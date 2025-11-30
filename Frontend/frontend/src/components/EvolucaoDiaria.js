import { useEffect, useState } from "react";
import "./evolucao.css";

function EvolucaoDiaria({ usuario }) {
  const [totalConcluido, setTotalConcluido] = useState(0);

  useEffect(() => {
    if (!usuario || !usuario.id_usuarios) return;

    const carregar = async () => {
      try {
        const resp = await fetch(`http://localhost:3000/evolucao/${usuario.id_usuarios}`);
        const data = await resp.json();
        setTotalConcluido(data.total_concluido || 0);
      } catch (err) {
        console.error("Erro ao carregar evolução:", err);
      }
    };

    carregar();
  }, [usuario]);

  return (
    <div className="evolucao-container">
      <h2 className="titulo">Evolução de Hoje</h2>
      <p className="sub">Matérias concluídas</p>

      <p className="numero">{totalConcluido}</p>
    </div>
  );
}

export default EvolucaoDiaria;

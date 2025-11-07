import { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";
import "./Planejamento.css";

function Planejamento({ usuario }) {
  const [materias, setMaterias] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [dataSelecionada, setDataSelecionada] = useState(null);
  const [materiaSelecionada, setMateriaSelecionada] = useState("");
  const [eventoAtual, setEventoAtual] = useState(null); // Para editar/excluir

  // 🔹 Busca dados do backend
  useEffect(() => {
    const fetchDados = async () => {
      try {
        if (!usuario || !usuario.id_usuarios) return;

        const [materiasRes, planosRes] = await Promise.all([
          fetch(`http://localhost:3000/materias/${usuario.id_usuarios}`),
          fetch(`http://localhost:3000/planejamentos/${usuario.id_usuarios}`),
        ]);

        const materiasDados = await materiasRes.json();
        const planosDados = await planosRes.json();

        setMaterias(materiasDados);

        const eventosConvertidos = planosDados.map((p) => ({
          id: p.id.toString(), // ⬅️ garante string
          title: p.titulo || p.materia,
          start: p.data_inicio,
          end: p.data_fim || p.data_inicio,
          id_materias: p.id_materias,
        }));

        setEventos(eventosConvertidos);
      } catch (err) {
        console.error("❌ Erro ao buscar dados:", err);
      } finally {
        setCarregando(false);
      }
    };

    fetchDados();
  }, [usuario]);

  // 🔹 Ao clicar em uma data (novo evento)
  const handleDateClick = (info) => {
    if (!materias.length) {
      alert("Você precisa cadastrar matérias antes de planejar estudos!");
      return;
    }
    setDataSelecionada(info.dateStr);
    setMateriaSelecionada("");
    setEventoAtual(null); // criar novo
    setMostrarModal(true);
  };

  // 🔹 Ao clicar em um evento existente (editar/excluir)
  const handleEventClick = (clickInfo) => {
    const ev = eventos.find((e) => e.id === clickInfo.event.id.toString());
    if (!ev) return;

    setEventoAtual(ev);
    setDataSelecionada(ev.start.slice(0, 10)); // pega yyyy-mm-dd
    setMateriaSelecionada(ev.id_materias.toString());
    setMostrarModal(true);
  };

  // 🔹 Salvar ou atualizar evento
  const salvarPlanejamento = async () => {
    if (!materiaSelecionada) {
      alert("Selecione uma matéria!");
      return;
    }

    const materia = materias.find(
      (m) => m.id_materias === parseInt(materiaSelecionada)
    );
    if (!materia) return alert("Matéria inválida!");

    const inicioISO = new Date(dataSelecionada).toISOString();
    const fimISO = inicioISO;

    const corpo = {
      id_usuarios: usuario.id_usuarios,
      id_materias: materia.id_materias,
      titulo: materia.nome,
      data_inicio: inicioISO,
      data_fim: fimISO,
    };

    try {
      let resposta, eventoSalvo, eventoFormatado;

      if (eventoAtual) {
        // 🔹 Atualizar evento
        resposta = await fetch(
          `http://localhost:3000/planejamentos/${eventoAtual.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(corpo),
          }
        );
        eventoSalvo = await resposta.json();

        eventoFormatado = {
          id: eventoSalvo.id.toString(), // ⬅️ garante string
          title: eventoSalvo.titulo,
          start: eventoSalvo.data_inicio,
          end: eventoSalvo.data_fim || eventoSalvo.data_inicio,
          id_materias: eventoSalvo.id_materias,
        };

        setEventos((prev) =>
          prev.map((e) =>
            e.id.toString() === eventoAtual.id.toString()
              ? eventoFormatado
              : e
          )
        );
        alert("Planejamento atualizado com sucesso!");
      } else {
        // 🔹 Criar novo evento
        resposta = await fetch("http://localhost:3000/planejamentos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(corpo),
        });
        eventoSalvo = await resposta.json();

        eventoFormatado = {
          id: eventoSalvo.id.toString(),
          title: eventoSalvo.titulo,
          start: eventoSalvo.data_inicio,
          end: eventoSalvo.data_fim || eventoSalvo.data_inicio,
          id_materias: eventoSalvo.id_materias,
        };

        setEventos((prev) => [...prev, eventoFormatado]);
        alert("Planejamento salvo com sucesso!");
      }

      setMostrarModal(false);
      setMateriaSelecionada("");
      setEventoAtual(null);
    } catch (err) {
      console.error("❌ Erro ao salvar evento:", err);
      alert("Erro ao salvar planejamento: " + err.message);
    }
  };

  // 🔹 Excluir evento
  const excluirPlanejamento = async () => {
    if (!eventoAtual) return;

    if (!window.confirm("Deseja realmente excluir este planejamento?")) return;

    try {
      const resposta = await fetch(
        `http://localhost:3000/planejamentos/${eventoAtual.id}`,
        { method: "DELETE" }
      );

      if (!resposta.ok) throw new Error("Erro ao excluir planejamento");

      setEventos((prev) =>
        prev.filter((e) => e.id !== eventoAtual.id)
      );

      setMostrarModal(false);
      setEventoAtual(null);
      setMateriaSelecionada("");
      alert("Planejamento excluído com sucesso!");
    } catch (err) {
      console.error("❌ Erro ao excluir evento:", err);
      alert("Erro ao excluir planejamento: " + err.message);
    }
  };

  if (carregando) return <p>Carregando suas matérias...</p>;
  if (!usuario || !usuario.id_usuarios)
    return <p>Usuário não autenticado. Faça login novamente.</p>;

  return (
    <div className="planejamento-container">
      <h2>📅 Planejamento de Estudos</h2>
      <p>Organize aqui o seu cronograma de estudos por matéria.</p>

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locale={ptBrLocale}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        events={eventos}
        dateClick={handleDateClick}
        eventClick={handleEventClick} // editar/excluir
        editable={true}
      />

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>
              {eventoAtual ? "Editar" : "Escolha"} matéria para {dataSelecionada}
            </h3>
            <select
              value={materiaSelecionada}
              onChange={(e) => setMateriaSelecionada(e.target.value)}
            >
              <option value="">Selecione...</option>
              {materias.map((m) => (
                <option key={m.id_materias} value={m.id_materias}>
                  {m.nome}
                </option>
              ))}
            </select>

            <div className="botoes-modal">
              <button onClick={salvarPlanejamento}>
                {eventoAtual ? "Atualizar" : "Salvar"}
              </button>
              {eventoAtual && (
                <button
                  onClick={excluirPlanejamento}
                  style={{ background: "#e53935", color: "#fff" }}
                >
                  Excluir
                </button>
              )}
              <button
                onClick={() => {
                  setMostrarModal(false);
                  setMateriaSelecionada("");
                  setEventoAtual(null);
                }}
                className="btn-cancelar"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Planejamento;

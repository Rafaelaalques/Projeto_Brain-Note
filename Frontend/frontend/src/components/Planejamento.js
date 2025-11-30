// Planejamento.jsx (trecho completo - substitua seu arquivo existente por este)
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
  const [eventoAtual, setEventoAtual] = useState(null);

  useEffect(() => {
    const fetchDados = async () => {
      try {
        if (!usuario || !usuario.id_usuarios) return;

        const [materiasRes, planejamentosRes] = await Promise.all([
          fetch(`http://localhost:3000/materias/${usuario.id_usuarios}`),
          fetch(`http://localhost:3000/planejamentos/${usuario.id_usuarios}`),
        ]);

        const materiasDados = await materiasRes.json();
        const planejamentosDados = await planejamentosRes.json();

        setMaterias(materiasDados || []);

        const eventosConvertidos = (planejamentosDados || []).map((p) => ({
          id: p.id.toString(),
          title: p.materia || p.titulo,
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

  const handleDateClick = (info) => {
    if (!materias.length) {
      alert("Você precisa cadastrar matérias antes de planejar estudos!");
      return;
    }
    setDataSelecionada(info.dateStr);
    setMateriaSelecionada("");
    setEventoAtual(null);
    setMostrarModal(true);
  };

  const handleEventClick = (clickInfo) => {
    const ev = eventos.find((e) => e.id === clickInfo.event.id.toString());
    if (!ev) return;

    setEventoAtual(ev);
    setDataSelecionada(ev.start.slice(0, 10));
    setMateriaSelecionada(ev.id_materias?.toString() || "");
    setMostrarModal(true);
  };

  const salvarPlanejamento = async () => {
    if (!materiaSelecionada) {
      alert("Selecione uma matéria!");
      return;
    }

    const materia = materias.find((m) => m.id_materias === parseInt(materiaSelecionada));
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
      let eventoFormatado;

      if (eventoAtual) {
        const resposta = await fetch(`http://localhost:3000/planejamentos/${eventoAtual.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(corpo),
        });

        const eventoSalvo = await resposta.json();

        eventoFormatado = {
          id: eventoSalvo.id.toString(),
          title: eventoSalvo.materia || eventoSalvo.titulo,
          start: eventoSalvo.data_inicio,
          end: eventoSalvo.data_fim || eventoSalvo.data_inicio,
          id_materias: eventoSalvo.id_materias,
        };

        setEventos((prev) => prev.map((e) => (e.id === eventoFormatado.id ? eventoFormatado : e)));
        alert("Planejamento atualizado com sucesso!");
      } else {
        const resposta = await fetch("http://localhost:3000/planejamentos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(corpo),
        });

        const eventoSalvo = await resposta.json();

        eventoFormatado = {
          id: eventoSalvo.id.toString(),
          title: materia.nome,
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
      setDataSelecionada(null);
    } catch (err) {
      console.error("❌ Erro ao salvar evento:", err);
      alert("Erro ao salvar planejamento: " + err.message);
    }
  };

  const excluirPlanejamento = async () => {
    if (!eventoAtual) return;
    if (!window.confirm("Deseja realmente excluir este planejamento?")) return;

    try {
      const resposta = await fetch(`http://localhost:3000/planejamentos/${eventoAtual.id}`, { method: "DELETE" });

      if (!resposta.ok) throw new Error("Erro ao excluir planejamento");

      setEventos((prev) => prev.filter((e) => e.id !== eventoAtual.id.toString()));

      setMostrarModal(false);
      setEventoAtual(null);
      setMateriaSelecionada("");
      setDataSelecionada(null);
      alert("Planejamento excluído com sucesso!");
    } catch (err) {
      console.error("❌ Erro ao excluir evento:", err);
      alert("Erro ao excluir planejamento: " + err.message);
    }
  };

  // --- NOVO: concluir estudo para a matéria (opção B: registra matéria concluída no dia)
  const concluirEstudo = async () => {
    if (!materiaSelecionada) return alert("Selecione a matéria que concluiu.");

    try {
      const body = {
        id_usuarios: usuario.id_usuarios,
        id_materias: parseInt(materiaSelecionada),
        id_planejamento: eventoAtual ? parseInt(eventoAtual.id) : null,
      };

      const resp = await fetch("http://localhost:3000/evolucao/concluir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Erro ao registrar conclusão");

      if (data.jaMarcada) {
        alert("Você já marcou esta matéria como estudada hoje.");
      } else {
        alert("Concluído! Sua evolução foi atualizada.");
      }

      // opcional: atualizar dados do calendário/evolução local se quiser
      // por exemplo: atualizar o componente de evolução (ele requisitará os dados do backend)
      setMostrarModal(false);
      setEventoAtual(null);
      setMateriaSelecionada("");
      setDataSelecionada(null);
    } catch (err) {
      console.error("Erro ao concluir estudo:", err);
      alert(err.message || "Erro ao concluir estudo");
    }
  };

  if (carregando) return <p>Carregando suas matérias...</p>;
  if (!usuario || !usuario.id_usuarios) return <p>Usuário não autenticado. Faça login novamente.</p>;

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
        eventClick={handleEventClick}
        editable={true}
      />

      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>
              {eventoAtual ? "Editar" : "Escolha"} matéria para {dataSelecionada}
            </h3>

            <select value={materiaSelecionada} onChange={(e) => setMateriaSelecionada(e.target.value)}>
              <option value="">Selecione...</option>
              {materias.map((m) => (
                <option key={m.id_materias} value={m.id_materias}>
                  {m.nome}
                </option>
              ))}
            </select>

            <div className="botoes-modal">
              <button onClick={salvarPlanejamento}>{eventoAtual ? "Atualizar" : "Salvar"}</button>

              {/* Botão de concluir estudo (novo) */}
              <button onClick={concluirEstudo} style={{ background: "#ffb300", color: "#fff" }}>
                Concluir Estudo
              </button>

              {eventoAtual && (
                <button onClick={excluirPlanejamento} style={{ background: "#e53935", color: "#fff" }}>
                  Excluir
                </button>
              )}

              <button
                onClick={() => {
                  setMostrarModal(false);
                  setMateriaSelecionada("");
                  setEventoAtual(null);
                  setDataSelecionada(null);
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

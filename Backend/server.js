// backend/server.js
const express = require("express");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const pool = require("./db"); // seu pool pg

const app = express();
app.use(express.json());
app.use(cors());

// ----------------- ROTAS DE USUÁRIOS -----------------
app.post("/usuarios", async (req, res) => {
  const { nome, email, senha } = req.body;
  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    const resultado = await pool.query(
      "INSERT INTO usuarios (nome, email, senha, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [nome, email, senhaHash]
    );
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao cadastrar usuário:", err.message);
    res.status(500).json({ erro: "Erro ao cadastrar usuário" });
  }
});

app.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  try {
    const resultado = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email]);
    if (resultado.rows.length === 0) return res.status(400).json({ erro: "Email não encontrado" });

    const usuario = resultado.rows[0];
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    if (!senhaCorreta) return res.status(400).json({ erro: "Senha incorreta" });

    res.json({ id_usuarios: usuario.id_usuarios, nome: usuario.nome, email: usuario.email });
  } catch (err) {
    console.error("Erro no login:", err.message);
    res.status(500).json({ erro: "Erro no login" });
  }
});

// ----------------- ROTAS DE MATÉRIAS -----------------
app.post("/materias", async (req, res) => {
  const { id_usuarios, nome, descricao } = req.body;
  try {
    const resultado = await pool.query(
      "INSERT INTO materias (id_usuarios, nome, descricao, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [id_usuarios, nome, descricao]
    );
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao cadastrar matéria:", err.message);
    res.status(500).json({ erro: "Erro ao cadastrar matéria" });
  }
});

app.get("/materias/:id_usuarios", async (req, res) => {
  const { id_usuarios } = req.params;
  try {
    const resultado = await pool.query("SELECT * FROM materias WHERE id_usuarios = $1", [id_usuarios]);
    res.json(resultado.rows);
  } catch (err) {
    console.error("Erro ao listar matérias:", err.message);
    res.status(500).json({ erro: "Erro ao listar matérias" });
  }
});

// ----------------- ROTAS DE PLANEJAMENTOS -----------------
app.post("/planejamentos", async (req, res) => {
  try {
    const { id_usuarios, id_materias, titulo, data_inicio, data_fim } = req.body;
    if (!data_inicio) return res.status(400).json({ error: "O campo data_inicio é obrigatório." });

    const inicioConvertido = new Date(data_inicio);
    const fimConvertido = data_fim ? new Date(data_fim) : inicioConvertido;
    if (isNaN(inicioConvertido.getTime())) return res.status(400).json({ error: "Data inválida." });

    const novo = await pool.query(
      `INSERT INTO planejamentos (id_usuarios, id_materias, titulo, data_inicio, data_fim)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [id_usuarios, id_materias, titulo, inicioConvertido, fimConvertido]
    );

    // incrementa total_planejado no progresso_diario para a data do planejamento
    const dataStr = inicioConvertido.toISOString().slice(0, 10);
    await pool.query(
      `INSERT INTO progresso_diario (id_usuarios, data, total_planejado, total_concluido)
       VALUES ($1, $2, 1, 0)
       ON CONFLICT (id_usuarios, data) DO UPDATE
       SET total_planejado = progresso_diario.total_planejado + 1`,
      [id_usuarios, dataStr]
    );

    res.json(novo.rows[0]);
  } catch (err) {
    console.error("Erro ao criar planejamento:", err.message);
    res.status(500).json({ error: "Erro ao criar planejamento" });
  }
});

app.get("/planejamentos/:id_usuarios", async (req, res) => {
  try {
    const { id_usuarios } = req.params;
    const planejamentos = await pool.query(
      `SELECT p.id, p.titulo, p.data_inicio, p.data_fim, p.id_materias, m.nome AS materia
       FROM planejamentos p
       LEFT JOIN materias m ON m.id_materias = p.id_materias
       WHERE p.id_usuarios = $1
       ORDER BY p.data_inicio ASC`,
      [id_usuarios]
    );
    res.json(planejamentos.rows);
  } catch (err) {
    console.error("Erro ao buscar planejamentos:", err.message);
    res.status(500).json({ error: "Erro ao buscar planejamentos" });
  }
});

app.put("/planejamentos/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, data_inicio, data_fim, id_materias } = req.body;

    const inicioConvertido = data_inicio ? new Date(data_inicio) : null;
    const fimConvertido = data_fim ? new Date(data_fim) : inicioConvertido;

    // buscar planejamento antigo pra ajustar total_planejado se data mudou
    const antigoRes = await pool.query("SELECT * FROM planejamentos WHERE id = $1", [id]);
    const antigo = antigoRes.rows[0];

    const atualizado = await pool.query(
      `UPDATE planejamentos
       SET titulo = $1, data_inicio = $2, data_fim = $3, id_materias = $4
       WHERE id = $5 RETURNING *`,
      [titulo, inicioConvertido, fimConvertido, id_materias, id]
    );

    if (antigo && inicioConvertido && antigo.data_inicio) {
      const oldDate = new Date(antigo.data_inicio).toISOString().slice(0, 10);
      const newDate = inicioConvertido.toISOString().slice(0, 10);
      if (oldDate !== newDate) {
        // decrementar oldDate total_planejado
        await pool.query(
          `UPDATE progresso_diario
           SET total_planejado = GREATEST(total_planejado - 1, 0)
           WHERE id_usuarios = $1 AND data = $2`,
          [antigo.id_usuarios, oldDate]
        );
        // incrementar newDate total_planejado (upsert)
        await pool.query(
          `INSERT INTO progresso_diario (id_usuarios, data, total_planejado, total_concluido)
           VALUES ($1, $2, 1, 0)
           ON CONFLICT (id_usuarios, data) DO UPDATE
           SET total_planejado = progresso_diario.total_planejado + 1`,
          [antigo.id_usuarios, newDate]
        );
      }
    }

    if (atualizado.rows.length === 0) return res.status(404).json({ error: "Planejamento não encontrado" });

    res.json(atualizado.rows[0]);
  } catch (err) {
    console.error("Erro ao atualizar planejamento:", err.message);
    res.status(500).json({ error: "Erro ao atualizar planejamento" });
  }
});

app.delete("/planejamentos/:id", async (req, res) => {
  try {
    const idInt = parseInt(req.params.id);
    // obter planejamento antes de deletar pra ajustar total_planejado
    const planeRes = await pool.query("SELECT * FROM planejamentos WHERE id = $1", [idInt]);
    const plane = planeRes.rows[0];

    const deletado = await pool.query("DELETE FROM planejamentos WHERE id = $1 RETURNING *", [idInt]);
    if (deletado.rows.length === 0) return res.status(404).json({ error: "Planejamento não encontrado" });

    if (plane) {
      const dataStr = new Date(plane.data_inicio).toISOString().slice(0, 10);
      await pool.query(
        `UPDATE progresso_diario
         SET total_planejado = GREATEST(total_planejado - 1, 0)
         WHERE id_usuarios = $1 AND data = $2`,
        [plane.id_usuarios, dataStr]
      );
    }

    res.json({ mensagem: "Planejamento excluído com sucesso!" });
  } catch (err) {
    console.error("Erro ao excluir planejamento:", err.message);
    res.status(500).json({ error: "Erro ao excluir planejamento" });
  }
});

// ------------------------------------------------------------
// ----------------------- GAMIFICAÇÃO ------------------------
// ------------------------------------------------------------

// registrar acesso simples (mantive caso queira usar)
app.post("/registrar-acesso/:id_usuarios", async (req, res) => {
  const { id_usuarios } = req.params;
  try {
    const hoje = new Date().toISOString().slice(0, 10);
    const existente = await pool.query(
      "SELECT * FROM progresso_diario WHERE id_usuarios = $1 AND data = $2",
      [id_usuarios, hoje]
    );
    if (existente.rows.length === 0) {
      await pool.query(
        "INSERT INTO progresso_diario (id_usuarios, data, total_planejado, total_concluido) VALUES ($1, $2, 0, 0)",
        [id_usuarios, hoje]
      );
    }
    res.json({ mensagem: "Acesso registrado com sucesso!" });
  } catch (err) {
    console.error("Erro ao registrar acesso:", err.message);
    res.status(500).json({ error: "Erro ao registrar acesso" });
  }
});

/**
 * POST /evolucao/concluir
 * body: { id_usuarios, id_materias, id_planejamento (opcional) }
 *
 * lógica:
 *  - garantir que exista registro em progresso_diario para hoje (upsert)
 *  - checar se já existe item para essa materia+data (evitar duplo contar)
 *  - se não existe, inserir item em progresso_diario_itens e incrementar total_concluido
 */
app.post("/evolucao/concluir", async (req, res) => {
  const { id_usuarios, id_materias, id_planejamento } = req.body;
  if (!id_usuarios || !id_materias) return res.status(400).json({ error: "id_usuarios e id_materias são obrigatórios" });

  try {
    const hoje = new Date().toISOString().slice(0, 10);

    // upsert progresso_diario para hoje (se necessário)
    const upsert = await pool.query(
      `INSERT INTO progresso_diario (id_usuarios, data, total_planejado, total_concluido)
       VALUES ($1, $2, 0, 0)
       ON CONFLICT (id_usuarios, data) DO NOTHING
       RETURNING *`,
      [id_usuarios, hoje]
    );

    // buscar o registro (caso já existisse)
    const progressoRes = await pool.query("SELECT * FROM progresso_diario WHERE id_usuarios = $1 AND data = $2", [id_usuarios, hoje]);
    const progresso = progressoRes.rows[0];

    // verificar se já marcou essa materia hoje (evita duplicados)
    const exists = await pool.query(
      `SELECT * FROM progresso_diario_itens WHERE id_progresso_diario = $1 AND id_materias = $2 AND (id_planejamento = $3 OR ($3 IS NULL AND id_planejamento IS NULL))`,
      [progresso.id, id_materias, id_planejamento || null]
    );

    if (exists.rows.length > 0) {
      return res.status(200).json({ mensagem: "Matéria já marcada hoje", jaMarcada: true });
    }

    // inserir item
    await pool.query(
      `INSERT INTO progresso_diario_itens (id_progresso_diario, id_materias, id_planejamento)
       VALUES ($1, $2, $3)`,
      [progresso.id, id_materias, id_planejamento || null]
    );

    // incrementar total_concluido
    await pool.query(
      `UPDATE progresso_diario
       SET total_concluido = progresso_diario.total_concluido + 1
       WHERE id = $1`,
      [progresso.id]
    );

    res.json({ mensagem: "Concluído registrado" });
  } catch (err) {
    console.error("Erro ao registrar conclusão:", err.message);
    res.status(500).json({ error: "Erro ao registrar conclusão" });
  }
});

/**
 * GET /evolucao/:id_usuarios
 * retorna { streak, percentual, total_planejado, total_concluido, registros: [...] }
 */
app.get("/evolucao/:id_usuarios", async (req, res) => {
  const { id_usuarios } = req.params;
  try {
    const registrosRes = await pool.query(
      `SELECT data, total_planejado, total_concluido
       FROM progresso_diario
       WHERE id_usuarios = $1
       ORDER BY data DESC`,
      [id_usuarios]
    );

    const registros = registrosRes.rows;
    if (registros.length === 0) {
      return res.json({ streak: 0, percentual: 0, total_planejado: 0, total_concluido: 0, registros: [] });
    }

    // calcular streak (dias consecutivos com total_concluido > 0)
    let streak = 0;
    let anterior = null;
    for (let i = 0; i < registros.length; i++) {
      const r = registros[i];
      const dataR = new Date(r.data);
      if (i === 0) {
        if (r.total_concluido > 0) {
          streak = 1;
          anterior = dataR;
        } else {
          streak = 0;
          break;
        }
      } else {
        const diffDays = Math.round((anterior - dataR) / (1000 * 60 * 60 * 24));
        if (diffDays === 1 && r.total_concluido > 0) {
          streak++;
          anterior = dataR;
        } else {
          break;
        }
      }
    }

    // percentual relativo ao dia mais recente
    const hoje = registros[0];
    const percentual = hoje.total_planejado === 0 ? 0 : Math.round((hoje.total_concluido / hoje.total_planejado) * 100);

    res.json({
      streak,
      percentual,
      total_planejado: hoje.total_planejado,
      total_concluido: hoje.total_concluido,
      registros,
    });
  } catch (err) {
    console.error("Erro ao registrar conclusão:", err);
    res.status(500).json({ error: "Erro ao calcular evolução" });
  }
});

// ----------------- INICIA O SERVIDOR -----------------
app.listen(3000, () => {
  console.log("🚀 Servidor rodando em http://localhost:3000");
});

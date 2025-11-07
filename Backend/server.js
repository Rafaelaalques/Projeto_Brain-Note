// backend/server.js
const express = require("express");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(express.json());
app.use(cors());

// ----------------- ROTAS DE USUÁRIOS -----------------

// Cadastrar usuário
app.post("/usuarios", async (req, res) => {
  const { nome, email, senha } = req.body;

  try {
    const senhaHash = await bcrypt.hash(senha, 10);

    const resultado = await pool.query(
      "INSERT INTO usuarios (nome, email, senha, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [nome, email, senhaHash]
    );

    console.log("Usuário cadastrado:", resultado.rows[0]);
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao cadastrar usuário:", err.message);
    res.status(500).json({ erro: "Erro ao cadastrar usuário" });
  }
});

// Login de usuário
app.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  try {
    const resultado = await pool.query(
      "SELECT * FROM usuarios WHERE email = $1",
      [email]
    );

    if (resultado.rows.length === 0) {
      return res.status(400).json({ erro: "Email não encontrado" });
    }

    const usuario = resultado.rows[0];
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return res.status(400).json({ erro: "Senha incorreta" });
    }

    console.log("Usuário logado:", usuario);

    res.json({
      id_usuarios: usuario.id_usuarios,
      nome: usuario.nome,
      email: usuario.email,
    });
  } catch (err) {
    console.error("Erro no login:", err.message);
    res.status(500).json({ erro: "Erro no login" });
  }
});

// ----------------- ROTAS DE MATÉRIAS -----------------

// Cadastrar matéria
app.post("/materias", async (req, res) => {
  const { id_usuarios, nome, descricao } = req.body;

  try {
    console.log("POST /materias recebido:", req.body);

    const resultado = await pool.query(
      "INSERT INTO materias (id_usuarios, nome, descricao, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [id_usuarios, nome, descricao]
    );

    console.log("Matéria cadastrada:", resultado.rows[0]);
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao cadastrar matéria:", err.message);
    res.status(500).json({ erro: "Erro ao cadastrar matéria" });
  }
});

// Listar matérias de um usuário
app.get("/materias/:id_usuarios", async (req, res) => {
  const { id_usuarios } = req.params;

  try {
    const resultado = await pool.query(
      "SELECT * FROM materias WHERE id_usuarios = $1",
      [id_usuarios]
    );

    console.log("GET /materias:", resultado.rows);
    res.json(resultado.rows);
  } catch (err) {
    console.error("Erro ao listar matérias:", err.message);
    res.status(500).json({ erro: "Erro ao listar matérias" });
  }
});

// ----------------- ROTAS DE PLANEJAMENTOS -----------------

// Criar planejamento
app.post("/planejamentos", async (req, res) => {
  try {
    console.log("POST /planejamentos recebido:", req.body);

    const { id_usuarios, id_materias, titulo, data_inicio, data_fim } = req.body;

    if (!data_inicio) {
      return res.status(400).json({ error: "O campo data_inicio é obrigatório." });
    }

    const inicioConvertido = new Date(data_inicio);
    const fimConvertido = data_fim ? new Date(data_fim) : inicioConvertido;

    if (isNaN(inicioConvertido.getTime())) {
      return res.status(400).json({ error: "Data inválida." });
    }

    const novo = await pool.query(
      `INSERT INTO planejamentos (id_usuarios, id_materias, titulo, data_inicio, data_fim)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id_usuarios, id_materias, titulo, inicioConvertido, fimConvertido]
    );

    console.log("Planejamento criado:", novo.rows[0]);
    res.json(novo.rows[0]);
  } catch (err) {
    console.error("Erro ao criar planejamento:", err.message);
    res.status(500).json({ error: "Erro ao criar planejamento" });
  }
});

// Listar planejamentos de um usuário
app.get("/planejamentos/:id_usuarios", async (req, res) => {
  try {
    const { id_usuarios } = req.params;

    const planejamentos = await pool.query(
      `SELECT p.id, p.titulo, p.data_inicio, p.data_fim, p.id_materias, m.nome AS materia
       FROM planejamentos p
       JOIN materias m ON m.id_materias = p.id_materias
       WHERE p.id_usuarios = $1
       ORDER BY p.data_inicio ASC`,
      [id_usuarios]
    );

    console.log("GET /planejamentos:", planejamentos.rows);
    res.json(planejamentos.rows);
  } catch (err) {
    console.error("Erro ao buscar planejamentos:", err.message);
    res.status(500).json({ error: "Erro ao buscar planejamentos" });
  }
});

// Editar planejamento
app.put("/planejamentos/:id", async (req, res) => {
  try {
    console.log(`PUT /planejamentos/${req.params.id} recebido:`, req.body);

    const { id } = req.params;
    const { titulo, data_inicio, data_fim, id_materias } = req.body;

    const inicioConvertido = data_inicio ? new Date(data_inicio) : null;
    const fimConvertido = data_fim ? new Date(data_fim) : inicioConvertido;

    const atualizado = await pool.query(
      `UPDATE planejamentos
       SET titulo = $1,
           data_inicio = $2,
           data_fim = $3,
           id_materias = $4
       WHERE id = $5
       RETURNING *`,
      [titulo, inicioConvertido, fimConvertido, id_materias, id]
    );

    if (atualizado.rows.length === 0) {
      console.log("Planejamento não encontrado para atualizar");
      return res.status(404).json({ error: "Planejamento não encontrado" });
    }

    console.log("Planejamento atualizado:", atualizado.rows[0]);
    res.json(atualizado.rows[0]);
  } catch (err) {
    console.error("Erro ao atualizar planejamento:", err.message);
    res.status(500).json({ error: "Erro ao atualizar planejamento" });
  }
});

// Excluir planejamento
app.delete("/planejamentos/:id", async (req, res) => {
  try {
    const idInt = parseInt(req.params.id);
    console.log("DELETE /planejamentos recebido, ID:", idInt);

    const deletado = await pool.query(
      "DELETE FROM planejamentos WHERE id = $1 RETURNING *",
      [idInt]
    );

    if (deletado.rows.length === 0) {
      console.log("Planejamento não encontrado para exclusão");
      return res.status(404).json({ error: "Planejamento não encontrado" });
    }

    console.log("Planejamento excluído:", deletado.rows[0]);
    res.json({ mensagem: "Planejamento excluído com sucesso!" });
  } catch (err) {
    console.error("Erro ao excluir planejamento:", err.message);
    res.status(500).json({ error: "Erro ao excluir planejamento" });
  }
});

// ----------------- INICIA O SERVIDOR -----------------
app.listen(3000, () => {
  console.log("🚀 Servidor rodando em http://localhost:3000");
});

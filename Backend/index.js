require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// ----------------- USUÁRIOS -----------------

// Cadastrar usuário
app.post("/usuarios", async (req, res) => {
  const { nome, email, senha } = req.body;
  try {
    const resultado = await pool.query(
      `INSERT INTO usuarios (nome, email, senha, criado_em)
       VALUES ($1, $2, $3, NOW()) RETURNING *`,
      [nome, email, senha]
    );
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao cadastrar usuário:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Login usuário (simples, sem hash)
app.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  try {
    const resultado = await pool.query(
      `SELECT * FROM usuarios WHERE email = $1 AND senha = $2`,
      [email, senha]
    );
    if (resultado.rows.length === 0) {
      return res.status(401).json({ error: "Email ou senha incorretos" });
    }
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao fazer login:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------- MATÉRIAS -----------------

// Listar matérias do usuário
app.get("/materias/:id_usuarios", async (req, res) => {
  const { id_usuarios } = req.params;
  try {
    const resultado = await pool.query(
      "SELECT * FROM materias WHERE id_usuarios = $1 ORDER BY criado_em DESC",
      [id_usuarios]
    );
    res.json(resultado.rows);
  } catch (err) {
    console.error("Erro ao buscar matérias:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Cadastrar matéria
app.post("/materias", async (req, res) => {
  const { id_usuarios, nome, descricao } = req.body;
  try {
    const resultado = await pool.query(
      `INSERT INTO materias (id_usuarios, nome, descricao, criado_em)
       VALUES ($1, $2, $3, NOW()) RETURNING *`,
      [id_usuarios, nome, descricao]
    );
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao cadastrar matéria:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Atualizar matéria
app.put("/materias/:id_materias", async (req, res) => {
  const { id_materias } = req.params;
  const { nome, descricao } = req.body;
  try {
    const resultado = await pool.query(
      "UPDATE materias SET nome = $1, descricao = $2 WHERE id_materias = $3 RETURNING *",
      [nome, descricao, id_materias]
    );
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error("Erro ao atualizar matéria:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Excluir matéria
app.delete("/materias/:id_materias", async (req, res) => {
  const { id_materias } = req.params;
  try {
    await pool.query("DELETE FROM materias WHERE id_materias = $1", [
      id_materias,
    ]);
    res.sendStatus(204);
  } catch (err) {
    console.error("Erro ao excluir matéria:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------- INICIAR SERVIDOR -----------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));

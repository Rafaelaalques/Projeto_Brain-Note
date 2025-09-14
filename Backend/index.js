require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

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

// Rota para cadastrar usuário
app.post('/usuarios', async (req, res) => {
  const { nome, email, senha } = req.body;
  try {
    const resultado = await pool.query(
      'INSERT INTO usuarios (nome, email, senha, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *',
      [nome, email, senha]
    );
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error('Erro ao cadastrar usuário:', err);
    res.status(500).send('Erro ao cadastrar usuário');
  }
});

// Rota para cadastrar matéria (sem data_estudo e horario)
app.post('/materias', async (req, res) => {
  const { id_usuarios, nome, descricao } = req.body;
  try {
    const resultado = await pool.query(
      'INSERT INTO materias (id_usuarios, nome, descricao, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *',
      [id_usuarios, nome, descricao]
    );
    res.json(resultado.rows[0]);
  } catch (err) {
    console.error('Erro ao cadastrar matéria:', err);
    res.status(500).send('Erro ao cadastrar matéria');
  }
});

// Rota para listar matérias de um usuário
app.get('/materias/:id_usuarios', async (req, res) => {
  const { id_usuarios } = req.params;
  try {
    const resultado = await pool.query(
      'SELECT * FROM materias WHERE id_usuarios = $1 ORDER BY criado_em DESC',
      [id_usuarios]
    );
    res.json(resultado.rows);
  } catch (err) {
    console.error('Erro ao buscar matérias:', err);
    res.status(500).send('Erro ao buscar matérias');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));

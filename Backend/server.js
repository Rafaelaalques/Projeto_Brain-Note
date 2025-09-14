// backend/server.js
const express = require('express');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(express.json());
app.use(cors());

// ----------------- ROTAS DE USUÁRIOS -----------------

// Cadastrar usuário
app.post('/usuarios', async (req, res) => {
  const { nome, email, senha } = req.body;

  try {
    const senhaHash = await bcrypt.hash(senha, 10);

    const resultado = await pool.query(
      'INSERT INTO usuarios (nome, email, senha, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *',
      [nome, email, senhaHash]
    );

    res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ erro: 'Erro ao cadastrar usuário' });
  }
});

// Login de usuário
app.post('/login', async (req, res) => {
  const { email, senha } = req.body;

  try {
    const resultado = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);

    if (resultado.rows.length === 0) {
      return res.status(400).json({ erro: 'Email não encontrado' });
    }

    const usuario = resultado.rows[0];
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return res.status(400).json({ erro: 'Senha incorreta' });
    }

    res.json({ mensagem: `Login bem-sucedido! Bem-vindo(a), ${usuario.nome}` });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ erro: 'Erro no login' });
  }
});

// ----------------- ROTAS DE MATÉRIAS -----------------

// Cadastrar matéria
app.post('/materias', async (req, res) => {
  const { id_usuarios, nome, descricao } = req.body;

  try {
    const resultado = await pool.query(
      'INSERT INTO materias (id_usuarios, nome, descricao, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *',
      [id_usuarios, nome, descricao]
    );

    res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ erro: 'Erro ao cadastrar matéria' });
  }
});

// Listar matérias de um usuário
app.get('/materias/:id_usuarios', async (req, res) => {
  const { id_usuarios } = req.params;

  try {
    const resultado = await pool.query(
      'SELECT * FROM materias WHERE id_usuarios = $1',
      [id_usuarios]
    );

    res.json(resultado.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ erro: 'Erro ao listar matérias' });
  }
});

// ----------------- INICIA O SERVIDOR -----------------
app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});

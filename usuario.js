const pool = require('./db'); // importa a conexão
const bcrypt = require('bcryptjs');
const readline = require('readline-sync');

// ---------------- FUNÇÕES DE USUÁRIOS ----------------

// Cadastrar usuário
async function cadastrarUsuario() {
    const nome = readline.question('Digite seu nome: ');
    const email = readline.question('Digite seu email: ');
    const senha = readline.question('Digite sua senha: ', { hideEchoBack: true });

    try {
        const senhaHash = await bcrypt.hash(senha, 10);

        const resultado = await pool.query(
            'INSERT INTO usuarios (nome, email, senha, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *',
            [nome, email, senhaHash]
        );

        const usuario = resultado.rows[0];
        console.log(`Usuário cadastrado com sucesso!`);
        console.log(`ID: ${usuario.id_usuarios}`);
        console.log(`Nome: ${usuario.nome}`);
        console.log(`Email: ${usuario.email}`);
        console.log(`Criado em: ${usuario.criado_em}`);

        // Vai direto para o menu de matérias
        await menuMaterias(usuario.id_usuarios);

    } catch (err) {
        console.error('Erro ao cadastrar usuário:', err.message);
    }
}

// Login de usuário
async function loginUsuario() {
    const email = readline.question('Digite seu email: ');
    const senha = readline.question('Digite sua senha: ', { hideEchoBack: true });

    try {
        const resultado = await pool.query(
            'SELECT * FROM usuarios WHERE email = $1',
            [email]
        );

        if (resultado.rows.length === 0) {
            console.log('Email não encontrado!');
            return;
        }

        const usuario = resultado.rows[0];
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (senhaCorreta) {
            console.log(`Login bem-sucedido! Bem-vindo(a), ${usuario.nome}`);
            await menuMaterias(usuario.id_usuarios);
        } else {
            console.log('Senha incorreta!');
        }

    } catch (err) {
        console.error('Erro no login:', err.message);
    }
}

// ---------------- FUNÇÕES DE MATÉRIAS ----------------

// Cadastrar matéria
async function cadastrarMateria(id_usuario) {
    const nomeMateria = readline.question('Digite o nome da matéria: ');
    const descricao = readline.question('Digite a descrição da matéria: ');

    try {
        const resultado = await pool.query(
            'INSERT INTO materias (id_usuarios, nome, descricao, criado_em) VALUES ($1, $2, $3, NOW()) RETURNING *',
            [id_usuario, nomeMateria, descricao]
        );

        const materia = resultado.rows[0];
        console.log(`Matéria cadastrada com sucesso!`);
        console.log(`ID: ${materia.id_materias}`);
        console.log(`Nome: ${materia.nome}`);
        console.log(`Descrição: ${materia.descricao}`);
        console.log(`Criado em: ${materia.criado_em}`);
    } catch (err) {
        console.error('Erro ao cadastrar matéria:', err.message);
    }
}

// Menu de matérias
async function menuMaterias(id_usuario) {
    console.log('\n--- Menu de Matérias ---');
    console.log('1 - Cadastrar nova matéria');
    console.log('2 - Sair');
    const opcao = readline.question('Escolha uma opção: ');

    if (opcao === '1') {
        await cadastrarMateria(id_usuario);
        await menuMaterias(id_usuario); // volta para o menu
    } else if (opcao === '2') {
        console.log('Saindo...');
        await pool.end();
    } else {
        console.log('Opção inválida!');
        await menuMaterias(id_usuario);
    }
}

// ---------------- MENU INICIAL ----------------
async function menu() {
    console.log('\n--- Menu Inicial ---');
    console.log('1 - Cadastrar Usuário');
    console.log('2 - Login');
    const opcao = readline.question('Escolha uma opção: ');

    if (opcao === '1') {
        await cadastrarUsuario();
    } else if (opcao === '2') {
        await loginUsuario();
    } else {
        console.log('Opção inválida!');
        await menu();
    }
}

menu();

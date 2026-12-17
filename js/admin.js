document.addEventListener('DOMContentLoaded', () => {

    const botoesMenu = document.querySelectorAll('.menu-link');
    const abas = document.querySelectorAll('.aba-admin');

    const pesquisa = document.getElementById('pesquisarUsuario');
    const filtro = document.getElementById('filtrarTipo');
    const tabela = document.getElementById('tabelaUsuarios');
    const mensagem = document.getElementById('mensagemUsuarios');

    let usuarios = [];

    // NAVEGAÇÃO ENTRE ABAS
    if (botoesMenu.length > 0 && abas.length > 0) {
        botoesMenu.forEach(botao => {
            botao.addEventListener('click', () => {
                const abaSelecionada = botao.dataset.aba;

                botoesMenu.forEach(item => {
                    item.classList.remove('active');
                });

                abas.forEach(aba => {
                    aba.hidden = aba.id !== abaSelecionada;
                });

                botao.classList.add('active');
            });
        });
    }

    // ATUALIZAR INDICADORES (Dashboard e Usuários)
    function atualizarResumo() {
        const total = usuarios.length;
        const admins = usuarios.filter(
            usuario => usuario.role === 'admin'
        ).length;
        const comuns = total - admins;

        const valores = {
            totalUsuarios: total,
            totalAdmins: admins,
            totalComuns: comuns,
            totalUsuariosDashboard: total,
            totalAdminsDashboard: admins,
            totalComunsDashboard: comuns
        };

        Object.entries(valores).forEach(([id, valor]) => {
            const elemento = document.getElementById(id);
            if (elemento) elemento.textContent = valor;
        });
    }

    // RENDERIZAR TABELA COM SEGURANÇA
    function renderizarUsuarios() {
        if (!tabela) return;

        const termo = pesquisa ? pesquisa.value.trim().toLowerCase() : '';
        const tipo = filtro ? filtro.value : 'todos';

        const filtrados = usuarios.filter(usuario => {
            const correspondePesquisa =
                String(usuario.name || '')
                    .toLowerCase().includes(termo) ||
                String(usuario.email || '')
                    .toLowerCase().includes(termo);

            const correspondeTipo =
                tipo === 'todos' || usuario.role === tipo;

            return correspondePesquisa && correspondeTipo;
        });

        tabela.replaceChildren();

        if (filtrados.length === 0) {
            const linha = document.createElement('tr');
            const celula = document.createElement('td');

            celula.colSpan = 5;
            celula.textContent = 'Nenhum usuário encontrado.';
            celula.style.textAlign = 'center';

            linha.appendChild(celula);
            tabela.appendChild(linha);
            return;
        }

        filtrados.forEach(usuario => {
            const linha = document.createElement('tr');

            const dados = [
                `#${usuario.id}`,
                usuario.name,
                usuario.email,
                usuario.role === 'admin'
                    ? 'Administrador'
                    : 'Usuário'
            ];

            dados.forEach(valor => {
                const celula = document.createElement('td');
                celula.textContent = valor ?? '';
                linha.appendChild(celula);
            });

            const celulaAcoes = document.createElement('td');
            const acoes = document.createElement('div');
            acoes.className = 'action-buttons';

            const visualizar = document.createElement('button');
            visualizar.type = 'button';
            visualizar.className = 'btn-table btn-view';
            visualizar.textContent = 'Visualizar';

            visualizar.addEventListener('click', () => {
                Swal.fire({
                    title: 'Informações do usuário',
                    html: `
                        <p><strong>Nome:</strong> ${usuario.name}</p>
                        <p><strong>E-mail:</strong> ${usuario.email}</p>
                        <p><strong>Tipo:</strong> ${usuario.role === 'admin' ? 'Administrador' : 'Usuário'}</p>
                    `,
                    confirmButtonColor: '#004aad'
                });
            });

            const editar = document.createElement('button');
            editar.type = 'button';
            editar.className = 'btn-table btn-edit';
            editar.textContent = 'Editar';
            editar.disabled = true;
            editar.title = 'Aguardando integração com o backend';

            const excluir = document.createElement('button');
            excluir.type = 'button';
            excluir.className = 'btn-table btn-delete';
            excluir.textContent = 'Excluir';
            excluir.disabled = true;
            excluir.title = 'Aguardando integração com o backend';

            acoes.append(visualizar, editar, excluir);
            celulaAcoes.appendChild(acoes);
            linha.appendChild(celulaAcoes);
            tabela.appendChild(linha);
        });
    }

    if (pesquisa) {
        pesquisa.addEventListener('input', renderizarUsuarios);
    }
    if (filtro) {
        filtro.addEventListener('change', renderizarUsuarios);
    }

    // BOTÃO NOVO USUÁRIO (Protegido caso não exista)
    const btnNovoUsuario = document.getElementById('novoUsuario');
    if (btnNovoUsuario) {
        btnNovoUsuario.addEventListener('click', () => {
            Swal.fire({
                icon: 'info',
                title: 'Novo usuário',
                text: 'O cadastro administrativo será integrado ao servidor.',
                confirmButtonColor: '#004aad'
            });
        });
    }

    // BOTÃO SAIR (Protegido caso queira adicionar depois no HTML)
    const btnSairAdmin = document.getElementById('sairAdmin');
    if (btnSairAdmin) {
        btnSairAdmin.addEventListener('click', () => {
            sessionStorage.removeItem('adminLogado');
            localStorage.removeItem('token');
            localStorage.removeItem('userName');
            localStorage.removeItem('usuarioLogado');
            localStorage.removeItem('userRole');
            window.location.href = 'login.html';
        });
    }

    async function carregarUsuarios() {
        const token = localStorage.getItem('token');
        const isLocalAdmin = token === 'admin-local-token';

        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        try {
            if (mensagem) mensagem.textContent = 'Carregando usuários...';

            const resposta = await fetch('http://localhost:3000/users/', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!resposta.ok) {
                const errorData = await resposta.json().catch(() => ({}));
                throw new Error(`Erro ${resposta.status}: ${errorData.error || resposta.statusText}`);
            }

            usuarios = await resposta.json();

            if (mensagem) mensagem.textContent = '';
            atualizarResumo();
            renderizarUsuarios();

        } catch (erro) {
            console.error('DETALHE DO ERRO NO FETCH:', erro.message);

            // Se entrou pelo atalho local adm@1234.com / 1234, carrega dados locais de demonstração
            if (isLocalAdmin) {
                usuarios = [
                    { id: 1, name: 'Administrador', email: 'adm@1234.com', role: 'admin' },
                    { id: 2, name: 'Usuário Exemplo', email: 'usuario@yaslo.com', role: 'user' }
                ];
                if (mensagem) mensagem.textContent = 'Modo demonstração local (sem token do servidor).';
                atualizarResumo();
                renderizarUsuarios();
                return;
            }

            if (mensagem) mensagem.textContent = 'Não foi possível carregar os usuários.';
            if (tabela) {
                tabela.innerHTML = `
                    <tr>
                        <td colspan="5" style="text-align: center; color: var(--danger);">
                            Erro: ${erro.message}
                        </td>
                    </tr>
                `;
            }
        }
    }

    carregarUsuarios();
});

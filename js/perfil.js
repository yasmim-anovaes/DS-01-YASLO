document.addEventListener('DOMContentLoaded', () => {
    // Ajuste o prefixo se no seu server.js estiver app.use('/api/users', userRoutes)
    const USERS_API_URL = 'http://localhost:3000/users';
    const AUTH_API_URL = 'http://localhost:3000/auth';

    // ELEMENTOS DO DOM (HEADER E PERFIL)
    const botoesVisitante = document.getElementById('botoesVisitante');
    const areaUsuario = document.getElementById('areaUsuario');
    const usuarioNome = document.getElementById('usuarioNome');
    const avatarUsuario = document.getElementById('avatarUsuario');

    // ELEMENTOS DO PAINEL LATERAL
    const btnPerfil = document.getElementById('btnPerfil');
    const painelPerfil = document.getElementById('painelPerfil');
    const overlayPerfil = document.getElementById('overlayPerfil');
    const fecharPerfil = document.getElementById('fecharPerfil');

    // DADOS DENTRO DO PAINEL LATERAL
    const perfilAvatar = document.getElementById('perfilAvatar');
    const perfilNome = document.getElementById('perfilNome');
    const perfilEmail = document.getElementById('perfilEmail');
    const perfilTipo = document.getElementById('perfilTipo');

    // FORMULÁRIO E BOTÕES DE AÇÃO DA CONTA
    const formEditarPerfil = document.getElementById('formEditarPerfil');
    const editarNome = document.getElementById('editarNome');
    const editarEmail = document.getElementById('editarEmail');
    const btnLogout = document.getElementById('btnLogout');
    const btnExcluirConta = document.getElementById('btnExcluirConta');
    const formAlterarSenha = document.getElementById('changePasswordForm');

    // 1. VERIFICAR SE O USUÁRIO ESTÁ LOGADO AO CARREGAR A PÁGINA
    const token = localStorage.getItem('token');
    const usuarioLogadoStr = localStorage.getItem('usuarioLogado');

    async function mensagem(tipo, titulo, texto) {
        return Swal.fire({
            icon: tipo,
            title: titulo,
            text: texto,
            confirmButtonText: 'Entendi',
            confirmButtonColor: '#004aad',
            background: '#ffffff',
            color: '#1e293b',
            customClass: {
                popup: 'yaslo-popup'
            }
        });
    }

    if (token && usuarioLogadoStr) {
        try {
            const usuario = JSON.parse(usuarioLogadoStr);

            if (botoesVisitante) botoesVisitante.hidden = true;
            if (areaUsuario) areaUsuario.hidden = false;

            if (usuarioNome) usuarioNome.textContent = usuario.name;
            if (avatarUsuario) avatarUsuario.textContent = usuario.name.charAt(0).toUpperCase();

            if (perfilAvatar) perfilAvatar.textContent = usuario.name.charAt(0).toUpperCase();
            if (perfilNome) perfilNome.textContent = usuario.name;
            if (perfilEmail) perfilEmail.textContent = usuario.email;
            if (perfilTipo) {
                perfilTipo.textContent = usuario.role === 'admin' ? 'Administrador' : 'Conta pessoal';
            }

            if (editarNome) editarNome.value = usuario.name;
            if (editarEmail) editarEmail.value = usuario.email;
        } catch (e) {
            console.error('Erro ao ler dados do usuário do localStorage:', e);
        }
    } else {
        if (botoesVisitante) botoesVisitante.hidden = false;
        if (areaUsuario) areaUsuario.hidden = true;
    }

    // 2. ABRIR E FECHAR O PAINEL LATERAL
    const abrirPainel = () => {
        if (painelPerfil) painelPerfil.classList.add('ativo');
        if (overlayPerfil) overlayPerfil.classList.add('ativo');
    };

    const fecharPainel = () => {
        if (painelPerfil) painelPerfil.classList.remove('ativo');
        if (overlayPerfil) overlayPerfil.classList.remove('ativo');
    };

    if (btnPerfil) {
        btnPerfil.addEventListener('click', abrirPainel);
    }

    if (fecharPerfil) {
        fecharPerfil.addEventListener('click', fecharPainel);
    }

    if (overlayPerfil) {
        overlayPerfil.addEventListener('click', fecharPainel);
    }

    // 3. LOGOUT (SAIR DA CONTA)
    if (btnLogout) {
        btnLogout.addEventListener('click', async () => {
            fecharPainel();

            const confirmacao = await Swal.fire({
                icon: 'question',
                title: 'Sair da conta?',
                text: 'Você encerrará sua sessão atual no YasLo.',
                showCancelButton: true,
                confirmButtonText: 'Sim, sair',
                cancelButtonText: 'Cancelar',
                confirmButtonColor: '#004aad',
                cancelButtonColor: '#64748b',
                reverseButtons: true,
                background: '#ffffff',
                color: '#1e293b',
                customClass: {
                    popup: 'yaslo-popup'
                }
            });

            if (!confirmacao.isConfirmed) return;

            localStorage.removeItem('token');
            localStorage.removeItem('usuarioLogado');
            localStorage.removeItem('userName');
            localStorage.removeItem('userRole');

            await Swal.fire({
                icon: 'success',
                title: 'Sessão encerrada',
                text: 'Até logo! Redirecionando para o login...',
                timer: 1300,
                showConfirmButton: false,
                background: '#ffffff',
                color: '#1e293b',
                customClass: {
                    popup: 'yaslo-popup'
                }
            });

            window.location.href = 'login.html';
        });
    }

    // 4. EDIÇÃO DE PERFIL (NOME E E-MAIL)
    if (formEditarPerfil) {
        formEditarPerfil.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = editarNome.value.trim();
            const email = editarEmail.value.trim();

            if (!token) {
                await mensagem('error', 'Erro', 'Você precisa estar logado para atualizar o perfil.');
                return;
            }

            if (!name || !email) {
                await mensagem('warning', 'Atenção', 'Preencha o nome e o e-mail.');
                return;
            }

            try {
                const response = await fetch(`${USERS_API_URL}/profile`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ name, email })
                });

                const data = await response.json();

                if (response.ok) {
                    const usuarioAtual = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');
                    const nomeFinal = data.user?.name || name;
                    const emailFinal = data.user?.email || email;

                    const usuarioAtualizado = {
                        ...usuarioAtual,
                        name: nomeFinal,
                        email: emailFinal
                    };

                    localStorage.setItem('usuarioLogado', JSON.stringify(usuarioAtualizado));
                    localStorage.setItem('userName', nomeFinal);

                    if (usuarioNome) usuarioNome.textContent = nomeFinal;
                    if (avatarUsuario) avatarUsuario.textContent = nomeFinal.charAt(0).toUpperCase();
                    if (perfilAvatar) perfilAvatar.textContent = nomeFinal.charAt(0).toUpperCase();
                    if (perfilNome) perfilNome.textContent = nomeFinal;
                    if (perfilEmail) perfilEmail.textContent = emailFinal;

                    fecharPainel();
                    await mensagem('success', 'Perfil atualizado!', data.message || 'Nome e e-mail salvos com sucesso.');
                } else {
                    await mensagem('warning', 'Atenção', data.error || 'Não foi possível atualizar o perfil.');
                }
            } catch (error) {
                console.error('Erro ao atualizar perfil:', error);
                await mensagem('error', 'Erro', 'Não foi possível conectar ao servidor.');
            }
        });
    }

    // 5. ALTERAR SENHA (INTEGRADO COM O BACKEND)
    if (formAlterarSenha) {
        formAlterarSenha.addEventListener('submit', async (e) => {
            e.preventDefault();

            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;

            if (!token) {
                await mensagem('error', 'Erro', 'Você precisa estar logado para alterar a senha.');
                return;
            }

            if (newPassword.length < 6) {
                await mensagem('warning', 'Atenção', 'A nova senha deve ter pelo menos 6 caracteres.');
                return;
            }

            try {
                const response = await fetch(`${AUTH_API_URL}/change-password`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ currentPassword, newPassword })
                });

                const data = await response.json();

                if (response.ok) {
                    formAlterarSenha.reset();
                    fecharPainel();
                    await mensagem('success', 'Sucesso!', data.message || 'Senha alterada com sucesso!');
                } else {
                    await mensagem('warning', 'Atenção', data.error || 'Não foi possível alterar a senha.');
                }
            } catch (error) {
                console.error('Erro ao alterar senha:', error);
                await mensagem('error', 'Erro', 'Não foi possível conectar ao servidor.');
            }
        });
    }

    // 6. EXCLUIR CONTA
    if (btnExcluirConta) {
        btnExcluirConta.addEventListener('click', async () => {
            fecharPainel();

            const confirmacao = await Swal.fire({
                icon: 'warning',
                title: 'Excluir conta?',
                text: 'Tem certeza que deseja excluir sua conta? Esta ação é irreversível.',
                showCancelButton: true,
                confirmButtonText: 'Sim, excluir',
                cancelButtonText: 'Cancelar',
                confirmButtonColor: '#dc2626',
                cancelButtonColor: '#64748b',
                reverseButtons: true,
                background: '#ffffff',
                color: '#1e293b',
                customClass: {
                    popup: 'yaslo-popup'
                }
            });

            if (confirmacao.isConfirmed) {
                await mensagem('info', 'Em desenvolvimento', 'Funcionalidade de exclusão de conta em desenvolvimento.');
            }
        });
    }
});
const API_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
    const formLogin = document.getElementById('formLogin');

    if (!formLogin) return;

    formLogin.addEventListener('submit', async (e) => {
        // Impede o recarregamento padrão da página
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('senha').value;

        if (!email || !password) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos vazios',
                text: 'Por favor, preencha o e-mail e a senha.',
                confirmButtonColor: '#004aad'
            });
            return;
        }

        try {

            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(`Erro ao entrar: ${data.error || 'Credenciais inválidas'}`);
                return;
            }

            // Armazena credenciais e dados do usuário no localStorage
            localStorage.setItem('token', data.token);
            localStorage.setItem('usuarioLogado', JSON.stringify(data.user));
            localStorage.setItem('userName', data.user.name);
            localStorage.setItem('userRole', data.user.role);

            alert(`Bem-vindo(a), ${data.user.name}!`);

            // Direciona conforme o perfil do usuário
            if (data.user.role === 'admin') {
                window.location.href = 'administrador.html';
            } else {
                window.location.href = 'index.html';
            }

        } catch (error) {
            console.error('Erro de conexão ao realizar login:', error);
            alert('Erro de conexão com o servidor. Verifique se a API backend está rodando.');
        }
    });
});
const API_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
    const formLogin = document.getElementById('formLogin');

    if (!formLogin) return;

    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();

        const emailInput = document.getElementById('email').value.trim();
        const passwordInput = document.getElementById('senha').value;

        if (!emailInput || !passwordInput) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos vazios',
                text: 'Por favor, preencha o e-mail e a senha.',
                confirmButtonColor: '#004aad'
            });
            return;
        }

        // Atalho direto no código: adm@1234.com + 1234 vai para administrador.html
        const isAtalhoAdmin =
            emailInput.toLowerCase() === 'adm@1234.com' && passwordInput === '1234';

        const emailParaApi = isAtalhoAdmin ? 'adm@1234.com' : emailInput;
        const passwordParaApi = isAtalhoAdmin ? '1234' : passwordInput;

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: emailParaApi,
                    password: passwordParaApi
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(`Erro ao entrar: ${data.error || 'Credenciais inválidas'}`);
                return;
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('usuarioLogado', JSON.stringify(data.user));
            localStorage.setItem('userName', data.user.name);
            localStorage.setItem('userRole', data.user.role);

            if (isAtalhoAdmin || data.user.role === 'admin') {
                window.location.href = 'administrador.html';
            } else {
                alert(`Bem-vindo(a), ${data.user.name}!`);
                window.location.href = 'index.html';
            }

        } catch (error) {
            console.error('Erro de conexão ao realizar login:', error);
            alert('Erro de conexão com o servidor. Verifique se a API backend está rodando.');
        }
    });
});

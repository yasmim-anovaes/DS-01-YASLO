// 1. Enviar e-mail de recuperação
const formForgot = document.getElementById('forgotPasswordForm');
if (formForgot) {
    formForgot.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;

        try {
            const response = await fetch('http://localhost:3000/users/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (response.ok) {
                alert(data.message); // "E-mail de recuperação enviado com sucesso!"
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao conectar com o servidor.');
        }
    });
}

// 2. Redefinir senha usando o token da URL
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');

const formReset = document.getElementById('resetPasswordForm');
if (formReset) {
    formReset.addEventListener('submit', async (e) => {
        e.preventDefault();

        const newPassword = document.getElementById('newPassword').value;

        try {
            const response = await fetch('http://localhost:3000/users/reset-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ token, newPassword })
            });

            const data = await response.json();

            if (response.ok) {
                alert(data.message); // "Senha alterada com sucesso!"
                window.location.href = 'login.html'; // Redireciona para o login
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao conectar com o servidor.');
        }
    });
}
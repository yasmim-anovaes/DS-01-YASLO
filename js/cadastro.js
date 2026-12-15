const API_URL = 'http://localhost:3000';

// Torna a função acessível para o evento onchange do HTML
window.toggleAdmField = function (isAdmin) {
    const boxAdm = document.getElementById('verificacaoAdm');
    if (boxAdm) {
        boxAdm.style.display = isAdmin ? 'block' : 'none';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const formCadastro = document.getElementById('formCadastro');

    if (!formCadastro) {
        console.error('Formulário com id "formCadastro" não foi encontrado no HTML.');
        return;
    }

    formCadastro.addEventListener('submit', async (e) => {
        // Evita que a página recarregue ao submeter
        e.preventDefault();

        const name = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('senha').value;
        const confirmarSenha = document.getElementById('confirmarSenha').value;

        // Identifica qual radio button foi selecionado
        const tipoUsuarioInput = document.querySelector('input[name="tipoUsuario"]:checked');
        const role = tipoUsuarioInput ? tipoUsuarioInput.value : 'user';
        const codigoAdm = document.getElementById('codigoAdm') ? document.getElementById('codigoAdm').value.trim() : '';

            // 1. Validação de Senha
            if (password !== confirmarSenha) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Senhas divergentes',
                    text: 'As senhas digitadas não coincidem. Por favor, verifique.',
                    confirmButtonColor: '#004aad'
                });
                return;
            }

        // 2. Validação do Código de Verificação do Administrador
        if (role === 'admin' && codigoAdm !== 'ADM123') {
            alert('Código de verificação de administrador incorreto!');
            return;
        }

        try {

            // Exibe indicador de carregamento enquanto envia os dados
            Swal.fire({
                title: 'Criando conta...',
                text: 'Aguarde um momento.',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // 3. Chamada para a rota /auth/register configurada no server.js
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password, role })
            });

            const data = await response.json();

            if (!response.ok) {
                Swal.fire({
                    icon: 'error',
                    title: 'Falha no cadastro',
                    text: data.error || 'Não foi possível concluir o cadastro.',
                    confirmButtonColor: '#004aad'
                });
                return;
            }

            Swal.fire({
                icon: 'success',
                title: 'Conta criada com sucesso!',
                text: 'Você já pode fazer login na plataforma YasLo.',
                confirmButtonColor: '#004aad',
                timer: 2500,
                showConfirmButton: false
            }).then(() => {
                window.location.href = 'login.html';
            });

        } catch (error) {
            console.error('Erro ao conectar com o backend:', error);
            Swal.fire({
                icon: 'error',
                title: 'Erro de conexão',
                text: 'Não foi possível conectar ao servidor. Verifique se o backend Node.js está rodando.',
                confirmButtonColor: '#004aad'
            })
        }
    });
});
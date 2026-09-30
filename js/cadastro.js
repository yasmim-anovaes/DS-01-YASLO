const API_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {

  // --- LÓGICA DE CADASTRO ---
  const formCadastro = document.getElementById('formCadastro') || document.querySelector('form');

  if (formCadastro && window.location.pathname.includes('cadastro.html')) {
    formCadastro.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameInput = formCadastro.querySelector('input[name="name"]') || formCadastro.querySelectorAll('input[type="text"]')[0];
      const emailInput = formCadastro.querySelector('input[type="email"]');
      const passwordInputs = formCadastro.querySelectorAll('input[type="password"]');
      const radioRole = document.querySelector('input[name="tipoUsuario"]:checked');
      const adminCodeInput = document.getElementById('codigoAdm');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const password = passwordInputs.length > 0 ? passwordInputs[0].value.trim() : '';

      if (!name || !email || !password) {
        alert('Por favor, preencha todos os campos obrigatórios (Nome, E-mail e Senha).');
        return;
      }

      const payload = {
        name,
        email,
        password,
        role: radioRole && radioRole.value === 'adm' ? 'admin' : 'user',
        adminCode: adminCodeInput ? adminCodeInput.value.trim() : ''
      };

      try {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
          alert(`Erro do Servidor (${response.status}): ${data.details || data.error || 'Falha no cadastro.'}`);
          return;
        }

        alert('Cadastro efetuado com sucesso!');
        window.location.href = 'login.html';
      } catch (err) {
        alert('Não foi possível conectar ao servidor.');
      }
    }); // Fechamento correto do addEventListener
  } // Fechamento correto do if(formCadastro)

  // --- LÓGICA DE LOGIN ---
  const formLogin = document.getElementById('formLogin');

  if (formLogin && window.location.pathname.includes('login.html')) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();

      const emailInput = formLogin.querySelector('input[type="email"]');
      const passwordInput = formLogin.querySelector('input[type="password"]');

      const payload = {
        email: emailInput ? emailInput.value.trim() : '',
        password: passwordInput ? passwordInput.value.trim() : ''
      };

      try {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
          alert(`Erro: ${data.error || 'Login inválido.'}`);
          return;
        }

        localStorage.setItem('token', data.token);
        if (data.user && data.user.name) {
          localStorage.setItem('userName', data.user.name);
        }

        alert('Login realizado com sucesso!');
        window.location.href = 'index.html';
      } catch (error) {
        alert('Erro de conexão com o servidor de login.');
      }
    });
  }

});
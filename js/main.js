document.addEventListener('DOMContentLoaded', () => {
    const usuarioSalvo = localStorage.getItem('usuarioLogado');
    const elementoSaudacao = document.getElementById('nomeUsuario');
    const btnLogout = document.getElementById('btnLogout');

    if (usuarioSalvo) {
        const usuario = JSON.parse(usuarioSalvo);
        
        if (elementoSaudacao) {
            elementoSaudacao.textContent = `Olá, ${usuario.name || usuario.nome || 'Usuário'}!`;
        }

        if (btnLogout) {
            btnLogout.style.display = 'inline-block';
        }
    } else {
        if (elementoSaudacao) {
            elementoSaudacao.textContent = 'Olá, Visitante!';
        }
    }
});

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}
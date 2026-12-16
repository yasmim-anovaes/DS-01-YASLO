document.addEventListener('DOMContentLoaded', () => {
    const formContato = document.getElementById('formContato');

    if (formContato) {
        formContato.addEventListener('submit', async (e) => {
            e.preventDefault(); // Impede o recarregamento da página

            // Captura os dados preenchidos no formulário
            const nome = document.getElementById('nomeContato').value;
            const emailRemetente = document.getElementById('emailContato').value;
            const mensagemTexto = document.getElementById('mensagemContato').value;

            const btnEnviar = document.getElementById('Enviar');
            btnEnviar.disabled = true;
            btnEnviar.innerText = 'Enviando...';

            try {
                // Envia a requisição para a rota do Node.js no Render
                const response = await fetch('https://ds-01-yaslo.onrender.com/api/enviar-email', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        assunto: `Mensagem de Contato do Site - ${nome}`,
                        usuario: `${nome} (${emailRemetente})`,
                        mensagem: mensagemTexto
                    })
                });

                const resultado = await response.json();

                if (response.ok && resultado.sucesso) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Mensagem Enviada!',
                        text: 'Sua mensagem foi enviada para a equipe YasLo com sucesso.',
                        confirmButtonColor: '#007bff'
                    });
                    formContato.reset(); // Limpa os campos após o envio
                } else {
                    throw new Error(resultado.erro || 'Falha ao enviar e-mail.');
                }
            } catch (error) {
                console.error('Erro ao enviar mensagem:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Erro no envio',
                    text: 'Não foi possível enviar sua mensagem no momento. Tente novamente mais tarde.'
                });
            } finally {
                btnEnviar.disabled = false;
                btnEnviar.innerText = 'Enviar Mensagem';
            }
        });
    }
});

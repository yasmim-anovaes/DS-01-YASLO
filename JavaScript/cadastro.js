const radios = document.querySelectorAll('input[name="tipoUsuario"]');

const verificacaoAdm = document.getElementById("verificacaoAdm");
const formCadastro = document.getElementById("formCadastro");

const confirmarCodigo = document.getElementById("confirmarCodigo");
const codigoAdm = document.getElementById("codigoAdm");

const mensagemCodigo = document.getElementById("mensagemCodigo");

const codigoCorreto = "YASLO2026";


// começa como usuário
verificacaoAdm.style.display = "none";
formCadastro.style.display = "block";


// controla troca entre usuário e adm
radios.forEach(radio => {

    radio.addEventListener("change", () => {


        if(radio.value === "adm" && radio.checked){

            // abre verificação
            verificacaoAdm.style.display = "block";

            // bloqueia cadastro até validar
            formCadastro.style.display = "none";

            // limpa campo
            codigoAdm.value = "";

            // limpa mensagem
            mensagemCodigo.innerHTML = "";

        }


        if(radio.value === "usuario" && radio.checked){

            // esconde ADM
            verificacaoAdm.style.display = "none";

            // libera cadastro normal
            formCadastro.style.display = "block";


            // limpa tudo do ADM
            codigoAdm.value = "";

            mensagemCodigo.innerHTML = "";

        }


    });

});



// verificar código
confirmarCodigo.addEventListener("click", () => {


    if(codigoAdm.value === codigoCorreto){


        mensagemCodigo.innerHTML = "Código aprovado!";


        verificacaoAdm.style.display = "none";

        formCadastro.style.display = "block";


    } else {


        mensagemCodigo.innerHTML = "Código inválido!";

        formCadastro.style.display = "none";

    }


});

const texto = document.getElementById("texto");
const intro = document.getElementById("intro");
const site = document.getElementById("site");
 
function trocarTexto(novoTexto){
    texto.style.opacity = 0;
 
    setTimeout(() => {
        texto.textContent = novoTexto;
        texto.style.opacity = 1;
    }, 500);
}
 
setTimeout(() => {
    trocarTexto("YasLo");
}, 2000);
 
setTimeout(() => {
    trocarTexto("Sua plataforma de gestão financeira");
}, 4000);
 
setTimeout(() => {
    intro.style.opacity = "0";
}, 6500);
 
setTimeout(() => {
    intro.style.display = "none";
 
    site.style.display = "block";
 
    document.body.style.overflow = "auto";
}, 7500);
 
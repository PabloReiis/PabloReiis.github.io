(() => {
'use strict';
const form = document.getElementById('formulario');
if (!form) return;
const previa = document.querySelector('[data-previa]');
const retorno = form.querySelector('[data-retorno]');
const nome = form.elements.nome;
const erro = document.getElementById('erro-nome');
const limpar = (valor) => valor.replace(/\s+/g, ' ').trim();
const pedido = new URLSearchParams(location.search).get('especialidade');
const opcao = [...form.elements.especialidade.options].find((o) => o.dataset.id && o.dataset.id === pedido);
if (opcao) opcao.selected = true;
const mensagem = () => {
const d = new FormData(form);
const quem = limpar(d.get('nome'));
const recado = limpar(d.get('recado'));
return [
`Olá! Vim pelo site da ${form.dataset.clinica}.`,
quem && `Meu nome é ${quem}.`,
`Gostaria de agendar: ${d.get('especialidade') || 'Avaliação geral'}.`,
`Período preferido: ${d.get('periodo').toLowerCase()}.`,
d.get('paciente') === 'Primeira vez' ? 'É a minha primeira vez na clínica.' : 'Já sou paciente.',
recado && `Recado: ${recado}`,
].filter(Boolean).join('\n');
};
const validar = (mostrar) => {
const ok = limpar(nome.value).length >= 2;
if (ok || mostrar) {
erro.hidden = ok;
nome.setAttribute('aria-invalid', String(!ok));
}
return ok;
};
const atualizar = () => { previa.textContent = mensagem(); retorno.textContent = ''; };
form.addEventListener('input', () => { atualizar(); validar(false); });
form.addEventListener('change', atualizar);
form.addEventListener('submit', (e) => {
e.preventDefault();
if (!validar(true)) { nome.focus(); return; }
retorno.textContent = 'Prévia validada. Você pode copiar o texto com dados fictícios.';
});
document.querySelector('[data-copiar]').addEventListener('click', () => {
window.luminaCopiar(mensagem(), retorno);
});
atualizar();
})();

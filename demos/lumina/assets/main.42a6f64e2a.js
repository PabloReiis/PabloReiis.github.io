(() => {
'use strict';
const botao = document.querySelector('.menu-botao');
const menu = document.getElementById('menu');
if (botao && menu) {
const rotulo = botao.querySelector('[data-menu-rotulo]');
const fundo = document.querySelectorAll('main, .rodape, .barra-movel');
const definir = (aberto) => {
botao.setAttribute('aria-expanded', String(aberto));
rotulo.textContent = aberto ? 'Fechar' : 'Menu';
document.body.classList.toggle('menu-aberto', aberto);
fundo.forEach((el) => { el.inert = aberto; });
};
botao.hidden = false;
botao.addEventListener('click', () => definir(botao.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) definir(false); });
document.addEventListener('keydown', (e) => {
if (e.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') { definir(false); botao.focus(); }
});
matchMedia('(min-width: 1100px)').addEventListener('change', () => definir(false));
}
document.querySelectorAll('[data-status]').forEach((el) => {
const dias = el.dataset.dias.split(',').map((d) => d.split('-'));
const partes = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
timeZone: el.dataset.fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).formatToParts(new Date()).map((p) => [p.type, p.value]));
const hoje = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(partes.weekday);
const agora = `${partes.hour}:${partes.minute}`;
const [abre, fecha] = dias[hoje];
const aberto = Boolean(abre) && agora >= abre && agora < fecha;
let texto = `Aberto agora, até ${fecha}`;
if (!aberto) {
const nomes = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
texto = 'Fechado agora';
for (let i = 0; i < 8; i += 1) {
const d = (hoje + i) % 7;
if (!dias[d][0] || (i === 0 && agora >= dias[d][0])) continue;
const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : nomes[d];
texto = `Fechado agora. Abre ${quando} às ${dias[d][0]}`;
break;
}
}
el.textContent = texto;
el.classList.toggle('status--aberto', aberto);
el.hidden = false;
document.querySelectorAll(`tr[data-dia="${hoje}"]`).forEach((tr) => tr.classList.add('hoje'));
});
const indice = document.querySelector('[data-indice]');
if (indice) {
const fotos = indice.querySelectorAll('[data-foto]');
const mostrar = (e) => {
const link = e.target.closest('[data-alvo]');
if (!link) return;
fotos.forEach((f) => f.classList.toggle('ativa', f.dataset.foto === link.dataset.alvo));
};
indice.addEventListener('pointerover', mostrar);
indice.addEventListener('focusin', mostrar);
}
const lupa = document.querySelector('.lupa');
if (lupa && typeof lupa.showModal === 'function') {
const alvo = lupa.querySelector('img');
document.querySelectorAll('[data-ampliar]').forEach((b) => b.addEventListener('click', () => {
const img = b.querySelector('img');
const maior = b.querySelector('source[type="image/webp"]').srcset.split(',').pop().trim().split(' ')[0];
alvo.src = maior;
alvo.alt = img.alt;
lupa.showModal();
}));
lupa.addEventListener('click', (e) => { if (e.target === lupa) lupa.close(); });
} else {
document.querySelectorAll('[data-ampliar]').forEach((b) => { b.disabled = true; });
}
window.luminaCopiar = async (texto, retorno) => {
try {
await navigator.clipboard.writeText(texto);
retorno.textContent = 'Copiado.';
} catch {
retorno.textContent = 'Não foi possível copiar. Selecione o texto e copie manualmente.';
}
};
document.querySelectorAll('[data-copiar-texto]').forEach((b) => b.addEventListener('click', () => {
window.luminaCopiar(b.dataset.copiarTexto, document.querySelector('[data-retorno]'));
}));
})();

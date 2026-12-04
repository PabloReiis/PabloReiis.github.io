// Técnica: terreno de pontos em Canvas 2D com projeção própria (sem biblioteca).
// O dado vira relevo; trocar de cenário interpola as alturas; o ponteiro seleciona o mês.
(() => {
  // Troque estes dados pelos do cliente.
  const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const BASE = [118, 124, 121, 126, 128, 124, 135, 152, 146, 136, 112, 110]; // kWh por kWp, ilustrativo
  const SYSTEMS = { '3 kWp': 3, '5 kWp': 5, '8 kWp': 8 };
  const MAX = Math.max(...BASE) * 8;

  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const out = document.querySelector('output');
  const lossInput = document.querySelector('#loss');
  const lossLabel = document.querySelector('#loss-label');
  const annual = document.querySelector('#annual');
  const rows = document.querySelector('tbody');
  const exportButton = document.querySelector('#csv');
  const format = new Intl.NumberFormat('pt-BR');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let size = '5 kWp';
  let month = 7;
  const heights = BASE.map(() => 0);
  let W = 0; let H = 0; let cols = 0;
  let visible = true; let raf = 0; let frames = 0; let last = 0;

  let loss = 0;
  const value = i => Math.round(BASE[i] * SYSTEMS[size] * (100 - loss) / 100);

  document.querySelector('fieldset').insertAdjacentHTML('beforeend', Object.keys(SYSTEMS)
    .map((k) => `<label><input type="radio" name="s" value="${k}"${k === size ? ' checked' : ''}><span>${k}</span></label>`).join(''));

  function describe() {
    out.innerHTML = `${MONTHS[month]} · sistema de ${size}<strong>${format.format(value(month))} kWh</strong>estimativa ilustrativa`;
  }

  function updateEstimate() {
    describe();
    lossLabel.textContent = `${loss}%`;
    lossInput.setAttribute('aria-valuetext', `${loss} por cento`);
    const total = BASE.reduce((sum, _, i) => sum + value(i), 0);
    annual.textContent = `${format.format(total)} kWh`;
    rows.innerHTML = MONTHS.map((m, i) => `<tr><th scope="row">${m}</th><td>${format.format(value(i))}</td></tr>`).join('');
    wake();
  }

  exportButton.addEventListener('click', () => {
    const csv = ['mes,geracao_kwh,potencia_kwp,perdas_percentual',
      ...MONTHS.map((name, i) => `${name},${value(i)},${SYSTEMS[size]},${loss}`)].join('\r\n') + '\r\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'heliora-projecao.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  exportButton.disabled = false;

  // x: -1..1 (meses), z: 0 (frente) .. 1 (fundo), y: altura.
  function project(x, y, z) {
    const depth = 1 + z * 0.9;
    return [W / 2 + (x * W * 0.47) / depth + (z - 0.5) * W * 0.04, H * 0.2 + (H * 0.68 - y * H * 0.62) / depth, depth];
  }

  function height(u, z, t) {
    const f = u * (MONTHS.length - 1);
    const i = Math.min(Math.floor(f), MONTHS.length - 2);
    const k = f - i;
    const s = k * k * (3 - 2 * k);
    const data = (heights[i] * (1 - s) + heights[i + 1] * s) / MAX;
    const ridge = Math.exp(-(((z - 0.45) / 0.3) ** 2));
    const wave = reduce.matches ? 0 : Math.sin(u * 17 + z * 9 + t * 1.4) * 0.012;
    const near = Math.exp(-(((f - month) / 0.55) ** 2));
    return data * ridge * (0.85 + 0.15 * near) + wave;
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const rows = W < 500 ? 22 : 34;
    for (let r = rows - 1; r >= 0; r -= 1) {
      const z = r / (rows - 1);
      for (let c = 0; c < cols; c += 1) {
        const u = c / (cols - 1);
        const y = height(u, z, t);
        const [px, py, depth] = project(u * 2 - 1, y, z);
        const hot = Math.abs(u * 11 - month) < 0.35;
        const light = Math.min(1, 0.18 + y * 1.5);
        ctx.fillStyle = hot ? `rgba(244,239,228,${Math.min(1, light + 0.35)})` : `rgba(255,${130 + Math.round(y * 130)},46,${light})`;
        const d = (hot ? 3.2 : 2.4) / depth;
        ctx.fillRect(px - d / 2, py - d / 2, d, d);
      }
    }
    ctx.font = `${W < 500 ? 11 : 13}px system-ui`;
    ctx.textAlign = 'center';
    MONTHS.forEach((m, i) => {
      if (W < 420 && i % 2 !== month % 2) return;
      const [px, py] = project((i / 11) * 2 - 1, -0.08, 0);
      ctx.fillStyle = i === month ? '#ffb02e' : 'rgba(244,239,228,.6)';
      ctx.fillText(m, px, py);
    });
    frames += 1;
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min((now - (last || now)) / 1000, 0.05) || 0.016;
    last = now;
    let moving = false;
    heights.forEach((h, i) => {
      const target = value(i);
      heights[i] = reduce.matches ? target : h + (target - h) * (1 - Math.exp(-dt * 6));
      if (Math.abs(target - heights[i]) > 0.5) moving = true;
    });
    draw(now / 1000);
    // Com movimento reduzido o laço para assim que o desenho assenta.
    if (visible && (!reduce.matches || moving)) raf = requestAnimationFrame(tick);
  }
  function wake() { if (ctx && !raf && visible) { last = 0; raf = requestAnimationFrame(tick); } }

  function select(i) { const n = Math.max(0, Math.min(11, i)); if (n !== month) { month = n; describe(); wake(); } }
  function fromPointer(e) {
    if (!W) return; // antes do primeiro redimensionamento não há como projetar
    // Inverte a projeção na linha da crista (z = 0.45).
    const x = e.clientX - canvas.getBoundingClientRect().left;
    const depth = 1 + 0.45 * 0.9;
    const wx = ((x - W / 2 + 0.05 * W * 0.04) * depth) / (W * 0.47);
    select(Math.round(((wx + 1) / 2) * 11));
  }
  canvas.addEventListener('pointermove', fromPointer);
  canvas.addEventListener('pointerdown', fromPointer);
  canvas.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { e.preventDefault(); select(month + step); }
  });
  document.querySelector('fieldset').addEventListener('change', (e) => {
    size = e.target.value;
    updateEstimate();
  });
  lossInput.addEventListener('input', () => {
    loss = lossInput.valueAsNumber;
    updateEstimate();
  });

  new ResizeObserver(() => {
    if (!ctx) return;
    const dpr = Math.min(devicePixelRatio, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.max(48, Math.min(120, Math.round(W / 8)));
    draw(performance.now() / 1000);
    wake();
  }).observe(canvas);
  // Fora da tela não gasta CPU.
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; } }).observe(canvas);
  reduce.addEventListener('change', wake);
  updateEstimate();
  window.__lab = { get frames() { return frames; }, get month() { return month; }, draw: () => ctx && draw(1) };
})();

// O mesmo número aparece com o ícone do WhatsApp na fachada da clínica.
const WHATS = '5547992121165';
const form = document.getElementById('agendar');

const campos = [form.assunto, form.dia, form.periodo];
function atualizarLink() {
  const [assunto, dia, periodo] = campos.map((c) => c.value);
  const texto = `Olá! Vim pelo site e quero falar sobre ${assunto}, de preferência ${dia}, ${periodo}.`;
  document.getElementById('enviar').href = `https://wa.me/${WHATS}?text=${encodeURIComponent(texto)}`;
}
form.addEventListener('change', atualizarLink);
form.addEventListener('submit', (e) => e.preventDefault());
atualizarLink();

// No visualizador do claude.ai, mantém as escolhas quando sai uma versão nova.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ v: campos.map((c) => c.value) }));
hot?.ready?.((d) => { d?.v?.forEach((v, i) => { campos[i].value = v; }); atualizarLink(); });

// "Perguntar sobre..." já deixa o assunto escolhido na frase de agendamento.
document.querySelectorAll('[data-assunto]').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    form.assunto.value = a.dataset.assunto;
    atualizarLink();
    form.scrollIntoView({ block: 'center' });
    form.assunto.focus({ preventScroll: true });
  })
);

// Aberto agora? Sempre no horário de Blumenau.
const p = Object.fromEntries(
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value])
);
const aberto = !['Sat', 'Sun'].includes(p.weekday) && +p.hour >= 13 && +p.hour < 19;
document.getElementById('aberto').textContent = aberto ? 'Aberta agora' : 'Fechada agora. Deixe sua mensagem no WhatsApp.';

// A onda da recepção. Divide a abertura em "o que você vê" e "o que você não vê".
const cena = document.querySelector('.cena');
const agua = cena.querySelector('.agua');
const onda = cena.querySelector('.onda');
const simbolo = cena.querySelector('.simbolo');
const dentro = cena.querySelector('.s-dentro');
const texto = onda.querySelector('textPath');
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LARGA = [[0, 0.67], [0.13, 0.6], [0.28, 0.71], [0.43, 0.83], [0.57, 0.63], [0.7, 0.4], [0.85, 0.325], [1, 0.4]];
const ESTREITA = [[0, 14], [0.24, -16], [0.52, 8], [0.78, 24], [1, 2]];
let amp = parado ? 1 : 0.25, nivel = 0, alvoNivel = 0, quadro;

function curva(pts) {
  let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] ?? c;
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}
function desenhar() {
  const W = cena.clientWidth, H = cena.clientHeight, s = simbolo.getBoundingClientRect(), c = cena.getBoundingClientRect();
  const x0 = s.left - c.left, y0 = s.top - c.top, celular = innerWidth <= 820;
  const pts = celular
    ? ESTREITA.map(([x, y]) => [x * W, y0 + s.height + 44 + y * amp])
    : LARGA.map(([x, y]) => [x * W, (0.56 + (y - 0.56) * amp) * H + nivel]);
  const linha = curva(pts);
  const area = (dx, dy) => `path("${curva(pts.map(([x, y]) => [x - dx, y - dy]))}L${W - dx} ${H - dy}L${-dx} ${H - dy}Z")`;
  onda.setAttribute('viewBox', `0 0 ${W} ${H}`);
  onda.querySelectorAll('path').forEach((p) => p.setAttribute('d', linha));
  texto.setAttribute('startOffset', celular ? 20 : Math.max(34, Math.min(90, W * 0.058)));
  agua.style.clipPath = area(0, 0);
  dentro.style.clipPath = area(x0, y0);
}
function animar() {
  amp += (1 - amp) * 0.07;
  nivel += (alvoNivel - nivel) * 0.08;
  const fim = 1 - amp < 0.002 && Math.abs(alvoNivel - nivel) < 0.2;
  if (fim) { amp = 1; nivel = alvoNivel; }
  desenhar();
  quadro = fim ? 0 : requestAnimationFrame(animar);
}
const mover = (v) => { if (parado) return; alvoNivel = v; quadro ||= requestAnimationFrame(animar); };
desenhar();
mover(0);
new ResizeObserver(desenhar).observe(cena);
document.fonts?.ready.then(desenhar);
if (matchMedia('(hover: hover)').matches) {
  cena.querySelectorAll('.frase').forEach((f) => {
    f.addEventListener('pointerenter', () => mover(f.classList.contains('frase-ve') ? 20 : -20));
    f.addEventListener('pointerleave', () => mover(0));
  });
}

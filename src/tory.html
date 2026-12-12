const button = document.querySelector('#react');
const result = document.querySelector('#result');
const lights = [...document.querySelectorAll('.lights i')];
let timers = [], goAt = 0, running = false, best = 0;
const bestEl = document.querySelector('#best');
function showBest() { if (best) bestEl.textContent = `Rekord: ${best} ms`; }
try { best = Number(localStorage.getItem('gt3-best')) || 0; } catch {}
showBest();

function reset(message) {
  timers.forEach(clearTimeout);
  timers = [];
  running = false;
  goAt = 0;
  lights.forEach(l => l.classList.remove('on'));
  button.textContent = 'Jeszcze raz';
  result.textContent = message;
}

button.addEventListener('click', () => {
  if (running) {
    if (!goAt) return reset('Falstart! Poczekaj, aż światła zgasną.');
    const ms = Math.round(performance.now() - goAt);
    if (!best || ms < best) {
      best = ms;
      try { localStorage.setItem('gt3-best', ms); } catch {}
      showBest();
    }
    return reset(`${ms} ms`);
  }
  running = true;
  button.textContent = 'Start!';
  result.textContent = 'Czekaj…';
  lights.forEach((l, i) => timers.push(setTimeout(() => l.classList.add('on'), (i + 1) * 800)));
  timers.push(setTimeout(() => {
    lights.forEach(l => l.classList.remove('on'));
    goAt = performance.now();
  }, 4800 + Math.random() * 2000));
});

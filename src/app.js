const button = document.querySelector('#react');
const result = document.querySelector('#result');
const lights = [...document.querySelectorAll('.lights i')];
let timers = [], goAt = 0, running = false;

function reset(message) {
  timers.forEach(clearTimeout);
  timers = [];
  running = false;
  goAt = 0;
  lights.forEach(l => l.classList.remove('on'));
  button.textContent = 'Spróbuj jeszcze raz';
  result.textContent = message;
}

button.addEventListener('click', () => {
  if (running) {
    if (!goAt) return reset('Falstart! Poczekaj, aż światła zgasną.');
    return reset(`Twój czas reakcji: ${Math.round(performance.now() - goAt)} ms`);
  }
  running = true;
  button.textContent = 'START!';
  result.textContent = 'Czekaj…';
  lights.forEach((l, i) => timers.push(setTimeout(() => l.classList.add('on'), (i + 1) * 800)));
  timers.push(setTimeout(() => {
    lights.forEach(l => l.classList.remove('on'));
    goAt = performance.now();
  }, 4800 + Math.random() * 2000));
});

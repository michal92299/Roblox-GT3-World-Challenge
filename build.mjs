import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';

const config = JSON.parse(await readFile('site.config.json', 'utf8'));
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function button(url, label, fallback, cls = '') {
  if (!url) return fallback ? `<span class="btn ${cls}" aria-disabled="true">${fallback}</span>` : '';
  if (!url.startsWith('https://')) throw new Error(`Link musi zaczynać się od https:// : ${url}`);
  return `<a class="btn ${cls}" href="${esc(url)}" rel="noopener">${label}</a>`;
}

const longest = Math.max(...config.tracks.map(t => parseFloat(String(t.km).replace(',', '.'))));

const values = {
  title: esc(config.title),
  tagline: esc(config.tagline),
  year: new Date().getFullYear(),
  playButton: button(config.robloxUrl, 'Zagraj w Roblox', 'Link do gry wkrótce', 'primary'),
  discordButton: button(config.discordUrl, 'Dołącz na Discord'),
  tracks: config.tracks.map(t => `<li style="--len:${parseFloat(String(t.km).replace(',', '.')) / longest}"><strong>${esc(t.name)}</strong><b>${esc(t.km)} km</b><span>${esc(t.country)}. ${esc(t.note)}</span></li>`).join(''),
  classes: config.classes.map(c => `<div data-class="${esc(c.name.toLowerCase())}"><dt>${esc(c.name)}</dt><dd>${esc(c.note)}</dd></div>`).join(''),
};

const template = await readFile('src/template.html', 'utf8');
const html = template.replace(/{{(\w+)}}/g, (_, key) => {
  if (!(key in values)) throw new Error(`Brak wartości dla {{${key}}}`);
  return values[key];
});

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await writeFile('dist/index.html', html);
for (const file of ['styles.css', 'app.js']) await copyFile(`src/${file}`, `dist/${file}`);
console.log('Zbudowano stronę w dist/');

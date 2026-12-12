import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';

const config = JSON.parse(await readFile('site.config.json', 'utf8'));
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function button(url, label, fallback, cls = '') {
  if (!url) return fallback ? `<span class="btn ${cls}" aria-disabled="true">${fallback}</span>` : '';
  if (!url.startsWith('https://')) throw new Error(`Link musi zaczynać się od https:// : ${url}`);
  return `<a class="btn ${cls}" href="${esc(url)}" rel="noopener">${label}</a>`;
}

const values = {
  title: esc(config.title),
  tagline: esc(config.tagline),
  year: new Date().getFullYear(),
  playButton: button(config.robloxUrl, 'Zagraj w Roblox', 'Link do gry wkrótce', 'primary'),
  discordButton: button(config.discordUrl, 'Dołącz na Discord'),
  tracks: config.tracks.map(t => `<li><h2>${esc(t.name)}</h2><b>${esc(t.country)}</b><p>${esc(t.note)}</p></li>`).join(''),
};

async function render(name) {
  const template = await readFile(`src/${name}`, 'utf8');
  return template.replace(/{{(\w+)}}/g, (_, key) => {
    if (!(key in values)) throw new Error(`Brak wartości dla {{${key}}}`);
    return values[key];
  });
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await writeFile('dist/index.html', await render('template.html'));
await writeFile('dist/tory.html', await render('tory.html'));
await copyFile('src/styles.css', 'dist/styles.css');
console.log('Zbudowano stronę w dist/');

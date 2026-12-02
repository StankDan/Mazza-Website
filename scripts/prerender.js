/**
 * Pre-rendering: posle `react-scripts build` otvara svaku stranicu iz
 * src/routes.ts u headless Chrome-u i snima gotov HTML (tekst, naslov, opis,
 * canonical, JSON-LD i stilove) u build/<adresa>.html.
 *
 * Tako i botovi koji ne izvrsavaju JavaScript (GPTBot, ClaudeBot,
 * PerplexityBot...) vide ceo sadrzaj stranice. Posetiocu se stranica
 * prikazuje odmah, a React zatim preuzima kao i do sada.
 *
 * Pokrece se automatski pri `npm run build`.
 */

const fs = require('fs');
const http = require('http');
const path = require('path');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const BUILD = path.join(ROOT, 'build');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.pdf': 'application/pdf',
};

function readObjectLiteral(source, marker) {
  const start = source.indexOf(marker);
  if (start === -1) throw new Error(`Nije pronadjeno: ${marker}`);
  const open = source.indexOf('{', source.indexOf('=', start));
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        // eslint-disable-next-line no-eval
        return eval(`(${source.slice(open, i + 1)})`);
      }
    }
  }
  throw new Error(`Nije zatvoren objekat: ${marker}`);
}

const routesSource = fs.readFileSync(path.join(ROOT, 'src', 'routes.ts'), 'utf8');
const pages = readObjectLiteral(routesSource, 'export const PAGES');

function pathFor(key) {
  const segments = [];
  let current = key;
  while (current) {
    const page = pages[current];
    if (!page) break;
    if (page.slug) segments.unshift(page.slug);
    current = page.parent;
  }
  return `/${segments.join('/')}`;
}

/** Adresa stranice -> fajl u build folderu: / -> index.html, /upis -> upis.html */
function outputFileFor(url) {
  return url === '/' ? 'index.html' : `${url.slice(1)}.html`;
}

// Prazna ljuska aplikacije - sluzi lokalnom serveru za sve adrese, jer se
// build/index.html u toku rada prepisuje snimkom pocetne strane.
const shell = fs.readFileSync(path.join(BUILD, 'index.html'));

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    const file = path.join(BUILD, urlPath);
    if (file.startsWith(BUILD) && path.extname(file) && fs.existsSync(file)) {
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME['.html'] });
    res.end(shell);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function snapshot(browser, origin, url) {
  const page = await browser.newPage();
  // Znak aplikaciji da je pre-rendering: uvodni ekran ostaje (posetilac ga vidi
  // odmah, pre JavaScript-a), ali se ne zatvara sam dok se stranica snima.
  await page.evaluateOnNewDocument(() => {
    window.__PRERENDER__ = true;
  });
  await page.goto(`${origin}${url}`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForSelector('main h1', { timeout: 30000 });

  const html = await page.evaluate(() => {
    // Rezervni tekst za pregledace bez JavaScript-a vise nije potreban (stranica
    // ga sada ima celog), a dupli <h1> bi zbunio pretrazivace.
    document.querySelectorAll('noscript').forEach((node) => node.remove());

    // MUI (emotion) u produkciji ubacuje CSS pravila direktno u CSSOM, pa su
    // <style> oznake prazne - upisujemo pravila u njih da bi snimak imao izgled.
    document.querySelectorAll('style[data-emotion]').forEach((style) => {
      if (!style.sheet || style.textContent) return;
      style.textContent = Array.from(style.sheet.cssRules)
        .map((rule) => rule.cssText)
        .join('');
    });
    return `<!DOCTYPE html>${document.documentElement.outerHTML}`;
  });

  await page.close();
  return html;
}

async function main() {
  const server = await startServer();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });

  const targets = Object.keys(pages).map((key) => ({ url: pathFor(key), file: outputFileFor(pathFor(key)) }));
  // Nepostojeca adresa daje 404 stranicu - hosting je vraca za svaku nepoznatu adresu.
  targets.push({ url: '/stranica-ne-postoji-404', file: '404.html' });

  try {
    for (const target of targets) {
      const html = await snapshot(browser, origin, target.url);
      const out = path.join(BUILD, target.file);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, html, 'utf8');
    }
  } finally {
    await browser.close();
    server.close();
  }

  process.stdout.write(`prerender: ${targets.length} stranica\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});

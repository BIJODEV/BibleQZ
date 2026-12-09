const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');

const PORT = 45123;
const BUILD_DIR = path.join(__dirname, '..', 'build');

// '/' goes last: until it is written, index.html is still the empty app shell that `serve -s` falls back to.
const ROUTES = [
  { path: '/games', outputFile: path.join('games', 'index.html') },
  { path: '/contact', outputFile: path.join('contact', 'index.html') },
  { path: '/', outputFile: 'index.html' },
];

// Every route that is not prerendered (/create, /quiz, /results, ...) is served this empty shell
// (see the rewrite in firebase.json), so it never briefly shows the prerendered home page.
const SHELL_FILE = 'app.html';

function startServer() {
  return new Promise((resolve, reject) => {
    const serveBin = path.join(__dirname, '..', 'node_modules', '.bin', 'serve');
    const server = spawn(serveBin, ['-s', BUILD_DIR, '-l', String(PORT)], {
      stdio: 'pipe',
    });

    let resolved = false;
    const onData = (data) => {
      if (!resolved && data.toString().includes('Accepting connections')) {
        resolved = true;
        server.stdout.off('data', onData);
        resolve(server);
      }
    };

    server.stdout.on('data', onData);
    server.on('error', reject);

    // Fallback in case the banner text differs across `serve` versions.
    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolve(server);
      }
    }, 3000);
  });
}

async function prerenderRoute(browser, route) {
  const page = await browser.newPage();
  const url = `http://localhost:${PORT}${route.path}`;

  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector('h1', { timeout: 10000 });

  const html = await page.evaluate(() => {
    // React renders "Hello {name}" as two text nodes, but serialised HTML merges them into one, and
    // hydration then fails (React error #418). Mark each boundary the way React's own server
    // rendering does, with an empty <!-- --> comment, so the text comes back as separate nodes.
    const root = document.getElementById('root');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const boundaries = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.previousSibling && node.previousSibling.nodeType === Node.TEXT_NODE) boundaries.push(node);
    }
    boundaries.forEach((node) => node.parentNode.insertBefore(document.createComment(' '), node));
    return document.documentElement.outerHTML;
  });
  const outputPath = path.join(BUILD_DIR, route.outputFile);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `<!DOCTYPE html>\n${html}`);

  await page.close();
  console.log(`Prerendered ${route.path} -> ${route.outputFile}`);
}

async function main() {
  fs.copyFileSync(path.join(BUILD_DIR, 'index.html'), path.join(BUILD_DIR, SHELL_FILE));
  console.log(`Saved the app shell -> ${SHELL_FILE}`);

  const server = await startServer();
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    for (const route of ROUTES) {
      await prerenderRoute(browser, route);
    }
  } finally {
    await browser.close();
    server.kill();
  }
}

main().catch((error) => {
  console.error('Prerender failed:', error);
  process.exit(1);
});

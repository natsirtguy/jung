// Serves the Dream and opens it in a headless browser, as a phone with a touch screen. Frames are drawn by hand, because software GL is slow.
import {createRequire} from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.join(import.meta.dirname, '..'), lib = process.env.THREE_DIR || path.join(root, 'node_modules/three');
export const phone = (process.env.SCREEN ?? '390x844').split('x').map(Number); // SCREEN=360x640 tries a smaller phone
let chromium; try { ({chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; console.error('Playwright is missing. Run: npm install --no-save playwright && npx playwright install chromium'); process.exit(1); }
export {chromium};
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'};
export async function open(at = '', [width, height] = phone) {
  const server = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/^\/$/, '/index.html')); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, {'content-type': types[path.extname(f)] ?? 'text/plain'}).end(fs.readFileSync(f)); }).listen(0);
  const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']}), page = await browser.newPage({viewport: {width, height}, hasTouch: true, isMobile: true}), errors = [];
  page.on('pageerror', e => errors.push(`${e.message}\n${e.stack}`)); page.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errors.push(m.text().slice(0, 900)));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.180.0/**', r => r.fulfill({contentType: 'text/javascript', path: lib + new URL(r.request().url()).pathname.split('three@0.180.0')[1]}));
  await page.route('https://fonts.googleapis.com/**', r => r.abort());
  await page.addInitScript(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 1e9); });
  await page.goto(`http://localhost:${server.address().port}/?at=${at}`);
  for (const end = Date.now() + 60000; !await page.evaluate(() => !!window.dream); await page.waitForTimeout(100)) if (errors.length || Date.now() > end) { await browser.close(); server.close(); throw new Error('The Dream did not start:\n' + errors.join('\n')); }
  return {page, errors, close: async () => { await browser.close(); server.close(); }};
}

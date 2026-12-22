// Screenshots one viewpoint with captions and buttons showing: node tools/ui.mjs OUT.png 390x844 kitchen/entry
import {open} from './stage.mjs'; const [out, size, id] = process.argv.slice(2), [w, h] = size.split('x').map(Number), {page, close} = await open(w, h);
await page.locator('#enter').click(); await page.evaluate(id => { dream.go(id); dream.paint(1); }, id); await page.addStyleTag({content: '#ghost,#title{display:none}'}); await page.waitForTimeout(2200); await page.screenshot({path: out}); await close();

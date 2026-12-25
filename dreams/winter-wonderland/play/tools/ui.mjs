// Screenshots one viewpoint with its caption, arrows and corner buttons showing: node tools/ui.mjs OUT.png kitchen/entry [hint]
import {open} from './stage.mjs'; const [out, id, extra] = process.argv.slice(2), {page, close} = await open(id);
await page.locator('#enter').click(); await page.evaluate(() => dream.paint(1)); await page.addStyleTag({content: '#ghost,#title{display:none}#edges button{opacity:.9!important}'}); if (extra === 'hint') await page.locator('#hint').click(); await page.waitForTimeout(1900); await page.screenshot({path: out}); await close();

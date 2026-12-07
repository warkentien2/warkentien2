import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const portfolioOnly = process.argv.includes('--portfolio');
const temporary = await mkdtemp(path.join(tmpdir(), 'portfolio-dev-'));
await mkdir(path.join(temporary, 'input'));
await writeFile(path.join(temporary, 'input/day-0.txt'), 'Sample Person\nENGINEER\nsample@example.test\n\nSynthetic summary.\n\nCORE EXPERTISE\n\nPROFESSIONAL EXPERIENCE\n\nExample Company\nEngineer | 2020 - Present\n\n• Built a synthetic interface.\n\nEDUCATION & SELECTED TRAINING\nSynthetic degree\n');
const freePort = () => new Promise((resolve, reject) => { const s=net.createServer(); s.once('error',reject); s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port));}); });
const ports = []; while (ports.length < 4) { const candidate=await freePort(); if (!ports.includes(candidate)) ports.push(candidate); }
const [port,legacyPort,webPort,resumePort]=ports;
const base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['scripts/dev/start.mjs', ...(portfolioOnly ? ['--portfolio'] : [])],{env:{...process.env,DEV_PORT:String(port),DEV_LEGACY_PORT:String(legacyPort),DEV_WEB_PORT:String(webPort),DEV_RESUME_PORT:String(resumePort),RESUME_DATA_DIR:temporary},stdio:['ignore','pipe','pipe']});
let logs=''; server.stdout.on('data',data=>{logs+=data}); server.stderr.on('data',data=>{logs+=data});
let browser;
try {
  const deadline=Date.now()+90000;
  while (true) { try { const response=await fetch(`${base}/`); if(response.ok) break; } catch {} if(server.exitCode!==null || Date.now()>deadline) throw Error(`Development server did not start: ${logs}`); await new Promise(resolve=>setTimeout(resolve,250)); }
  browser=await chromium.launch({headless:true, ...(process.env.PORTFOLIO_CHROMIUM_EXECUTABLE ? {executablePath:process.env.PORTFOLIO_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']} : {})});
  const evidence=process.env.DEV_EVIDENCE_DIR;
  if (evidence) await mkdir(evidence,{recursive:true});
  const context=await browser.newContext({viewport:{width:1280,height:720}, ...(evidence?{recordVideo:{dir:evidence}}:{})});
  if(evidence) await context.tracing.start({screenshots:true,snapshots:true});
  const page=await context.newPage(); page.setDefaultTimeout(30000);
  const expected=[['/','h1',''],['/2019/','h1','Philip'],['/projects/','h2','Motion Expert'],['/pt-BR/','h1',''], ...(!portfolioOnly ? [['/resume','h1','Sample Person']] : [])];
  const signatures=[];
  for (const [route,selector,text] of expected) {
    const response=await page.goto(base+route); assert.equal(response.status(),200,route);
    await page.locator(selector).first().waitFor();
    if(text) assert.ok((await page.locator(selector).first().textContent()).includes(text),route);
    signatures.push((await page.locator('body').innerText()).slice(0,250));
    await page.locator('#portfolio-dev-switcher').waitFor();
  }
  assert.equal(new Set(signatures).size,expected.length,'Each primary page renders distinct content');
  await page.goto(base+'/'); await page.getByRole('navigation',{name:'Home',exact:true}).getByRole('link',{name:'Work',exact:true}).click(); await page.waitForURL(base+'/#selected-work'); await page.locator('#selected-work').waitFor(); await page.locator('#portfolio-dev-switcher').waitFor();
  for (const locale of ['en','pt-BR']) for (const suffix of ['about/','work/','journal/','workbench/','work/design-systems/','work/frontend-performance/','work/data-visualization/','work/creative-engineering/']) {
    const route=`/${locale}/${suffix}`; const response=await page.goto(base+route); assert.equal(response.status(),200,route); await page.locator('h1').first().waitFor(); assert.equal(await page.locator('html').getAttribute('lang'),locale);
  }
  for(let i=1;i<=27;i++){for(const type of ['studies/'+i, 'banners/300x250_v'+i]){const response=await page.request.get(`${base}/projects/${type}/`);assert.equal(response.status(),200,type);}}
  await page.goto(base+'/');
  const menu=page.locator('#portfolio-dev-switcher'); await menu.getByText('Dev pages').click();
  if(evidence) await page.screenshot({path:path.join(evidence,'dev-menu.png')});
  await menu.getByRole('link',{name:'Original projects'}).click(); await page.waitForURL('**/projects/'); assert.ok((await page.locator('h2').first().innerText()).includes('Motion Expert'));
  await page.locator('#portfolio-dev-switcher').getByText('Dev pages').click(); await page.locator('#portfolio-dev-switcher').getByRole('link',{name:'Application link · /me'}).click(); await page.waitForURL(base+'/');
  await page.locator('#portfolio-dev-switcher').getByText('Dev pages').click(); await page.locator('#portfolio-dev-switcher').getByText('English', {exact:true}).click(); await page.locator('#portfolio-dev-switcher').getByRole('link',{name:'Workbench'}).first().click(); await page.waitForURL('**/en/workbench/');
  await page.locator('#portfolio-dev-switcher').getByText('Dev pages').click(); await page.keyboard.press('Escape'); assert.equal(await page.locator('#portfolio-dev-switcher').locator('details').first().evaluate(el=>el.open),false);
  await page.setViewportSize({width:375,height:812}); await page.locator('#portfolio-dev-switcher').getByText('Dev pages').click(); if(evidence) await page.screenshot({path:path.join(evidence,'dev-menu-mobile.png')});
  if (!portfolioOnly) {
  assert.ok(await page.locator('#portfolio-dev-switcher').getByRole('link',{name:'Résumé & audit'}).isVisible()); await page.locator('#portfolio-dev-switcher').getByRole('link',{name:'Résumé & audit'}).click(); await page.waitForURL('**/resume'); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); await page.locator('#answer').fill('Synthetic local draft'); await page.getByRole('button',{name:'Save and close'}).click(); await page.reload(); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); assert.equal(await page.locator('#answer').inputValue(),'Synthetic local draft');
  assert.equal((await page.request.get(base+'/api/state',{headers:{origin:'https://example.test'}})).status(),403);
  } else {
    assert.equal(await page.getByRole('link',{name:'Résumé & audit'}).count(),0);
    assert.equal((await page.request.get(base+'/resume')).status(),404);
    assert.equal((await page.request.get(base+'/api/state')).status(),404);
  }
  for (const [oldPath,destination] of [['/me','/'],['/me/','/'],['/2026/','/'],['/2026/en/','/'],['/2026/pt-BR/','/pt-BR/'],['/2026/en/work/','/en/work/']]) {
    await page.goto(base+oldPath); await page.waitForURL(base+destination);
    await page.locator('#portfolio-dev-switcher').waitFor();
  }
  if(evidence) await context.tracing.stop({path:path.join(evidence,'dev-story-trace.zip')});
  await context.close();
  console.log(portfolioOnly ? 'Portfolio-only development routes, archive, compatibility and private-editor isolation passed.' : 'Unified development routes, archive, compatibility, navigation, and private draft passed.');
} finally {
  await browser?.close(); server.kill('SIGTERM');
  await new Promise(resolve=>{if(server.exitCode!==null) return resolve();server.once('exit',resolve);setTimeout(resolve,3000).unref();});
  await rm(temporary,{recursive:true,force:true});
}

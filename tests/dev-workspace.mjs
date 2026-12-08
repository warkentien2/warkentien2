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
const ports = []; while (ports.length < 5) { const candidate=await freePort(); if (!ports.includes(candidate)) ports.push(candidate); }
const [port,legacyPort,webPort,resumePort,previewPort]=ports;
const base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['scripts/dev/start.mjs', ...(portfolioOnly ? ['--portfolio'] : [])],{env:{...process.env,DEV_PORT:String(port),DEV_LEGACY_PORT:String(legacyPort),DEV_WEB_PORT:String(webPort),DEV_RESUME_PORT:String(resumePort),RESUME_DATA_DIR:temporary},stdio:['ignore','pipe','pipe']});
let logs=''; server.stdout.on('data',data=>{logs+=data}); server.stderr.on('data',data=>{logs+=data});
let preview;
let browser;
try {
  const deadline=Date.now()+90000;
  while (true) { try { const response=await fetch(`${base}/`); await response.body?.cancel(); if(response.ok && logs.includes('Portfolio development ready')) break; } catch {} if(server.exitCode!==null || Date.now()>deadline) throw Error(`Development server did not start: ${logs}`); await new Promise(resolve=>setTimeout(resolve,250)); }
  assert.ok(logs.includes(`Current portfolio: ${base}/`), 'Startup advertises the combined origin only after it is ready');
  for (const internalPort of [legacyPort,webPort,resumePort]) {
    assert.ok(!logs.includes(`http://127.0.0.1:${internalPort}`), 'Internal app URLs are not advertised as previews');
  }
  browser=await chromium.launch({headless:true, ...(process.env.PORTFOLIO_CHROMIUM_EXECUTABLE ? {executablePath:process.env.PORTFOLIO_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']} : {})});
  const evidence=process.env.DEV_EVIDENCE_DIR;
  if (evidence) await mkdir(evidence,{recursive:true});
  const context=await browser.newContext({viewport:{width:1280,height:720}, ...(evidence?{recordVideo:{dir:evidence}}:{})});
  if(evidence) await context.tracing.start({screenshots:true,snapshots:true});
  const page=await context.newPage(); page.setDefaultTimeout(30000);
  // The Safari workaround is limited to the production export, not dev.
  const safari = await browser.newContext({userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'});
  const safariPage = await safari.newPage();
  await safariPage.goto(base+'/');
  await safariPage.locator('.hero-specimen [data-creature="tarantula"]').waitFor({ state: 'visible' });
  await safari.close();

  // Reproduce the misleading Vite entry from the old startup output. A direct
  // visit must reach the canonical site, preserving its path and search.
  await page.goto(`http://127.0.0.1:${legacyPort}/?entry=legacy#selected-work`);
  await page.waitForURL(base+'/?entry=legacy#selected-work');
  await page.locator('h1').waitFor({ state: 'visible' });
  assert.match(await page.locator('h1').innerText(), /COMPLEX UI/);
  if(evidence) await page.screenshot({path:path.join(evidence,'dev-canonical-entry.png')});
  await page.goto(`http://127.0.0.1:${legacyPort}/2019/`);
  await page.waitForURL(base+'/2019/');
  await page.getByRole('link',{name:'Visit the current portfolio'}).click();
  await page.waitForURL(base+'/');
  await page.locator('h1').waitFor({ state: 'visible' });
  assert.match(await page.locator('h1').innerText(), /COMPLEX UI/);
  if(evidence) await page.screenshot({path:path.join(evidence,'dev-archive-return.png')});
  const expected=[['/','h1','COMPLEX UI'],['/2019/','h1','Philip'],['/projects/','h2','Motion Expert'],['/pt-BR/','h1',''], ...(!portfolioOnly ? [['/resume','h1','Sample Person']] : [])];
  const signatures=[];
  for (const [route,selector,text] of expected) {
    const response=await page.goto(base+route); assert.equal(response.status(),200,route);
    await page.locator(selector).first().waitFor();
    if(text) assert.ok((await page.locator(selector).first().textContent()).includes(text),route);
    if(route==='/') await page.locator('[data-creature="tarantula"]').frameLocator('iframe').locator('.tarantula').waitFor();
    signatures.push((await page.locator('body').innerText()).slice(0,250));
    await page.locator('#portfolio-dev-switcher').waitFor();
  }
  assert.equal(new Set(signatures).size,expected.length,'Each primary page renders distinct content');
  await page.goto(base+'/'); await page.getByRole('navigation',{name:'Home',exact:true}).getByRole('link',{name:'Work',exact:true}).click(); await page.waitForURL(base+'/#selected-work'); await page.locator('#selected-work').waitFor(); await page.locator('#portfolio-dev-switcher').waitFor();
  for (const locale of ['en','pt-BR']) for (const suffix of ['about/','work/','journal/','workbench/','work/design-systems/','work/frontend-performance/','work/data-visualization/','work/creative-engineering/']) {
    const route=`/${locale}/${suffix}`; const response=await page.goto(base+route); assert.equal(response.status(),200,route); await page.locator('h1').first().waitFor(); assert.equal(await page.locator('html').getAttribute('lang'),locale);
  }
  for(let i=1;i<=27;i++){for(const type of ['studies/'+i, 'banners/300x250_v'+i]){
    const response=await page.request.get(`${base}/projects/${type}/`);
    assert.equal(response.status(),200,type);
    if(i===1) assert.match(await response.text(),/<title>An HTML banner<\/title>/, 'A study URL returns its own HTML, not the archive fallback');
  }}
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
  if (portfolioOnly) {
    // Compare browser outcomes against the exact assembled artifact used by
    // deployment, not against a second hand-written development route table.
    const productionBase=`http://127.0.0.1:${previewPort}`;
    preview=spawn(process.execPath,['scripts/preview.mjs'],{env:{...process.env,PORTFOLIO_PORT:String(previewPort)},stdio:['ignore','pipe','pipe']});
    let previewLogs=''; preview.stdout.on('data',data=>{previewLogs+=data}); preview.stderr.on('data',data=>{previewLogs+=data});
    const previewDeadline=Date.now()+10000;
    while (true) {
      try { const response=await fetch(productionBase); await response.body?.cancel(); if(response.ok) break; } catch {}
      if(preview.exitCode!==null || Date.now()>previewDeadline) throw Error(`Built preview did not start: ${previewLogs}`);
      await new Promise(resolve=>setTimeout(resolve,100));
    }
    const comparisons=[];
    for (const [route,destination] of [
      ['/','/'], ['/2019','/2019/'], ['/2019/','/2019/'], ['/projects','/projects/'], ['/projects/','/projects/'],
      ['/me?source=application#contact','/?source=application#contact'], ['/me/?source=application#selected-work','/?source=application#selected-work'],
      ['/legacy/','/2019/'], ['/pt-BR/','/pt-BR/'], ['/en/work/design-systems/','/en/work/design-systems/'],
      ['/2026/en/','/'], ['/2026/pt-BR/','/pt-BR/'], ['/2026/en/work/design-systems/','/en/work/design-systems/'],
    ]) {
      const inspect=async origin=>{
        await page.goto(origin+route);
        await page.waitForURL(origin+destination);
        await page.getByRole('heading').first().waitFor();
        const url=new URL(page.url());
        return {path:url.pathname+url.search+url.hash,lang:await page.locator('html').getAttribute('lang'),heading:(await page.getByRole('heading').first().innerText()).replace(/\s+/g,' ').trim()};
      };
      const development=await inspect(base);
      const production=await inspect(productionBase);
      assert.deepEqual(development,production,`Development and built route outcomes: ${route}`);
      comparisons.push({route,development,production});
    }
    for (const route of ['/missing-preview-page/','/2019/missing-page/','/projects/missing-page/','/projects/studies/999/']) {
      const development=(await page.request.get(base+route)).status();
      const production=(await page.request.get(productionBase+route)).status();
      assert.equal(development,404,`Development must not serve the archive for ${route}`);
      assert.equal(production,404,`Built site must return 404 for ${route}`);
      comparisons.push({route,development,production});
    }
    await page.goto(productionBase+'/2019/');
    await page.getByRole('link',{name:'Visit the current portfolio'}).click();
    await page.waitForURL(productionBase+'/');
    await page.locator('h1').waitFor({ state: 'visible' });
    assert.match(await page.locator('h1').innerText(),/COMPLEX UI/);
    if(evidence) {
      await page.screenshot({path:path.join(evidence,'built-archive-return.png')});
      await writeFile(path.join(evidence,'route-parity.json'),JSON.stringify(comparisons,null,2));
      await writeFile(path.join(evidence,'startup.log'),logs);
    }
    console.log(`${comparisons.length} development / production route comparisons passed, including missing-page 404s and archive return navigation.`);
  }
  if(evidence) await context.tracing.stop({path:path.join(evidence,'dev-story-trace.zip')});
  await context.close();
  console.log(portfolioOnly ? 'Portfolio-only development routes, archive, compatibility and private-editor isolation passed.' : 'Unified development routes, archive, compatibility, navigation, and private draft passed.');
} finally {
  await browser?.close(); preview?.kill('SIGTERM'); server.kill('SIGTERM');
  await new Promise(resolve=>{if(server.exitCode!==null) return resolve();server.once('exit',resolve);setTimeout(resolve,3000).unref();});
  await rm(temporary,{recursive:true,force:true});
}

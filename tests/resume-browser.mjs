import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const dir=await mkdtemp(join(tmpdir(),'resume-test-'));
await mkdir(join(dir,'input'));
await writeFile(join(dir,'input','day-0.txt'),`Sample Person\nENGINEER\nSomewhere | sample@example.test\n\nA synthetic summary.\n\nCORE EXPERTISE\n\nPROFESSIONAL EXPERIENCE\n\nExample Company\nEngineer | 2020 - Present\n\n• Built a shared interface.\n• Improved delivery for a team.\n\nEDUCATION & SELECTED TRAINING\nSynthetic degree\n\nSELECTED CREATIVE & TECHNICAL WORK\n`);
await writeFile(join(dir,'input','audit.md'),'### Example Company\n\n1. **Shared interface.** Who adopted it?\n');
const port=4329, server=spawn(process.execPath,['resume-workspace/server.mjs'],{env:{...process.env,RESUME_DATA_DIR:dir,RESUME_PORT:String(port)},stdio:['ignore','pipe','inherit']});
try {
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',code=>reject(Error(`server exited ${code}`)));setTimeout(()=>reject(Error('server timeout')),10000).unref()});
 const browser=await chromium.launch({headless:true}); const page=await browser.newPage();
 await page.goto(`http://127.0.0.1:${port}/resume`); if(process.env.RESUME_SCREENSHOT) await page.screenshot({path:process.env.RESUME_SCREENSHOT,fullPage:true}); const downloadPromise=page.waitForEvent('download'); await page.getByRole('button',{name:'Download HTML'}).click(); const download=await downloadPromise; const html=await readFile(await download.path(),'utf8'); assert.ok(html.includes('Built a shared interface.')); assert.ok(!html.includes('<script')); assert.ok(!html.includes('Hide</button>')); await page.getByText('Built a shared interface.').click();
 await page.locator('#edit-text').fill('Profile-specific synthetic wording.'); await page.getByRole('button',{name:'Use wording for this profile'}).click();
 await page.getByText('Profile-specific synthetic wording.').waitFor(); await page.reload(); await page.getByText('Profile-specific synthetic wording.').waitFor();
 await page.locator('#profile').selectOption('1'); await page.getByText('Built a shared interface.').click(); await page.locator('#edit-text').fill('Shared synthetic correction.'); await page.getByRole('button',{name:'Update all profiles'}).click();
 await page.locator('#profile').selectOption('0'); await page.getByText('Override needs review').waitFor();
 for(let i=0;i<6;i++){await page.locator('#profile').selectOption(String(i)); const pdf=await page.pdf({format:'Letter',printBackground:true});assert.ok(pdf.length>1000)}
 await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); await page.locator('#answer').fill('Synthetic owner evidence'); await page.getByRole('button',{name:'Keep wording & mark reviewed'}).click(); await page.getByText('1 of 2 active bullets audited (50%)').waitFor(); await page.reload(); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByText('1 of 2 active bullets audited (50%)').waitFor();
 await page.getByRole('button',{name:'Day 0 comparison'}).click(); await page.getByText(/Refined 1/).waitFor();
 const snapshot=JSON.parse(await readFile(join(dir,'day-0-snapshot.json'),'utf8'));assert.equal(snapshot.roles[0].bullets[0].text,'Built a shared interface.');
 await browser.close(); console.log('Résumé synthetic browser flow passed.');
} finally {server.kill();await rm(dir,{recursive:true,force:true})}

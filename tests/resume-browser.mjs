import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { expect } from '@playwright/test';
const dir=await mkdtemp(join(tmpdir(),'resume-test-'));
await mkdir(join(dir,'input'));
await writeFile(join(dir,'input','day-0.txt'),`Sample Person\nENGINEER\nSomewhere | sample@example.test\n\nA synthetic summary.\n\nCORE EXPERTISE\n\nPROFESSIONAL EXPERIENCE\n\nExample Company\nEngineer | 2020 - Present\n\n• Built a shared interface.\n• Improved delivery for a team.
• Built a chart without D3.js.
• Three additional teams adopted the charting library.\n\nEDUCATION & SELECTED TRAINING\nSynthetic degree\n\nSELECTED CREATIVE & TECHNICAL WORK\n`);
await writeFile(join(dir,'input','audit.md'),'### Example Company\n\n1. **Shared interface.** Who adopted it?\n');
await writeFile(join(dir,'input','profiles.json'),JSON.stringify([{}, {summary:'Synthetic frontend summary.',selections:{'Example Company':[0,3]}}]));
const port=4329, server=spawn(process.execPath,['resume-workspace/server.mjs'],{env:{...process.env,RESUME_DATA_DIR:dir,RESUME_PORT:String(port)},stdio:['ignore','pipe','inherit']});
try {
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',code=>reject(Error(`server exited ${code}`)));setTimeout(()=>reject(Error('server timeout')),10000).unref()});
 const browser=await chromium.launch({headless:true, ...(process.env.PORTFOLIO_CHROMIUM_EXECUTABLE ? {executablePath:process.env.PORTFOLIO_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']} : {})}); const page=await browser.newPage();
 await page.goto(`http://127.0.0.1:${port}/resume`);
 // The module loads state asynchronously; document load is not editor readiness.
 await expect(page.locator('#status')).toHaveText('All changes saved');
 await expect(page.locator('.paper')).toContainText('Built a shared interface.');
 if(process.env.RESUME_SCREENSHOT) await page.screenshot({path:process.env.RESUME_SCREENSHOT,fullPage:true}); const downloadPromise=page.waitForEvent('download'); await page.getByRole('button',{name:'Download HTML'}).click(); const download=await downloadPromise; const html=await readFile(await download.path(),'utf8'); assert.ok(html.includes('Built a shared interface.')); assert.ok(!html.includes('<script')); assert.ok(!html.includes('Hide</button>')); await page.getByText('Built a shared interface.').click();
 await page.locator('#edit-text').fill('Profile-specific synthetic wording.'); await page.getByRole('button',{name:'Use wording for this profile'}).click();
 await page.getByText('Profile-specific synthetic wording.').waitFor(); await page.reload(); await expect(page.locator('#status')).toHaveText('All changes saved'); await page.getByText('Profile-specific synthetic wording.').waitFor();
 await page.locator('#profile').selectOption('1'); await page.getByText('Built a shared interface.').click(); await page.locator('#edit-text').fill('Shared synthetic correction.'); await page.getByRole('button',{name:'Update all profiles'}).click();
 await page.locator('#profile').selectOption('0'); await page.getByText('Override needs review').waitFor();
 for(let i=0;i<6;i++){await page.locator('#profile').selectOption(String(i)); const pdf=await page.pdf({format:'Letter',printBackground:true});assert.ok(pdf.length>1000)}
 await page.locator('#profile').selectOption('0');
 await page.getByRole('button',{name:'Timeline & audit'}).click(); assert.equal(await page.locator('.timeline-bullet:visible').count(),4);
 const initial=JSON.parse(await readFile(join(dir,'workspace.json'),'utf8')); assert.equal(initial.roles[0].bullets[0].scope,'unknown'); assert.equal(initial.profiles[1].summary,'Synthetic frontend summary.'); assert.ok(initial.profiles[1].selections[initial.roles[0].id].includes(initial.roles[0].bullets[3].id)); assert.ok(!initial.profiles[0].stacks[initial.roles[0].id].includes('D3.js')); assert.ok(initial.roles[0].bullets.some(b=>b.profiles.length<6));
 const first=page.locator('.timeline-bullet').filter({hasText:'Shared synthetic correction.'});
 const labels=async()=>first.locator('.profile-markers .profile-color').allTextContents();
 assert.deepEqual(await labels(),initial.profiles.filter(p=>p.selections[initial.roles[0].id].includes(initial.roles[0].bullets[0].id)).map(p=>p.name));
 await first.getByRole('button',{name:'Hide from profile'}).click();
 await expect.poll(labels).not.toContain(initial.profiles[0].name);
 await first.getByRole('button',{name:'Add to profile'}).click();
 await expect.poll(labels).toContain(initial.profiles[0].name);
 await first.getByRole('button',{name:'Archive',exact:true}).click();
 await expect.poll(labels).toEqual([]);
 await first.getByText('No résumé variants').waitFor();
 await first.getByRole('button',{name:'Restore',exact:true}).click();
 await expect.poll(labels).toContain(initial.profiles[0].name);
  await first.getByText('Adjust relevance and judgments').click();
 const selectedLabels=await labels();
 await first.locator('[data-relevance]').first().uncheck();
 assert.deepEqual(await labels(),selectedLabels);
 await first.getByText('Adjust relevance and judgments').click();
 await first.getByLabel('Scope').selectOption('multiple teams'); await page.getByText('All changes saved').waitFor(); const changed=JSON.parse(await readFile(join(dir,'workspace.json'),'utf8')); assert.equal(changed.roles[0].bullets[0].scope,'multiple teams');
 await page.getByRole('button',{name:'Continue audit'}).click(); await page.locator('#answer').fill('Draft evidence'); await page.locator('#revision').fill('Draft proposal'); await page.getByRole('button',{name:'Save and close'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); assert.equal(await page.locator('#revision').inputValue(),'Draft proposal'); assert.equal(await page.locator('#answer').inputValue(),'Draft evidence'); await page.keyboard.press('Escape'); await page.reload(); await expect(page.locator('#status')).toHaveText('All changes saved'); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); assert.equal(await page.locator('#revision').inputValue(),'Draft proposal'); assert.equal(await page.locator('#answer').inputValue(),'Draft evidence');
 const draft=JSON.parse(await readFile(join(dir,'workspace.json'),'utf8')); assert.equal(draft.roles[0].bullets[0].reviewed,false); assert.equal(draft.roles[0].bullets[0].text,'Shared synthetic correction.');
 await page.locator('#answer').fill('Synthetic owner evidence'); await page.getByRole('button',{name:'Keep wording & mark reviewed'}).click(); await page.getByText('1 of 4 active bullets audited (25%)').waitFor(); await page.reload(); await expect(page.locator('#status')).toHaveText('All changes saved'); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByText('1 of 4 active bullets audited (25%)').waitFor();
 await page.getByRole('button',{name:'Day 0 comparison'}).click(); await page.getByText(/Refined 1/).waitFor();
 await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Discovery question'}).click(); await page.locator('#discovery').fill('A new synthetic story'); await page.getByRole('button',{name:'Add as timeline story'}).click(); const story=page.locator('.timeline-bullet').filter({hasText:'A new synthetic story'}); await story.getByRole('button',{name:'Archive'}).click(); await page.getByRole('button',{name:'Day 0 comparison'}).click(); await page.getByText(/Added 0 · Refined 1 · Archived 1/).waitFor(); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.locator('.timeline-bullet').filter({hasText:'A new synthetic story'}).getByRole('button',{name:'Restore',exact:true}).click(); await page.getByRole('button',{name:'Day 0 comparison'}).click(); await page.getByText(/Added 1 · Refined 1 · Archived 0/).waitFor();
 await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.locator('.timeline-bullet').filter({hasText:'A new synthetic story'}).getByRole('button',{name:'Review'}).click(); await page.locator('#revision').fill('Approved synthetic story'); await page.getByRole('button',{name:'Approve wording & mark reviewed'}).click(); await page.getByText('All changes saved').waitFor(); const approved=JSON.parse(await readFile(join(dir,'workspace.json'),'utf8')).roles[0].bullets.find(b=>b.text==='Approved synthetic story'); assert.equal(approved.reviewed,true);
 const snapshot=JSON.parse(await readFile(join(dir,'day-0-snapshot.json'),'utf8'));assert.equal(snapshot.roles[0].bullets[0].text,'Built a shared interface.');
 await browser.close(); console.log('Résumé synthetic browser flow passed.');
} finally {server.kill();await rm(dir,{recursive:true,force:true})}

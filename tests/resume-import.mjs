import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { expect } from '@playwright/test';
const dir=await mkdtemp(join(tmpdir(),'resume-import-')); const port=4330;
await mkdir(join(dir,'input'));
const start=()=>spawn(process.execPath,['resume-workspace/server.mjs'],{env:{...process.env,RESUME_DATA_DIR:dir,RESUME_PORT:String(port)},stdio:['ignore','pipe','inherit']});
let server=start();
try {
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',code=>reject(Error(`server exited ${code}`)));setTimeout(()=>reject(Error('server timeout')),10000).unref()});
 const browser=await chromium.launch(process.env.PORTFOLIO_CHROMIUM_EXECUTABLE ? {executablePath:process.env.PORTFOLIO_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']} : {}); const page=await browser.newPage(); await page.goto(`http://127.0.0.1:${port}/resume`);
 await expect(page.locator('#status')).toHaveText('All changes saved');
 await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); await page.locator('#answer').fill('Existing private notes'); await page.locator('#revision').fill('Existing proposed wording'); await page.getByRole('button',{name:'Save and close'}).click();
 await writeFile(join(dir,'input','day-0.txt'),`Sample Person\nENGINEER\nsample@example.test\n\nSynthetic summary.\n\nCORE EXPERTISE\n\nPROFESSIONAL EXPERIENCE\n\nImported Company\nEngineer | 2020 - Present\n\n• Imported achievement.\n\nEDUCATION & SELECTED TRAINING\nSynthetic degree\n`);
 await page.getByRole('button',{name:'Import résumé input'}).waitFor({timeout:10000}); await page.getByRole('button',{name:'Import résumé input'}).click(); await page.getByText('Imported achievement.').waitFor(); await page.getByRole('button',{name:'Continue audit'}).click(); assert.equal(await page.locator('#answer').inputValue(),'Existing private notes'); assert.equal(await page.locator('#revision').inputValue(),'Existing proposed wording'); await page.keyboard.press('Escape'); await page.reload(); await expect(page.locator('#status')).toHaveText('All changes saved'); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); assert.equal(await page.locator('#revision').inputValue(),'Existing proposed wording');
 await page.keyboard.press('Escape'); server.kill(); await new Promise(resolve=>server.once('exit',resolve)); server=start(); await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('exit',reject)}); await page.reload(); await expect(page.locator('#status')).toHaveText('All changes saved'); await page.getByRole('button',{name:'Timeline & audit'}).click(); await page.getByRole('button',{name:'Continue audit'}).click(); assert.equal(await page.locator('#answer').inputValue(),'Existing private notes'); assert.equal(await page.locator('#revision').inputValue(),'Existing proposed wording');
 const state=JSON.parse(await readFile(join(dir,'workspace.json'),'utf8')); const snapshot=JSON.parse(await readFile(join(dir,'day-0-snapshot.json'),'utf8')); assert.equal(state.baselinePending,false); assert.equal(snapshot.roles[0].name,'Imported Company'); assert.equal(state.roles[0].bullets[0].original,'');
 await browser.close(); console.log('Late import preserves existing drafts.');
} finally {server.kill();await rm(dir,{recursive:true,force:true})}

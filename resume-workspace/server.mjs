import http from 'node:http';
import { readFile, writeFile, mkdir, copyFile, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root = resolve(process.env.RESUME_DATA_DIR || 'resume-private');
const input = join(root, 'input');
const dataFile = join(root, 'workspace.json');
const baselineFile = join(root, 'day-0-snapshot.json');
const backup = join(root, 'backups');
const port = Number(process.env.RESUME_PORT || 4318);
const profiles = ['Staff UI Engineer', 'Staff Frontend Engineer', 'Staff Software Engineer – UI/Frontend', 'Design Systems Specialist', 'Design Engineer', 'Staff Software Engineer'];
const exists = async path => access(path).then(() => true, () => false);
const id = text => createHash('sha256').update(text).digest('hex').slice(0, 12);

async function seed() {
  const path = join(input, 'day-0.txt');
  const original = await exists(path) ? await readFile(path, 'utf8') : '';
  const audit = await exists(join(input, 'audit.md')) ? await readFile(join(input, 'audit.md'), 'utf8') : '';
  const text = original.replace(/\f/g, '\n');
  const section = text.split('PROFESSIONAL EXPERIENCE')[1]?.split('EDUCATION & SELECTED TRAINING')[0] || '';
  const lines = section.split('\n').map(s => s.trim());
  const roles = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i] || lines[i].startsWith('•') || lines[i] === 'EARLIER LEADERSHIP & ENGINEERING') continue;
    if (lines[i + 1]?.includes(' | ') && !lines[i].includes(' | ')) {
      const name = lines[i], details = lines[++i], bullets = [];
      while (i + 1 < lines.length) {
        const next = lines[i + 1];
        if (next && lines[i + 2]?.includes(' | ') && !next.startsWith('•')) break;
        if (next === 'EARLIER LEADERSHIP & ENGINEERING') { i++; continue; }
        i++;
        if (next.startsWith('•')) bullets.push(next.slice(1).trim());
        else if (next && bullets.length) bullets[bullets.length - 1] += ' ' + next;
      }
      const roleId = id(name + details);
      roles.push({id: roleId, name, details, stack: '', bullets: bullets.map((value, index) => ({id: id(roleId + ':' + index), original: value, text: value, archived: false, reviewed: false, answers: '', evidence: 'unresolved', scope: 'unknown', impact: 'unknown', profiles: [], question: ''}))});
    }
  }
  if (!roles.length) roles.push({id:'sample-role', name:'Example employer', details:'Example role | 2020 – Present', stack:'', bullets:[{id:'sample-bullet', original:'Built a reusable interface for a product team.', text:'Built a reusable interface for a product team.', archived:false, reviewed:false, answers:'', evidence:'unresolved', scope:'unknown', impact:'unknown', profiles:[], question:''}]});
  for (const role of roles) {
    const sectionName = role.name.split(' / ')[0].split(' (')[0];
    const auditSection = audit.split(/^### /m).find(s => s.toLowerCase().startsWith(sectionName.toLowerCase()));
    const questions = auditSection ? [...auditSection.matchAll(/^\d+\.\s+\*\*[^*]+\*\*\s*([^\n]+)/gm)].map(m => m[1]) : [];
    role.bullets.forEach((bullet, i) => { bullet.question = (questions[i]?.match(/^.*?\?/)?.[0] || questions[i]) || 'What did you personally do, who used it, and what changed?'; });
  }
  const intro = text.split('CORE EXPERTISE')[0]?.trim().split('\n\n') || [];
  const summary = intro.slice(1).join(' ').replace(/\s+/g, ' ').trim() || 'An experienced engineer building useful interfaces.';
  const contact = (intro[0] || '').split('\n').map(s => s.trim());
  const keywords = [
    /frontend|performance|react|architecture|accessib/i,
    /frontend|react|component|performance|responsive/i,
    /architecture|platform|react|system|lead/i,
    /design system|reusable|component|adoption|migration/i,
    /design|visual|animation|interaction|prototype/i,
    /platform|node|architecture|system|tool|automation|engineering/i
  ];
  const selections = (role, index) => role.bullets.map((b, i) => ({b, i, score: keywords[index].test(b.text) ? 1 : 0})).sort((a,b) => b.score-a.score || a.i-b.i).slice(0, role.bullets.length > 4 ? 3 : 2).sort((a,b)=>a.i-b.i).map(x=>x.b.id);
  const education = text.split('EDUCATION & SELECTED TRAINING')[1]?.split('SELECTED CREATIVE & TECHNICAL WORK')[0]?.replace(/\s+/g,' ').trim() || '';
  const privateSeed = await exists(join(input, 'profiles.json')) ? JSON.parse(await readFile(join(input, 'profiles.json'), 'utf8')) : {};
  const state = {version:1, education, owner:contact[0] || 'Your name', contact:contact.slice(2).join(' | '), summary, roles, profiles:profiles.map((name, index) => ({name, headline:name, summary:privateSeed[index]?.summary || summary, overrides:{}, selections:Object.fromEntries(roles.map(r => [r.id, privateSeed[index]?.selections?.[r.name]?.map(i => r.bullets[i]?.id).filter(Boolean) || selections(r,index)])), stacks:Object.fromEntries(roles.map(r => [r.id, [...new Set((r.bullets.map(b=>b.text.replace(/\bwithout\s+D3\.js\b/gi, '')).join(' ').match(/React|TypeScript|JavaScript|Node\.js|CSS|SVG|D3\.js|Storybook|Figma|GraphQL|Socket\.IO/gi)||[]))].slice(0,4).join(', ')])), pins:[]})), auditCursor:null, discovery:{}, createdAt:new Date().toISOString(), baselinePending:!original};
  for (const role of roles) for (const bullet of role.bullets) bullet.profiles = state.profiles.filter(p => p.selections[role.id].includes(bullet.id)).map(p => p.name);
  return {state, original};
}
await mkdir(backup, {recursive:true});
if (!await exists(dataFile)) {
  const {state, original} = await seed();
  if (!await exists(baselineFile)) await writeFile(baselineFile, JSON.stringify({createdAt:new Date().toISOString(), pending:!original, sourceText:original, roles:state.roles}, null, 2), {flag:'wx'});
  await writeFile(dataFile, JSON.stringify(state, null, 2), {flag:'wx'});
}
const assets = {'/resume': ['index.html','text/html; charset=utf-8'], '/resume/': ['index.html','text/html; charset=utf-8'], '/resume/app.js':['app.js','text/javascript; charset=utf-8'], '/resume/style.css':['style.css','text/css; charset=utf-8']};
http.createServer(async (req,res) => {
  const host = req.headers.host || '';
  const origin = req.headers.origin;
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(host) || (origin && !['http://127.0.0.1:' + port, 'http://localhost:' + port].includes(origin))) { res.writeHead(403); return res.end('Forbidden'); }
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    if (path === '/api/state' && req.method === 'GET') { const state = JSON.parse(await readFile(dataFile)); state.importAvailable = state.baselinePending && await exists(join(input, 'day-0.txt')); res.setHeader('Content-Type','application/json'); return res.end(JSON.stringify(state)); }
    if (path === '/api/import' && req.method === 'POST') {
      const current = JSON.parse(await readFile(dataFile));
      if (!current.baselinePending) { res.writeHead(409); return res.end('Already imported'); }
      const {state: incoming, original} = await seed();
      if (!original || incoming.baselinePending || incoming.roles[0]?.id === 'sample-role') { res.writeHead(400); return res.end('No valid input'); }
      await copyFile(dataFile, join(backup, `before-import-${Date.now()}.json`));
      const sample = current.roles.find(r => r.id === 'sample-role');
      if (sample) for (const b of sample.bullets) b.original = '';
      if (current.owner === 'Your name') current.owner = incoming.owner;
      if (!current.contact) current.contact = incoming.contact;
      if (!current.education) current.education = incoming.education;
      current.profiles.forEach((p,i) => { if (p.summary === 'An experienced engineer building useful interfaces.') p.summary = incoming.profiles[i].summary; });
      const existingIds = new Set(current.roles.map(r => r.id));
      const newRoles = incoming.roles.filter(r => !existingIds.has(r.id));
      current.roles.push(...newRoles);
      current.profiles.forEach((p,i) => { for (const r of newRoles) { p.selections[r.id] = incoming.profiles[i].selections[r.id]; p.stacks[r.id] = incoming.profiles[i].stacks[r.id]; } });
      current.baselinePending = false; current.createdAt = incoming.createdAt;
      await writeFile(baselineFile, JSON.stringify({createdAt:incoming.createdAt,pending:false,sourceText:original,roles:incoming.roles},null,2));
      await writeFile(dataFile, JSON.stringify(current,null,2));
      res.setHeader('Content-Type','application/json'); return res.end(JSON.stringify(current));
    }
    if (path === '/api/state' && req.method === 'PUT') {
      let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 5_000_000) throw Error('Too large'); }
      const state = JSON.parse(body); if (state.version !== 1 || !Array.isArray(state.roles) || !Array.isArray(state.profiles)) throw Error('Invalid state');
      await copyFile(dataFile, join(backup, new Date().toISOString().replace(/[:.]/g,'-') + '.json'));
      const tmp = dataFile + '.tmp'; await writeFile(tmp, JSON.stringify(state, null, 2)); const {rename} = await import('node:fs/promises'); await rename(tmp,dataFile);
      return res.end('saved');
    }
    if (req.method === 'GET' && assets[path]) { const [file,type] = assets[path]; res.setHeader('Content-Type',type); return res.end(await readFile(new URL(file, import.meta.url))); }
    res.writeHead(404); res.end('Not found');
  } catch (err) { console.error(err.message); res.writeHead(500); res.end('Unable to save or load workspace'); }
}).listen(port, '127.0.0.1', () => console.log(`Résumé workspace: http://127.0.0.1:${port}/resume`));

import fs from 'node:fs';
const redirects=JSON.parse(fs.readFileSync('config/redirects.json','utf8'));
const rules=Object.entries(redirects).map(([source,target])=>`${source} ${String(target).replace(/\/$/,'')}/ 301`);
fs.writeFileSync('dist/_redirects',rules.join('\n')+'\n');

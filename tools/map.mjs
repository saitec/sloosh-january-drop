/* Keeps the map true. node tools/map.mjs writes features/README.md from pieces.json. With --check it only looks, and says what is wrong. */
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), at = f => path.join(root, f), P = JSON.parse(fs.readFileSync(at('pieces.json'))), check = process.argv.includes('--check'), bad = [];
const F = P.filter(p => p.folder.startsWith('features/')), md = `# Features

One folder for each thing we are building. Pick one with no owner, put your name on it, and finish what is left.

This page is written from [\`pieces.json\`](../pieces.json). Change that file, then run \`node tools/map.mjs\`.

| | What | Where it stands | Owner |
|---|---|---|---|
${F.map((p, i) => `| ${i + 1} | [**${p.name}**](${p.id}/)<br>${p.line} | ${p.stage} | ${p.owner || '**Nobody yet**'} |`).join('\n')}

${F.map(p => `## ${p.name}

${p.line}

- **See it:** ${p.open ? `run \`node start.mjs\` at the top of the repo, then press **${p.name}**` : p.run ? `in \`${p.folder}\`, run \`${p.run}\`` : `read [its page](${p.id}/)`}
- **Change it in:** ${p.source === 'Here' ? `[\`${p.folder}\`](${p.id}/)` : p.source}
- **Owner:** ${p.owner || 'nobody yet'}

What is left:

${p.left.map(l => `- [ ] ${l}`).join('\n')}
`).join('\n')}`;
if (check) { if (!fs.existsSync(at('features/README.md')) || fs.readFileSync(at('features/README.md'), 'utf8') !== md) bad.push('features/README.md is out of date. Run node tools/map.mjs and save what it changes.'); } else fs.writeFileSync(at('features/README.md'), md);
for (const p of P) { if (!fs.existsSync(at(p.folder + '/README.md'))) bad.push(`${p.name} has no README at ${p.folder}.`); if (p.open && !fs.existsSync(at(p.open.split(/[?#]/)[0]))) bad.push(`${p.name} opens ${p.open}, and that is not there.`); if (!p.left?.length) bad.push(`${p.name} does not say what is left.`); }
for (const d of fs.readdirSync(at('features'), { withFileTypes: true })) if (d.isDirectory() && !P.some(p => p.folder === 'features/' + d.name)) bad.push(`features/${d.name} is not in pieces.json.`);
const top = fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory() && !['.git', '.github', 'website', 'features', 'drops', 'lab', 'tools', 'node_modules'].includes(d.name)); for (const d of top) bad.push(`${d.name} is at the top. Put it in features, drops or lab.`);
/* every link and picture in the guides leads somewhere */
const walk = d => fs.readdirSync(at(d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
const docs = [...fs.readdirSync(root).filter(f => f.endsWith('.md')), ...walk('drops'), 'features/README.md', 'website/README.md', ...F.map(p => p.folder).filter(f => !/skills|warehouse/.test(f)).flatMap(f => fs.readdirSync(at(f)).filter(x => x.endsWith('.md')).map(x => f + '/' + x)), 'lab/critters/README.md'];
for (const f of docs) for (const [, u] of fs.readFileSync(at(f), 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) { if (/^(https?:|#|mailto:)/.test(u) || /^(\.\.\/)+(tree|pulls|issues|settings|actions)/.test(u)) continue; if (!fs.existsSync(path.join(path.dirname(at(f)), decodeURIComponent(u.split('#')[0])))) bad.push(`${f} links to ${u}, and that is not there.`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log(check ? 'The map is true.' : 'Wrote features/README.md');

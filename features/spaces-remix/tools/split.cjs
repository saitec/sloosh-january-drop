// Moves the long recipes out of data.js into prompts.js, which loads after the first pictures. Run after build_data.py. Safe to run twice.
const fs = require('fs'), vm = require('vm'), dir = process.argv[2] || require('path').join(__dirname, '../site'), w = {}, c = { window: w }; vm.createContext(c);
const src = fs.readFileSync(dir + '/data.js', 'utf8'), head = src.slice(0, src.indexOf('window.SLOOSH_DATA')); vm.runInContext(src, c);
const D = w.SLOOSH_DATA, P = fs.existsSync(dir + '/prompts.js') ? (vm.runInContext(fs.readFileSync(dir + '/prompts.js', 'utf8'), c), w.SLOOSH_PROMPTS) : {};
D.spaces.forEach(s => { if (s.prompt) P[s.k] = s.prompt; s.long = !!P[s.k]; delete s.prompt; delete s.rules; }); delete D.threads;
fs.writeFileSync(dir + '/data.js', head + 'window.SLOOSH_DATA=' + JSON.stringify(D) + ';\n'); fs.writeFileSync(dir + '/prompts.js', '/* The full recipes. Made by tools/split.cjs. */\nwindow.SLOOSH_PROMPTS=' + JSON.stringify(P) + ';\n');
console.log(D.spaces.length, 'Spaces,', Object.keys(P).length, 'recipes moved');

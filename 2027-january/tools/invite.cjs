// node tools/invite.cjs YOURCODE   prints the line to paste into site/config.js and the invite link
const c=(process.argv[2]||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(!c){console.log('Usage: node tools/invite.cjs YOURCODE');process.exit(1)}
console.log("codes: ['"+require('crypto').createHash('sha256').update(c).digest('hex')+"'],\ninvite link: #invite-"+c);

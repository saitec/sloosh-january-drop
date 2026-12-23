/* What sits behind an invite. Change these three lines, nothing else.
   gated       pages that need a code: 'discussions', 'learn', both, or [] to open them to everyone
   codes       SHA-256 of each code in capitals. Make one with: node tools/invite.cjs YOURCODE
   requestUrl  where "Ask for an invite" goes. Leave it empty to hide that link.
   This gate runs in the browser, so it's a preview. On the live site, check the code on the server. */
window.SLOOSH_CONFIG = {
  gated: ['discussions', 'learn'],
  codes: ['ef074e681e259af256bb23364845d8320473f5edc82c2fb0efcb0ec4a37642bd'],
  requestUrl: ''
};

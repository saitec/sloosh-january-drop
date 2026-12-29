/* What the browser tab says. The rest of each page's data loads with the page. */
import { PAGES } from './nav.js';
import { POSTS } from './posts.js';
import { WHO, VS, USES } from './index.js';
export const NAMES = { docs: 'Docs', blog: 'Blog', about: 'About', legal: 'The rules', 'legal/terms': 'Terms', 'legal/privacy': 'Privacy', 'legal/cookies': 'Cookies', 'legal/rules': 'What not to make', for: 'Who it’s for', vs: 'Side by side', uses: 'What people make', ...Object.fromEntries(PAGES.map(p => ['docs/' + p.path, p.name])), ...Object.fromEntries(POSTS.map(p => ['blog/' + p.k, p.name])), ...Object.fromEntries(WHO.map(p => ['for/' + p[0], p[1]])), ...Object.fromEntries(VS.map(p => ['vs/' + p[0], p[1]])), ...Object.fromEntries(USES.map(p => ['uses/' + p[0], p[1]])) };

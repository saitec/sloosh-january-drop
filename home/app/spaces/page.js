/* Spaces: the list, one to fill in, its runs, and what you share. */
import { sheet } from '../../js/lib.js';
import { find, CATS } from './data.js';
import { get } from './engine.js';
import * as list from './list.js';
import * as open from './open.js';
import * as runs from './runs.js';
import * as share from './share.js';
await sheet('../app/spaces/spaces.css');
export const title = (arg, name) => name === 'runs' ? 'Runs' : name === 'run' ? find(get(arg)?.k)?.name || 'Run' : name === 'share' ? 'Shared with you' : arg.startsWith('open/') ? find(arg.slice(5))?.name || 'Not here' : CATS.find(c => c[0] && c[0] === arg)?.[1] || 'Spaces';
export const render = (el, arg, name) => name === 'runs' ? runs.list(el) : name === 'run' ? runs.one(el, arg) : name === 'share' ? share.render(el, arg) : arg.startsWith('open/') ? open.render(el, arg.slice(5)) : list.render(el, arg);

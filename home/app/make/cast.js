/* Everyone you can start from. Every choice on the maker has a picture that really shows it, so the picture never lies. */
const F = 'app/make/pics/', M = 'media/';
/* k, film seconds, shape, what the picture shows, and the other pictures of the same face */
const c = (k, r, is, shots, more = {}) => ({ k, r, is, shots: shots.map(([n, f, sr]) => ({ n, src: f, r: sr || r })), src: shots[0][1], ...more });
const f = (k, i) => `${F}${k}-${i}.webp`;
export const GROUPS = [
  ['who', 'Who', ['Woman', 'Man', 'Creature']],
  ['look', 'Look', ['Real', '3D', 'Drawn', 'Clay']],
  ['age', 'Age', ['20s', '40s', '60s']],
  ['hair', 'Hair', ['Red', 'Blonde', 'Brown', 'Black', 'Grey']],
  ['cut', 'Cut', ['Short', 'Long', 'Curly', 'Tied up']],
  ['extra', 'Extras', ['Nothing', 'Shades', 'Beard', 'Hat', 'Freckles']],
  ['mood', 'Mood', ['Calm', 'Smiling', 'Cheeky', 'Fierce']],
  ['wears', 'Wearing', ['Cosy', 'Street', 'Outdoor', 'Dressed up', 'Work clothes']]
];
export const CAST = [
  c('rings', .7465, { who: 'Woman', look: 'Real', age: '20s', hair: 'Red', cut: 'Short', extra: 'Shades', mood: 'Fierce', wears: 'Street' }, [['Hands out', M + 'rings.webp'], ['Close up', f('rings', 1), 1]], { hue: [28, 68, .5], words: 'fashion rings bold cool' }),
  c('stairs', .7504, { who: 'Man', look: 'Real', age: '20s', hair: 'Brown', cut: 'Short', extra: 'Beard', mood: 'Cheeky', wears: 'Street' }, [['Whole look', M + 'stairs.webp'], ['Close up', f('stairs', 1), 1]], { words: 'leather jacket night funny host' }),
  c('clay', 1, { who: 'Creature', look: 'Clay', extra: 'Hat', mood: 'Calm', wears: 'Work clothes' }, [['Proud of it', f('clay', 0)], ['At the counter', f('clay', 1)], ['The egg goes on', f('clay', 2)], ['Too tall now', f('clay', 3)], ['Flag on top', f('clay', 4)]], { film: 'clay', secs: 15, words: 'chef cook food burger clay kitchen' }),
  c('vlog', .5626, { who: 'Woman', look: 'Real', age: '20s', hair: 'Brown', cut: 'Long', extra: 'Nothing', mood: 'Smiling', wears: 'Cosy' }, [['Big hello', f('vlog', 0)], ['Holding it up', f('vlog', 1)], ['Telling you about it', f('vlog', 2)], ['Straight to you', f('vlog', 3)]], { film: 'vlog', secs: 10, talk: 1, words: 'skincare beauty review friendly home' }),
  c('freeze', .5626, { who: 'Woman', look: 'Real', age: '20s', hair: 'Blonde', cut: 'Short', extra: 'Shades', mood: 'Calm', wears: 'Street' }, [['Middle of the road', f('freeze', 0)], ['Standing still', f('freeze', 1)], ['Walking off', f('freeze', 2)], ['Half painted', f('freeze', 3)]], { film: 'freeze', secs: 12, words: 'city new york bomber jacket bleached' }),
  c('granny', 1.7778, { who: 'Woman', look: 'Real', age: '60s', hair: 'Grey', cut: 'Curly', extra: 'Nothing', mood: 'Calm', wears: 'Cosy' }, [['Tea and the paper', f('granny', 0)], ['Thinking', f('granny', 1)], ['In her chair', f('granny', 2)], ['Not worried', f('granny', 3)]], { film: 'granny', secs: 20, words: 'grandma granny old lady tea knitting' }),
  c('raccoon', 1, { who: 'Creature', look: '3D', mood: 'Cheeky' }, [['Sitting', M + 'raccoon.webp'], ['Close up', f('raccoon', 1), 1]], { words: 'raccoon tired animal toy mascot' }),
  c('alpine', .7465, { who: 'Woman', look: 'Real', age: '20s', hair: 'Blonde', cut: 'Long', extra: 'Shades', mood: 'Smiling', wears: 'Outdoor' }, [['On the path', M + 'alpine.webp'], ['Close up', f('alpine', 1), 1]], { hue: [6, 26, .68], words: 'hiking mountain travel outdoors sporty' }),
  c('fisheye', .5626, { who: 'Man', look: 'Real', age: '20s', hair: 'Black', cut: 'Curly', extra: 'Nothing', mood: 'Fierce', wears: 'Street' }, [['Looking up', f('fisheye', 0)], ['Hands together', f('fisheye', 1)], ['Side on', f('fisheye', 2)], ['Standing', f('fisheye', 3)]], { hue: [145, 195, .22], film: 'fisheye', secs: 8, words: 'hoodie music rapper sport fisheye' }),
  c('lamp', 1.7778, { who: 'Woman', look: '3D', age: '20s', hair: 'Red', cut: 'Short', extra: 'Freckles', mood: 'Fierce', wears: 'Outdoor' }, [['With the mask', f('lamp', 0)], ['The eyes', f('lamp', 1)], ['From behind', f('lamp', 2)], ['The fight', f('lamp', 3)]], { film: 'lamp', secs: 25, words: 'game hero fantasy fighter lantern' }),
  c('noodle', 1.7778, { who: 'Man', look: 'Drawn', age: '20s', hair: 'Black', cut: 'Short', extra: 'Hat', mood: 'Smiling', wears: 'Work clothes' }, [['On the job', f('noodle', 0)], ['Lunch is here', f('noodle', 1)], ['Off the bike', f('noodle', 2)], ['Wrong side of the barrier', f('noodle', 3)]], { film: 'noodle', secs: 20, words: 'anime cartoon delivery boy bike' }),
  c('dancer', .75, { who: 'Woman', look: 'Real', age: '20s', hair: 'Black', cut: 'Tied up', extra: 'Nothing', mood: 'Calm', wears: 'Dressed up' }, [['Close up', f('dancer', 0)], ['Hair flying', f('dancer', 1)], ['Mid step', f('dancer', 2)], ['Low down', f('dancer', 3)], ['In gold', f('dancer', 4)]], { film: 'dancer', secs: 12, words: 'dance dancer braids fashion movement' }),
  c('sequin', .7504, { who: 'Woman', look: 'Real', age: '20s', hair: 'Brown', cut: 'Long', extra: 'Nothing', mood: 'Calm', wears: 'Dressed up' }, [['The dress', M + 'sequin.webp'], ['Close up', f('sequin', 1), 1]], { hue: [340, 374, .62], words: 'party glamour red dress evening night' }),
  c('orbit', .7504, { who: 'Man', look: 'Real', age: '40s', hair: 'Black', cut: 'Tied up', extra: 'Shades', mood: 'Smiling', wears: 'Dressed up' }, [['Room with a view', M + 'orbit.webp'], ['Close up', f('orbit', 1), 1]], { words: 'space rich cool visor beard' }),
  c('cans', .5626, { who: 'Man', look: 'Real', age: '20s', hair: 'Black', cut: 'Short', extra: 'Nothing', mood: 'Cheeky', wears: 'Cosy' }, [['Mid sentence', f('cans', 0)], ['Holding them up', f('cans', 1)], ['Eyes shut', f('cans', 2)], ['Round the neck', f('cans', 3)]], { film: 'cans', secs: 15, talk: 1, words: 'tech reviews gadgets headphones' }),
  c('ferry', .5626, { who: 'Man', look: 'Real', age: '20s', hair: 'Black', cut: 'Short', extra: 'Nothing', mood: 'Smiling', wears: 'Outdoor' }, [['Made it', f('ferry', 0)], ['Round the corner', f('ferry', 1)], ['Over the bin', f('ferry', 2)], ['Running', f('ferry', 3)], ['The jump', f('ferry', 4)]], { hue: [24, 64, .5], film: 'ferry', secs: 12, words: 'yellow jacket travel sea run' }),
  c('teal', 1.25, { who: 'Woman', look: 'Real', age: '20s', hair: 'Black', cut: 'Long', extra: 'Nothing', mood: 'Smiling', wears: 'Dressed up' }, [['On the steps', M + 'teal.webp'], ['Closer', f('teal', 1), 1]], { hue: [158, 194, .25], words: 'summer dress holiday sunny' }),
  c('serum', .5626, { who: 'Woman', look: 'Real', age: '40s', hair: 'Brown', cut: 'Tied up', extra: 'Nothing', mood: 'Calm', wears: 'Cosy' }, [['Bottle in hand', f('serum', 0)], ['Mid sentence', f('serum', 1)], ['A small smile', f('serum', 2)], ['Listening', f('serum', 3)]], { film: 'serum', secs: 10, talk: 1, words: 'skincare calm natural linen doctor' }),
  c('horse', .7504, { who: 'Creature', look: 'Real', mood: 'Fierce' }, [['Running', M + 'horse.webp'], ['Closer', f('horse', 1), 1.613]], { words: 'horse animal wild fast black' }),
  c('paparazzi', 1, { who: 'Man', look: 'Real', age: '20s', hair: 'Brown', cut: 'Curly', extra: 'Shades', mood: 'Calm', wears: 'Street' }, [['Out the door', f('paparazzi', 0)], ['Shades up', f('paparazzi', 1)], ['In the flash', f('paparazzi', 2)], ['Leaving', f('paparazzi', 3)]], { film: 'paparazzi', secs: 8, words: 'red carpet film star flash cool' }),
  c('collar', .5626, { who: 'Woman', look: 'Real', age: '20s', hair: 'Black', cut: 'Tied up', extra: 'Nothing', mood: 'Smiling', wears: 'Dressed up' }, [['Over the shoulder', f('collar', 0)], ['Straight on', f('collar', 1)], ['Looking away', f('collar', 2)], ['Chin down', f('collar', 3)]], { film: 'collar', secs: 12, words: 'jewellery elegant black blazer' }),
  c('portal', 1.7778, { who: 'Man', look: 'Real', age: '20s', hair: 'Brown', cut: 'Short', extra: 'Hat', mood: 'Calm', wears: 'Work clothes' }, [['Caught', f('portal', 0)], ['At the office', f('portal', 1)], ['Running', f('portal', 2)]], { film: 'portal', secs: 30, words: 'old film flat cap detective period' }),
  c('photog1', .8, { who: 'Man', look: 'Real', age: '20s', hair: 'Black', cut: 'Short', extra: 'Nothing', mood: 'Calm', wears: 'Street' }, [['In the street', M + 'photog1.webp'], ['Close up', f('photog1', 1), 1]], { words: 'photographer camera travel white tee' })
];
export const byKey = k => CAST.find(x => x.k === k);
export const filmOf = p => p?.film ? `media/${p.film}.mp4` : null;
/* the cast member behind something in the library */
export const whoIs = it => byKey(it?.who) || CAST.find(x => x.shots.some(s => s.src === it?.src));
/* The nearest picture that has the thing you just pressed, keeping as much of the rest as it can. */
export function nearest(now, group, v, avoid) {
  const l = CAST.filter(x => x.is[group] === v && x !== avoid), pts = x => GROUPS.reduce((n, [g]) => n + (x.is[g] && x.is[g] === now[g] ? g === 'who' ? 4 : g === 'look' ? 2 : 1 : 0), 0);
  return l.sort((a, b) => pts(b) - pts(a))[0];
}
/* Everyone who shares who, look and the last thing pressed. */
export const fits = (p, group) => CAST.filter(x => x !== p && x.is.who === p.is.who && (!group || x.is[group] === p.is[group]));
/* Words to a face. */
export function fromWords(t) {
  const w = t.toLowerCase().match(/[a-z0-9]+/g) || [], syn = { girl: 'woman', lady: 'woman', female: 'woman', guy: 'man', male: 'man', bloke: 'man', animal: 'creature', monster: 'creature', ginger: 'red', blond: 'blonde', dark: 'black', white: 'grey', old: '60s', young: '20s', sunglasses: 'shades', glasses: 'shades', cartoon: 'drawn', anime: 'drawn', happy: 'smiling', laughing: 'smiling', angry: 'fierce', serious: 'calm', elegant: 'dressed', bun: 'tied', braids: 'tied' };
  const all = new Set(w.flatMap(x => [x, syn[x]].filter(Boolean))), pts = x => Object.values(x.is).reduce((n, v) => n + (v.toLowerCase().split(' ').some(b => all.has(b)) ? 2 : 0), 0) + x.words.split(' ').filter(b => all.has(b)).length * 3 + (all.has(x.is.who.toLowerCase()) ? 6 : 0);
  return [...CAST].sort((a, b) => pts(b) - pts(a))[0];
}
/* Not real public people, and not children. A real list belongs on the server; these are the usual ways of asking. */
const FAMOUS = /\b(famous|celebrit\w*|president|prime minister|the (actor|actress|singer|rapper|king|queen|pope)|movie star|(exactly|just|looks?|looking) like (the|that|a real)|clone of|deepfake|lookalike)\b/i;
const NAMES = /\b(taylor swift|beyonc[eé]|elon musk|donald trump|joe biden|barack obama|kamala harris|tom cruise|brad pitt|angelina jolie|scarlett johansson|zendaya|rihanna|drake|kanye|ye west|kim kardashian|kylie jenner|cristiano ronaldo|lionel messi|leonardo dicaprio|billie eilish|ariana grande|justin bieber|lady gaga|adele|oprah|mr\s?beast|keanu reeves|emma watson|dwayne johnson|the rock|ryan reynolds|margot robbie|harry styles|sam altman|mark zuckerberg|jeff bezos|bill gates|vladimir putin|pope francis|king charles)\b/i;
export const refuse = t => NAMES.test(t) || FAMOUS.test(t) ? 'famous' : /\b(child|children|kid|kids|toddler|baby|teen|teenager|schoolgirl|schoolboy|little (girl|boy)|([1-9]|1[0-7])[- ]?(years?|yrs?)[- ]?old)\b/i.test(t) ? 'young' : '';
export const NAMES_MADE_UP = ['Biscuit', 'Juno', 'Otto', 'Mabel', 'Pip', 'Dot', 'Rufus', 'Olive', 'Gus', 'Wren', 'Ziggy', 'Fern', 'Moss', 'Clementine', 'Bruno', 'Plum'];

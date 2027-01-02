/* Every price on the site comes from here. Copied from sloosh.ai/pricing on `checked`.
   first: the first month in the sale. year: a full year. yearSale: the first year in the sale.
   After `saleEnds` the sale prices stop by themselves. */
export const PLANS = {
  checked: '2026-12-23', saleEnds: '2027-01-10', topUp: 10, free: 20, work: 1.5, /* work: a work email gets this many times the free credits */
  /* credits: a second of film on Kling 4.5, a second on Seedance 2.5, a Nano Banana 3 picture */
  rate: { kling: 3.75, second: 3.47, picture: .76, happy: 1.24 },
  plans: [
    { k: 'lite', name: 'Lite', credits: 90, month: 9, first: 1, seats: 1 },
    { k: 'creator', name: 'Creator', credits: 195, month: 19, first: 12.5, year: 204, yearSale: 120, seats: 1 },
    { k: 'pro', name: 'Pro', credits: 535, month: 49, first: 32.5, year: 528, yearSale: 312, seats: 10 },
    { k: 'max', name: 'Max', credits: 1135, month: 99, first: 72.5, year: 1068, yearSale: 435, seats: 10 }
  ]
};
export const planOf = k => PLANS.plans.find(p => p.k === k);
export const onSale = (now = new Date()) => now <= new Date(PLANS.saleEnds + 'T23:59:59');
/* What a plan costs right now, in words. */
export function money(p, yearly, sale = onSale()) {
  const usd = v => '$' + (Number.isInteger(v) ? v : v.toFixed(2));
  if (yearly && p.year) { const y = sale ? p.yearSale : p.year; return { big: usd(y / 12), per: 'a month', sub: `${usd(y)} for ${sale ? 'your first year' : 'the year'}` }; }
  return sale && p.first ? { big: usd(p.first), per: 'your first month', sub: `Then ${usd(p.month)} a month` } : { big: usd(p.month), per: 'a month', sub: 'Billed monthly' };
}
/* What one press of Make it for me makes. A first film is always 5 seconds, so the free credits cover it. null: it can't be made with one press. */
export const runOf = s => s.run !== undefined ? s.run
  : s.type === 'tech' || s.form ? null
  : s.drop === 'animation' ? { model: 'Kling 4.5 Preview', secs: 5 }
  : s.film || s.type === 'post' ? { model: s.type === 'post' ? 'Seedance 2.5' : s.model || 'Seedance 2.5', secs: 5 }
  : { model: s.model || 'Nano Banana 3', pictures: 1 };
export const price = r => r && Math.ceil(r.pictures ? r.pictures * PLANS.rate.picture : r.secs * (/^Kling/.test(r.model) ? PLANS.rate.kling : /^HappyWan/.test(r.model) ? PLANS.rate.happy : PLANS.rate.second));

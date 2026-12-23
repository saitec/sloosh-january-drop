/* Every price on the site comes from here. Copied from sloosh.ai/pricing on `checked`.
   first = what the first month costs on the monthly plan, year = a full year at the normal price, yearSale = the first year in the sale.
   After `saleEnds` the sale prices stop by themselves. */
window.SLOOSH_PLANS = {
  checked: '2026-12-23', saleEnds: '2027-01-10', recommended: 'pro', topUp: 10,
  /* credits: a second of film on Kling 4.5, a second on Seedance 2.5, a Nano Banana 3 picture */
  rate: { kling: 3.75, second: 3.47, picture: .76 }, free: 20,
  plans: [
    { k: 'lite', name: 'Lite', credits: 90, month: 9, first: 1, seats: 1 },
    { k: 'creator', name: 'Creator', credits: 195, month: 19, first: 12.5, year: 204, yearSale: 120, seats: 1 },
    { k: 'pro', name: 'Pro', credits: 535, month: 49, first: 32.5, year: 528, yearSale: 312, seats: 10, batch: true },
    { k: 'max', name: 'Max', credits: 1135, month: 99, first: 72.5, year: 1068, yearSale: 435, seats: 10, batch: true }
  ]
};

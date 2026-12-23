/* Every price on the site comes from here. Copied from sloosh.ai/pricing on `checked`.
   first = what the first month costs on the monthly plan, year = a full year at the normal price, yearSale = the first year in the sale.
   After `saleEnds` the sale prices stop by themselves. */
window.SLOOSH_PLANS = {
  checked: '2026-12-23', saleEnds: '2027-01-10', recommended: 'pro', topUp: 10,
  /* credits: a second of film on Kling 4.5, a second on Seedance 2.5, a Nano Banana 3 picture */
  rate: { kling: 3.75, second: 3.47, picture: .76 }, free: 20,
  /* credits a second of film, and credits a picture, for the side by side */
  table: { films: [['Seedance 2.5', 3.47], ['Kling 4.5 Preview', 3.75], ['HappyWan', 1.24], ['Grok Imagine 1.5', 2.1]], pictures: [['Nano Banana 3, 2K', .76], ['Nano Banana 3, 4K', 1.7], ['Seedream 5.5, 2K', .525], ['Muse Image 2', .15]] },
  plans: [
    { k: 'lite', name: 'Lite', who: 'Try every model', credits: 90, month: 9, first: 1, seats: 1 },
    { k: 'creator', name: 'Creator', who: 'For making on your own', credits: 195, month: 19, first: 12.5, year: 204, yearSale: 120, seats: 1 },
    { k: 'pro', name: 'Pro', who: 'For a growing team', credits: 535, month: 49, first: 32.5, year: 528, yearSale: 312, seats: 10, batch: true },
    { k: 'max', name: 'Max', who: 'For studios with a lot to make', credits: 1135, month: 99, first: 72.5, year: 1068, yearSale: 435, seats: 10, batch: true }
  ]
};

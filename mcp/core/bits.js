// Small makers every card file shares.
export const img = (src, alt, x = {}) => ({ src: `${src}.webp`, alt, ...x });
export const act = (label, icon, x = {}) => ({ label, icon, kind: "quiet", ...x });
export const main = (label, icon, x = {}) => ({ label, icon, kind: "primary", ...x });
export const n = (k, one, many = one + "s") => `${k.toLocaleString("en-US")} ${k === 1 ? one : many}`;

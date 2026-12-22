import { BY_ID } from "./data.js";

export const COLORS = ["#d8432b", "#1f7fb5", "#7a45b0", "#2a9147", "#d13b86", "#0f6d70", "#7b5236", "#3d4a63"];
const svg = (body) => `<svg viewBox="0 0 40 40" aria-hidden="true">${body}</svg>`;
const K = 'stroke="#12332b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const DRAWN = {
  lednicka: svg(`<rect x="9" y="2" width="22" height="34" rx="5" fill="#f4fffa" ${K}/><path d="M9 15h22M13 7v4M13 19v8M13 36v2M27 36v2" fill="none" ${K}/>`),
  cukr: svg(`<path d="M20 5 34 12v16L20 35 6 28V12z" fill="#fff" ${K}/><path d="M6 12l14 7 14-7M20 19v16" fill="none" ${K}/><path d="M12 22v.1M15 27v.1M10 26v.1M26 23v.1M30 20v.1M27 29v.1" ${K}/>`),
  cocka: svg(`<path d="M4 15c2 12 9 18 16 18s14-6 16-18" fill="#a9dcf5" ${K}/><ellipse cx="20" cy="15" rx="16" ry="6" fill="#dff4ff" ${K}/><path d="M11 24c2 3 4 4 6 5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  golf: svg(`<circle cx="20" cy="17" r="13" fill="#fff" ${K}/><path d="M15 12v.1M20 10v.1M25 12v.1M13 17v.1M18 16v.1M23 16v.1M27 18v.1M16 21v.1M21 22v.1M25 23v.1" ${K}/><path d="M15 33h10l-3 5h-4z" fill="#f0493e" ${K}/>`),
  mikrovlnka: svg(`<rect x="2" y="9" width="36" height="23" rx="3" fill="#e8edf0" ${K}/><rect x="6" y="13" width="19" height="15" rx="2" fill="#ffd65a" ${K}/><path d="M31 15v.1M31 20v.1M30 27h3" ${K}/>`),
  hromosvod: svg(`<path d="M5 37V25l12-9 12 9v12z" fill="#f2a48f" ${K}/><path d="M17 16V5" fill="none" ${K}/><path d="M31 2l-9 10h6l-5 9 12-12h-6l5-7z" fill="#ffd65a" ${K}/>`),
  zapalky: svg(`<path d="M13 19 11 6M20 19V5M27 19l2-13" fill="none" stroke="#c99a5b" stroke-width="3"/><path d="M11 7v-1M20 6V5M29 7V6" stroke="#f0493e" stroke-width="6" stroke-linecap="round"/><rect x="5" y="18" width="30" height="17" rx="2" fill="#2f6fd0" ${K}/><path d="M5 30h30" ${K}/>`),
  lentilka: svg(`<ellipse cx="13" cy="14" rx="10" ry="8" fill="#f0493e" ${K}/><ellipse cx="28" cy="20" rx="10" ry="8" fill="#ffd65a" ${K}/><ellipse cx="15" cy="29" rx="10" ry="8" fill="#2f6fd0" ${K}/><path d="M8 12c1-2 3-3 5-3M23 18c1-2 3-3 5-3M10 27c1-2 3-3 5-3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`),
  remoska: svg(`<path d="M6 21h28l-3 13H9z" fill="#c9d2d6" ${K}/><path d="M5 21c0-9 7-12 15-12s15 3 15 12z" fill="#fff" ${K}/><path d="M16 9V5h8v4M2 25h4M34 25h4" fill="none" ${K}/><circle cx="20" cy="15" r="2.500" fill="#f0493e"/>`),
  rubik: svg(`<rect x="5" y="5" width="30" height="30" rx="3" fill="#12332b"/>${["#f0493e", "#fff", "#2a9147", "#ffd65a", "#2f6fd0", "#f0493e", "#fff", "#ff8a24", "#ffd65a"].map((c, i) => `<rect x="${7.5 + (i % 3) * 8.7}" y="${7.5 + Math.floor(i / 3) * 8.7}" width="7.4" height="7.4" rx="1.2" fill="${c}"/>`).join("")}`),
};
export const icon = (id) => {
  const i = BY_ID[id].icon;
  return i[0] === "@" ? DRAWN[i.slice(1)] : `<span class="em">${i}</span>`;
};

/** Krabice s očima a nohama. Otevřená má odklopené víko a kouká z ní věc. */
export const box = (color, thing) => {
  const c = COLORS[color], O = 'stroke="#12332b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  return `<span class="box${thing ? " isopen" : ""}">${thing ? `<span class="inside">${icon(thing)}</span>` : ""}<svg viewBox="0 0 80 84" aria-hidden="true">
<g class="leg l"><path d="M28 66v12h-6" fill="none" ${O}/></g><g class="leg r"><path d="M52 66v12h6" fill="none" ${O}/></g>
${thing ? `<path d="M10 30 1 17l24 3 9 10zM70 30l9-13-24 3-9 10z" fill="${c}" ${O}/>` : `<path d="M10 30 20 17h40l10 13z" fill="${c}" ${O}/><path d="M10 30 20 17h40l10 13z" fill="#fff" opacity=".28"/>`}
<rect x="10" y="29" width="60" height="38" rx="3" fill="${c}" ${O}/><path d="M34 ${thing ? 30 : 18}h12v${thing ? 8 : 20}h-12z" fill="#ffe9b8" opacity=".85"/>
${thing ? `<path d="M24 45l7 7m0-7-7 7M49 45l7 7m0-7-7 7" ${O}/>` : `<rect x="17" y="42" width="46" height="13" rx="6.5" fill="#12332b"/><g class="eyes"><circle cx="30" cy="48.500" r="5" fill="#fff"/><circle cx="50" cy="48.500" r="5" fill="#fff"/><g class="pup"><circle cx="30" cy="48.500" r="2.400" fill="#12332b"/><circle cx="50" cy="48.500" r="2.400" fill="#12332b"/></g></g>`}
</svg></span>`;
};

// Product illustrations, drawn in code so the site needs no image downloads.
const pack = (body, band, label, ink = '#fff') => `
  <path d="M24 18q26-8 52 0l4 74q-30 6-60 0z" fill="${body}"/>
  <path d="M24 18q26-8 52 0l1 8q-27-7-54 0z" fill="#000" opacity=".16"/>
  <path d="M21.5 48h57l1.4 26h-59.8z" fill="${band}"/>
  <text x="50" y="66" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="14" fill="${ink}">${label}</text>`;
const ART = {
  tomato: `<circle cx="34" cy="70" r="25" fill="#c9252c"/><circle cx="68" cy="73" r="22" fill="#e0393a"/><path d="M34 46l-9 7 9-2 9 3-5-7 3-6zM68 52l-8 6 8-2 9 3-6-7z" fill="#2c7a3f"/><path d="M18 66q2-9 9-12" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`,
  onion: `<path d="M36 30q2 14 18 24 14 11 7 27-7 14-25 14T10 82q-7-17 9-28 14-10 17-24z" fill="#a83a68"/><path d="M36 34q-14 30-6 60M36 34q14 30 6 60" stroke="#d886a8" stroke-width="2.5" fill="none"/><path d="M74 52q1 8 11 14t4 19q-4 10-16 10t-16-9 4-19q12-7 13-15z" fill="#c0567f"/>`,
  potato: `<ellipse cx="38" cy="73" rx="30" ry="21" fill="#c79552" transform="rotate(-12 38 73)"/><ellipse cx="72" cy="80" rx="21" ry="15" fill="#dbac6a"/><g fill="#8d622c"><circle cx="28" cy="68" r="2"/><circle cx="44" cy="62" r="2"/><circle cx="40" cy="82" r="2"/><circle cx="74" cy="76" r="2"/><circle cx="82" cy="84" r="1.5"/></g>`,
  brinjal: `<path d="M62 30q26 16 21 42-6 24-32 23-32-1-34-24 0-17 20-20 14-3 25-21z" fill="#4a1f5e"/><path d="M27 72q2-10 14-12" stroke="#b58bc9" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 36l8-10 6-14 7 3-3 14 10 9-12-1-4 9-4-9z" fill="#3c8a4a"/>`,
  banana: `<path d="M20 30q4 46 62 48l4 8q-24 14-50 1Q12 73 13 32z" fill="#f2b90f"/><path d="M34 22q4 42 50 46l3 10Q28 78 26 24z" fill="#ffd23f"/><path d="M12 32l2-14 18-2 3 8-10 8z" fill="#7a5a1c"/>`,
  mango: `<path d="M58 34q32 6 30 34-3 27-36 27-38 0-38-26 1-18 20-21 14-2 24-14z" fill="#f59a1b"/><path d="M58 34q32 6 30 34-1 12-9 19 2-32-21-53z" fill="#d9472b" opacity=".7"/><path d="M58 34q-1-10 5-16" stroke="#6a4a1a" stroke-width="4" fill="none"/><path d="M62 24q12-14 28-6-12 14-28 6z" fill="#2f8a48"/>`,
  apple: `<path d="M50 44q12-10 26-3 15 10 8 32-7 22-22 22-7 0-12-3-5 3-12 3-15 0-22-22-7-22 8-32 14-7 26 3z" fill="#c4262e"/><path d="M50 44q-1-14 6-22" stroke="#5e3d17" stroke-width="4" fill="none"/><path d="M56 30q8-14 24-10-6 14-24 10z" fill="#2f8a48"/><path d="M24 62q1-10 9-13" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>`,
  coconut: `<circle cx="50" cy="63" r="32" fill="#6b4423"/><path d="M24 50q26-18 52 0M20 66q30-16 60 0M26 82q24-12 48 0" stroke="#8f6238" stroke-width="3" fill="none"/><g fill="#33200f"><circle cx="42" cy="46" r="3.5"/><circle cx="57" cy="46" r="3.5"/><circle cx="50" cy="55" r="3.5"/></g>`,
  milk: `<path d="M28 34l22-18 22 18v61H28z" fill="#fff" stroke="#b9cbe2" stroke-width="1.5"/><path d="M28 34l22-18 22 18z" fill="#2f6db5"/><path d="M42 10h16v12H42z" fill="#2f6db5"/><path d="M28 56h44v24H28z" fill="#2f6db5"/><text x="50" y="73" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="15" fill="#fff">Milk</text>`,
  curd: `<path d="M18 48h64l-7 47H25z" fill="#e7f1ea"/><rect x="14" y="38" width="72" height="11" rx="4" fill="#1b7f4b"/><path d="M20 60h60l-3 20H23z" fill="#1b7f4b"/><text x="50" y="75" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="14" fill="#fff">Curd</text>`,
  paneer: `<path d="M12 62l44-14 32 10-42 16z" fill="#fff"/><path d="M12 62l34 12v21L12 82z" fill="#e6e2d6"/><path d="M46 74l42-16v20L46 95z" fill="#d3cdbb"/><path d="M12 62l44-14 32 10-42 16z" fill="none" stroke="#c9c2ae"/>`,
  eggs: `<g fill="#d9a273"><ellipse cx="27" cy="64" rx="12" ry="17"/><ellipse cx="50" cy="62" rx="12" ry="17"/><ellipse cx="73" cy="64" rx="12" ry="17"/></g><path d="M8 66q9 10 19 0 11 10 23 0 12 10 23 0 10 10 19 0l-7 29H15z" fill="#7d8794"/>`,
  atta: pack('#e8c98d', '#a3521b', 'Atta'),
  rice: pack('#f4f4f7', '#1f6f55', 'Basmati'),
  dal: pack('#f4b62c', '#7e2430', 'Toor dal'),
  oil: `<path d="M42 10h16v14q14 6 14 20v51H28V44q0-14 14-20z" fill="#e6a912"/><rect x="40" y="6" width="20" height="10" rx="2" fill="#7e2430"/><path d="M28 52h44v26H28z" fill="#fff6d8"/><text x="50" y="70" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="13" fill="#7e2430">Mustard</text>`,
  bread: `<path d="M12 52q-6-20 16-20h44q22 0 16 20-3 5-6 6v37H18V58q-3-1-6-6z" fill="#9a5b25"/><path d="M20 52q-5-13 10-13h40q15 0 10 13-2 4-5 5v32H25V57q-3-1-5-5z" fill="#e2b577"/>`,
  biscuits: `<rect x="10" y="50" width="80" height="45" rx="6" fill="#c4262e"/><rect x="10" y="62" width="80" height="20" fill="#ffd97a"/><text x="50" y="77" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="14" fill="#7e2430">Biscuits</text><circle cx="76" cy="40" r="15" fill="#dba355"/><g fill="#9a6526"><circle cx="71" cy="36" r="1.7"/><circle cx="80" cy="37" r="1.7"/><circle cx="76" cy="45" r="1.7"/></g>`,
  chai: pack('#12613c', '#ffc21a', 'Chai', '#2b1736'),
  honey: `<path d="M26 34h48q8 8 8 18v35q0 8-8 8H26q-8 0-8-8V52q0-10 8-18z" fill="#e08a10"/><rect x="24" y="20" width="52" height="15" rx="4" fill="#4a2259"/><path d="M18 56h64v24H18z" fill="#fff3cf"/><text x="50" y="73" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="15" fill="#7a4304">Honey</text>`,
};
export const art = (id) => `<svg class="art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${ART[id] ?? ''}</svg>`;

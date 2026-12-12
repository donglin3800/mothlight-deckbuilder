// Hand-drawn SVG art: every creature and card icon is vector shapes drawn here,
// so the game ships no image files and renders crisply at any size.
const P = { ink:'#1b2436', paper:'#f3e5c3', amber:'#ffb84d', coral:'#ff7a5c', teal:'#2ec4b6', violet:'#9b7ede', rose:'#ef6f9c', bone:'#e8ddc8', moss:'#7fb069' };

export function icon(name, size = 34) {
  const paths = {
    flame:'M20 4c3 7 9 10 9 17a9 9 0 1 1-18 0c0-4 2-6 4-9 1 3 2 4 4 5-1-5 0-9 1-13z',
    shield:'M20 4l12 4v10c0 8-5 13-12 16C13 31 8 26 8 18V8z',
    wave:'M4 24c6-10 12 4 18-6 3-5 8-6 14-4-4 12-12 20-22 20C9 34 5 30 4 24z',
    spark:'M21 3l3 12 12 3-12 3-3 12-3-12L6 18l12-3z',
    burst:'M20 3l3 10 10-5-6 9 11 3-11 3 6 9-10-5-3 10-3-10-10 5 6-9-11-3 11-3-6-9 10 5z',
    moon:'M27 5a14 14 0 1 0 8 22A16 16 0 0 1 27 5z',
    twin:'M13 14c2-4 5-5 5-10 3 4 5 6 5 10a5 5 0 1 1-10 0zM25 20c2-4 5-5 5-10 3 4 5 6 5 10a5 5 0 1 1-10 0z',
    shard:'M8 34L24 4l4 14 8 4-16 6-4 10z',
    drop:'M20 4c5 8 11 13 11 20a11 11 0 1 1-22 0c0-7 6-12 11-20z',
    eye:'M3 20c6-9 12-13 17-13s11 4 17 13c-6 9-12 13-17 13S9 29 3 20zm17 6a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
    wall:'M5 12h30v8H5zM5 22h30v8H5zM15 12v8M27 22v8',
    moth:'M20 14c-8-9-17-8-16 1 1 8 9 9 16 4 7 5 15 4 16-4 1-9-8-10-16-1zm0 5v14',
    anvil:'M6 14h24l6 6H24v6h6v6H10v-6h6v-6H8z',
    mirror:'M20 4a12 14 0 1 1 0 28 12 14 0 0 1 0-28zm0 32v4',
    wind:'M6 16h20a6 6 0 1 0-6-6M4 25h26a6 6 0 1 1-6 6',
    halo:'M20 8a13 6 0 1 0 0 12 13 6 0 0 0 0-12zm0 14l-6 14h12z',
    furnace:'M10 34V16l10-8 10 8v18zM15 34v-8a5 5 0 0 1 10 0v8z',
    die:'M8 8h24v24H8zM14 14h.1M26 14h.1M20 20h.1M14 26h.1M26 26h.1',
    sun:'M20 12a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM20 3v5M20 32v5M3 20h5M32 20h5M8 8l4 4M28 28l4 4M32 8l-4 4M12 28l-4 4',
    needle:'M30 4L12 28M12 28l-4 8 8-4M27 7a3 3 0 1 0 4 4',
    cocoon:'M20 4c8 6 11 12 11 18a11 12 0 1 1-22 0c0-6 3-12 11-18zM12 18h16M13 26h14',
    paper:'M10 5h15l7 7v23H10zM25 5v7h7',
    star:'M20 4l4 11 12 1-9 8 3 12-10-7-10 7 3-12-9-8 12-1z',
    key:'M14 26a9 9 0 1 1 6-15l14 14-6 6-5-5-4 4-5-4z',
    heart:'M20 34S5 24 5 14a8 8 0 0 1 15-3 8 8 0 0 1 15 3c0 10-15 20-15 20z',
  };
  const d = paths[name] || paths.star;
  return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

function eyes(x1, x2, y, r = 3.4, glow = '#ffd166') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${glow}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${glow}"/>`;
}

export function creature(kind) {
  const art = {
    grub: `<path d="M25 105 Q15 55 55 40 Q95 25 118 58 Q140 90 128 108 Q80 122 25 105Z" fill="${P.moss}"/><path d="M48 44 Q44 78 50 110 M78 34 Q76 76 82 114 M108 48 Q110 82 106 110" stroke="#4d7c4d" stroke-width="6" fill="none" stroke-linecap="round"/>${eyes(62,92,66,5)}<path d="M64 88 Q78 96 94 86" stroke="${P.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M55 40 Q45 18 30 14 M100 34 Q108 14 124 10" stroke="${P.moss}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="28" cy="13" r="7" fill="${P.amber}"/><circle cx="126" cy="9" r="7" fill="${P.amber}"/>`,
    scribe: `<path d="M45 118 L55 42 Q78 22 102 42 L112 118 Q78 106 45 118Z" fill="#3d4a6b"/><path d="M55 42 Q78 66 102 42 L98 92 Q78 104 59 92Z" fill="${P.bone}"/>${eyes(68,90,64,4.4,'#ff7a5c')}<path d="M66 84h26" stroke="${P.ink}" stroke-width="4" stroke-linecap="round"/><path d="M48 78 L20 96 M110 78 L138 62" stroke="#3d4a6b" stroke-width="11" stroke-linecap="round"/><path d="M138 62 l14-18" stroke="${P.paper}" stroke-width="5" stroke-linecap="round"/>`,
    bat: `<path d="M78 52 Q40 18 8 34 Q26 52 18 72 Q44 66 56 88 L78 74 L100 88 Q112 66 138 72 Q130 52 148 34 Q116 18 78 52Z" fill="#5b4a8a"/><ellipse cx="78" cy="76" rx="24" ry="30" fill="#7463a8"/><path d="M62 52 L56 30 L74 44 M94 52 L100 30 L82 44" fill="#7463a8"/>${eyes(68,88,72,4.6,'#ffd166')}<path d="M70 90 l4 8 4-8 4 8 4-8" stroke="#fff" stroke-width="3" fill="none"/>`,
    kettle: `<path d="M42 118 Q34 62 62 48 L96 48 Q124 62 116 118Z" fill="#8a5a44"/><path d="M42 78 Q14 70 12 48 Q34 50 46 62 M116 74 Q142 66 140 44" stroke="#8a5a44" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="66" y="32" width="26" height="14" rx="6" fill="#5d3a2a"/><circle cx="79" cy="28" r="8" fill="${P.coral}"/>${eyes(64,94,78,5,'#fff3d6')}<path d="M62 98 Q79 90 96 98" stroke="${P.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 30 q6-10 0-18 M128 28 q6-10 0-18" stroke="#cfd8dc" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
    moth: `<path d="M76 58 Q30 14 14 44 Q4 78 52 88 Q66 78 76 70 Q86 78 100 88 Q148 78 138 44 Q122 14 76 58Z" fill="${P.rose}"/><circle cx="42" cy="52" r="11" fill="#ffd6e7"/><circle cx="110" cy="52" r="11" fill="#ffd6e7"/><ellipse cx="76" cy="82" rx="15" ry="34" fill="#6b4460"/>${eyes(68,84,62,4)}<path d="M68 44 Q54 24 38 22 M84 44 Q98 24 114 22" stroke="#6b4460" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    knight: `<path d="M48 118 L54 62 L102 62 L108 118Z" fill="#6e7b8b"/><path d="M54 62 Q52 26 78 20 Q104 26 102 62Z" fill="#93a5b8"/><rect x="60" y="42" width="36" height="8" rx="4" fill="${P.ink}"/>${eyes(69,87,46,3,'#ffb84d')}<path d="M78 20 Q96 2 116 10 Q100 22 84 30Z" fill="${P.coral}"/><path d="M108 70 L140 34" stroke="#d7e3ee" stroke-width="7" stroke-linecap="round"/><path d="M44 72 Q24 84 30 112 Q44 118 52 106Z" fill="#54626f"/><circle cx="78" cy="86" r="11" fill="${P.amber}"/>`,
    spider: `<ellipse cx="78" cy="82" rx="34" ry="30" fill="#4a3b5c"/><circle cx="78" cy="52" r="20" fill="#5d4a73"/>${eyes(68,88,50,4.6,'#ff7a5c')}<circle cx="58" cy="60" r="3" fill="#ffd166"/><circle cx="98" cy="60" r="3" fill="#ffd166"/><path d="M50 70 L16 48 M46 88 L10 88 M52 104 L24 122 M106 70 L140 48 M110 88 L146 88 M104 104 L132 122" stroke="#4a3b5c" stroke-width="8" stroke-linecap="round"/><path d="M78 66 v34 M60 76 h36" stroke="${P.paper}" stroke-width="4" opacity=".65"/>`,
    golem: `<path d="M42 118 L48 54 Q78 38 108 54 L114 118Z" fill="#c98f4e"/><path d="M56 54 Q58 26 78 24 Q98 26 100 54Z" fill="#e0aa63"/>${eyes(67,89,42,4,'#5b3413')}<path d="M48 70 L18 96 M108 70 L138 96" stroke="#c98f4e" stroke-width="17" stroke-linecap="round"/><path d="M60 78 q18 10 36 0 M58 98 q20 10 40 0" stroke="#9c6a33" stroke-width="5" fill="none"/><circle cx="78" cy="88" r="9" fill="${P.coral}"/>`,
    warden: `<path d="M40 122 L50 46 Q78 26 106 46 L116 122 Q78 108 40 122Z" fill="#26324d"/><path d="M58 46 Q78 24 98 46 L94 84 Q78 94 62 84Z" fill="${P.bone}"/>${eyes(68,88,58,4.6,'#ffb84d')}<path d="M64 76 Q78 84 92 76" stroke="${P.ink}" stroke-width="4" fill="none"/><path d="M50 44 Q30 10 8 16 Q26 34 40 58 M106 44 Q126 10 148 16 Q130 34 116 58" fill="${P.violet}" opacity=".9"/><rect x="118" y="58" width="24" height="34" rx="5" fill="#3a2c18"/><circle cx="130" cy="75" r="10" fill="${P.amber}"/><path d="M112 66 L122 62" stroke="#26324d" stroke-width="9" stroke-linecap="round"/><circle cx="78" cy="104" r="8" fill="${P.amber}"/>`,
    hero: `<path d="M52 122 L58 58 Q78 44 98 58 L104 122 Q78 112 52 122Z" fill="#175e63"/><path d="M62 56 Q64 30 78 28 Q92 30 94 56 Q78 66 62 56Z" fill="#f0c8a0"/><path d="M58 44 Q78 18 100 40 Q104 22 92 12 Q70 8 58 28Z" fill="#ffb84d"/>${eyes(70,86,48,3.2,'#26324d')}<path d="M70 60 Q78 65 86 60" stroke="#8a5a44" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M100 74 L124 66" stroke="#175e63" stroke-width="10" stroke-linecap="round"/><rect x="120" y="46" width="24" height="32" rx="5" fill="#3a2c18"/><circle cx="132" cy="62" r="9" fill="#ffd166"/><path d="M56 76 L36 96" stroke="#175e63" stroke-width="10" stroke-linecap="round"/><circle cx="78" cy="88" r="7" fill="#ffd166"/>`,
  };
  return `<svg viewBox="0 0 156 130" class="creature-svg" aria-hidden="true">${art[kind] || art.grub}</svg>`;
}

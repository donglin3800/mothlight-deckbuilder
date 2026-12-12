// MOTHLIGHT — a roguelike deckbuilder. You are the last lamplighter of a drowned
// library; climb nine floors of moth-eaten rooms, build a deck of light, and
// face the Lamp Warden. Combat, map, shop, rest, events, relics and a boss.
import { CARDS, REWARD_POOL, RARE, ENEMIES, ENCOUNTERS, ELITES, RELICS, EVENTS } from './data.js';
import { creature, icon } from './art.js';
import { sound } from './audio.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || (Date.now() % 100000));
function rng() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let run = null;      // persistent run state
let combat = null;   // current fight, or null
let screen = 'title';
let selected = -1;   // hand index awaiting a target
let uid = 1;
const inst = (id) => ({ uid: uid++, id });

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400);
}
function hasRelic(id) { return run.relics.some((r) => r.id === id); }

function newRun() {
  seed = Number(params.get('seed') || (Date.now() % 100000));
  run = {
    hp: 72, maxHp: 72, gold: 60, floor: 0, kills: 0, cardsPlayed: 0,
    deck: ['jab','jab','jab','jab','guard','guard','guard','guard','sweep','brace'].map(inst),
    relics: [], map: buildMap(), current: null, visited: new Set(),
  };
  combat = null; selected = -1;
  renderTop(); showMap();
}
function buildMap() {
  const rows = [];
  const kinds = ['fight','fight','fight','event','shop','rest','elite'];
  for (let r = 0; r < 9; r++) {
    if (r === 8) { rows.push([{ row: r, col: 1, kind: 'boss', next: [] }]); continue; }
    const row = [0, 1, 2].map((col) => {
      let kind = r === 0 ? 'fight' : pick(kinds);
      if (r < 3 && kind === 'elite') kind = 'fight';
      if (r === 7) kind = col === 1 ? 'rest' : pick(['elite','shop','fight']);
      return { row: r, col, kind, next: [] };
    });
    rows.push(row);
  }
  for (let r = 0; r < 8; r++) {
    for (const n of rows[r]) {
      const targets = rows[r + 1].filter((m) => Math.abs(m.col - n.col) <= 1);
      n.next = shuffle([...targets]).slice(0, Math.min(2, targets.length));
    }
    // guarantee every next-row node is reachable from somewhere
    for (const m of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(m))) {
        const from = rows[r].reduce((a, b) => Math.abs(b.col - m.col) < Math.abs(a.col - m.col) ? b : a);
        from.next.push(m);
      }
    }
  }
  return rows;
}
function availableNodes() {
  if (!run.current) return run.map[0];
  return run.current.next;
}

function renderTop() {
  $('#run-stats').innerHTML = run ? `
    <span class="stat-hp">♥ <b>${run.hp}</b>/${run.maxHp} HP</span>
    <span class="stat-gold">◉ <b>${run.gold}</b> gold</span>
    <span class="stat-floor">Floor <b>${Math.min(run.floor + 1, 9)}</b> / 9</span>
    <span>Deck <b>${run.deck.length}</b> cards</span>
    <span class="relic-row">${run.relics.map((r) => `<span class="relic" title="${esc(r.text)}">${icon(r.icon, 16)}${esc(r.name)}</span>`).join('')}</span>` : '';
}

function cardHTML(c, opts = {}) {
  const d = CARDS[c.id ?? c];
  const afford = opts.energy === undefined || d.cost <= opts.energy;
  return `<button type="button" class="card ${d.kind} ${RARE.has(c.id ?? c) ? 'rare' : ''} ${afford ? '' : 'unaffordable'} ${opts.selected ? 'selected' : ''}"
    ${opts.attrs || ''} aria-label="${esc(d.name)}">
    <span class="cost">${d.cost}</span>
    <span class="cname">${esc(d.name)}</span>
    <span class="cart">${icon(d.icon, 46)}</span>
    <span class="ckind">${d.kind}${RARE.has(c.id ?? c) ? ' · rare' : ''}</span>
    <span class="ctext">${esc(d.text)}</span>
    ${opts.hotkey ? `<span class="hotkey">[${opts.hotkey}]</span>` : ''}
  </button>`;
}

/* ---------------- title ---------------- */
function showTitle() {
  screen = 'title'; run = null; combat = null; renderTop();
  stage.innerHTML = `<div class="title-wrap">
    <div class="title-moon">🦋</div>
    <h1 class="game-title">MOTHLIGHT</h1>
    <p class="tagline">The library drowned. The moths kept the light. Climb nine floors and take it back.</p>
    <div class="title-cards">${['flare','moths','finale'].map((id) => cardHTML(id)).join('')}</div>
    <button class="btn btn-primary btn-big" id="start">Begin the climb</button>
    <div class="howto">
      <div><h3>🃏 Build your deck</h3><p>Start with 10 cards. Win fights to draft from 26 more — burn, thorns, moths, a pocket furnace. Thin your deck at shops and shrines.</p></div>
      <div><h3>🗺️ Choose your route</h3><p>A branching map of fights, elites, shops, rests and strange events. Every path ends at the Lamp Warden on floor nine.</p></div>
      <div><h3>👁️ Read their intents</h3><p>Enemies telegraph every move. Spend 3 energy a turn, stack Block, time your Vulnerable — then end your turn and brace.</p></div>
    </div>
    <p style="color:var(--muted)">Mouse or keyboard: <kbd>1</kbd>–<kbd>9</kbd> play a card · <kbd>Space</kbd> end turn · <kbd>D</kbd> deck · <kbd>M</kbd> map</p>
  </div>`;
  $('#start').onclick = () => { sound('win'); newRun(); };
}

/* ---------------- map ---------------- */
const NODE_META = {
  fight: ['⚔️', 'Fight', '#ff7a5c'], elite: ['💀', 'Elite', '#ef6f9c'], shop: ['🪙', 'Shop', '#ffd166'],
  rest: ['🕯️', 'Rest', '#2ec4b6'], event: ['🦋', 'Event', '#9b7ede'], boss: ['👑', 'The Lamp Warden', '#ffb84d'],
};
function mapSVG(interactive) {
  const W = 980, H = 505, x = (c) => 240 + c * 250, y = (r) => H - 40 - r * 54;
  let edges = '', nodes = '';
  const avail = interactive ? availableNodes() : [];
  for (const row of run.map) for (const n of row) for (const m of n.next) {
    const lit = run.visited.has(n) && (run.current === m || run.visited.has(m));
    edges += `<line x1="${x(n.col)}" y1="${y(n.row)}" x2="${x(m.col)}" y2="${y(m.row)}" stroke="${lit ? '#ffd166' : 'rgba(243,229,195,.28)'}" stroke-width="${lit ? 3.4 : 2}" stroke-dasharray="${lit ? '' : '5 6'}"/>`;
  }
  for (const row of run.map) for (const n of row) {
    const [glyph, label, colour] = NODE_META[n.kind];
    const state = run.visited.has(n) ? 'done' : avail.includes(n) ? 'available' : 'locked';
    const r = n.kind === 'boss' ? 31 : 22;
    nodes += `<g class="node ${state}" data-row="${n.row}" data-col="${n.col}">
      <circle cx="${x(n.col)}" cy="${y(n.row)}" r="${r}" fill="#1b2740" stroke="${colour}"/>
      <text x="${x(n.col)}" y="${y(n.row)}">${glyph}</text>
      <text class="nlabel" x="${x(n.col) + r + 7}" y="${y(n.row)}" style="text-anchor:start">${label}</text></g>`;
  }
  return `<svg class="map-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the nine floors">${edges}${nodes}</svg>`;
}
function showMap() {
  screen = 'map'; combat = null; renderTop();
  stage.innerHTML = `<div class="panel">
    <h2>${run.current ? 'The stairwell landing' : 'Floor one — the flooded stacks'}</h2>
    <p class="sub">Choose your next room. Elites guard relics; rests mend you; the Warden waits at the top with your light in his lantern.</p>
    <div class="map-wrap">${mapSVG(true)}</div>
    <div class="legend">${Object.values(NODE_META).map(([g, l]) => `<span>${g} ${l}</span>`).join('')}</div>
  </div>`;
  stage.querySelectorAll('.node.available').forEach((el) => {
    el.onclick = () => enterNode(run.map[+el.dataset.row][+el.dataset.col]);
  });
}
function enterNode(node) {
  run.current = node; run.visited.add(node); run.floor = node.row; renderTop();
  if (node.kind === 'fight') startCombat(pick(ENCOUNTERS), false);
  else if (node.kind === 'elite') startCombat(pick(ELITES), true);
  else if (node.kind === 'boss') startCombat(['warden'], true, true);
  else if (node.kind === 'shop') showShop();
  else if (node.kind === 'rest') showRest();
  else showEvent();
}

/* ---------------- combat ---------------- */
function makeEnemy(id, floor) {
  const d = ENEMIES[id];
  const hp = ri(d.hp[0], d.hp[1]) + (d.boss ? 0 : floor * 2);
  return { id, name: d.name, art: d.art, hp, maxHp: hp, block: 0, vuln: 0, weak: 0, burn: 0, strength: 0, moveIdx: ri(0, d.moves.length - 1), boss: !!d.boss };
}
function startCombat(ids, elite, boss = false) {
  screen = 'combat'; selected = -1;
  combat = {
    enemies: ids.map((id) => makeEnemy(id, run.floor)), elite, boss,
    draw: shuffle(run.deck.map((c) => ({ ...c }))), hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: 3 + (hasRelic('crown') ? 1 : 0), block: 0, strength: 0, thorns: 0,
    regen: 0, startBlock: 0, retain: false, turn: 0, lastPlayed: null, busy: false,
    firstAttackFree: hasRelic('boot'), firstAttackBonus: hasRelic('anvilr'),
    log: boss ? 'The Lamp Warden turns his lantern toward you. "Little moth," he says.' : elite ? 'Something large stirs between the shelves…' : 'Pages rustle. Something has noticed your light.',
  };
  if (hasRelic('brass')) combat.block += 8;
  if (hasRelic('phial')) combat.enemies.forEach((e) => e.burn += 3);
  beginTurn(true);
}
function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!combat.draw.length) { combat.draw = shuffle(combat.discard); combat.discard = []; }
    if (!combat.draw.length || combat.hand.length >= 10) return;
    combat.hand.push(combat.draw.pop());
  }
}
function beginTurn(first = false) {
  combat.turn++;
  if (!combat.retain) combat.block = 0;
  combat.retain = false;
  combat.energy = combat.maxEnergy;
  combat.firstAttackBonus = hasRelic('anvilr');
  if (combat.startBlock) combat.block += combat.startBlock;
  if (combat.regen) run.hp = Math.min(run.maxHp, run.hp + combat.regen);
  drawCards(5 + (first && hasRelic('lens') ? 1 : 0));
  renderCombat();
}
function intentOf(e) {
  const [kind, val] = ENEMIES[e.id].moves[e.moveIdx % ENEMIES[e.id].moves.length];
  const dmg = Math.max(0, Math.floor((val + e.strength) * (e.weak > 0 ? 0.75 : 1)));
  const text = {
    bite: `⚔️ Bite ${dmg}`, ink: `⚔️ Ink lance ${dmg}`, swoop: `⚔️ Swoop ${dmg}`, steam: `⚔️ Steam ${dmg}`,
    dust: `⚔️ Dust ${dmg}`, drain: `⚔️ Drain ${dmg}`, slash: `⚔️ Slash ${dmg}`, sting: `⚔️ Sting ${dmg}`,
    slam: `⚔️ Slam ${dmg}`, lash: `⚔️ Lantern lash ${dmg}`, nova: `🔥 Nova ${dmg}`,
    curl: '🛡️ Curl up', guardup: '🛡️ Guard up', curse: '🌑 Curse you', shriek: '🌑 Shriek (Weak)',
    boil: '💪 Boiling (+Strength)', melt: '💪 Melting (+Strength)', web: '🌑 Web (Weak)',
    summon: '🦋 Summon moths',
  }[kind] || kind;
  return { kind, val, dmg, text, buff: !text.startsWith('⚔️') && !text.startsWith('🔥') };
}
function chipsFor(e) {
  const c = [];
  if (e.block) c.push(`<span class="chip block">🛡️ ${e.block} Block</span>`);
  if (e.burn) c.push(`<span class="chip bad">🔥 ${e.burn} Burn</span>`);
  if (e.vuln) c.push(`<span class="chip bad">💔 ${e.vuln} Vulnerable</span>`);
  if (e.weak) c.push(`<span class="chip good">🌫️ ${e.weak} Weak</span>`);
  if (e.strength) c.push(`<span class="chip bad">💪 +${e.strength} Strength</span>`);
  return c.join('');
}
function renderCombat() {
  renderTop();
  const heroChips = [
    combat.block ? `<span class="chip block">🛡️ ${combat.block} Block</span>` : '',
    combat.strength ? `<span class="chip good">💪 +${combat.strength} Strength</span>` : '',
    combat.thorns ? `<span class="chip good">🌵 ${combat.thorns} Thorns</span>` : '',
    combat.regen ? `<span class="chip good">💚 Regen ${combat.regen}</span>` : '',
    combat.startBlock ? `<span class="chip good">🧱 ${combat.startBlock} Block/turn</span>` : '',
  ].join('');
  const needsTarget = selected >= 0;
  stage.innerHTML = `
  <div class="combat-head"><h2>${combat.boss ? '👑 The Lamp Warden' : combat.elite ? '💀 Elite encounter' : '⚔️ Combat'} · Turn ${combat.turn}</h2>
    <div id="combat-log">${esc(combat.log)}</div></div>
  <div class="arena"><div class="moon"></div>
    <svg class="towers" viewBox="0 0 1200 190" preserveAspectRatio="none"><path d="M0 190V90h70V50h40v140zM180 190V70h90v120zM1020 190V60h80v130zM900 190V100h70v90z" fill="#0a1220"/></svg>
    <div class="fighters">
      <div class="fighter hero-box" id="hero">
        <div class="intent buff">🕯️ You, the lamplighter</div>
        ${creature('hero')}
        <div class="fighter-name">Lamplighter</div>
        <div class="hpbar hero"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i><span>${run.hp} / ${run.maxHp}</span></div>
        <div class="chips">${heroChips}</div>
      </div>
      <div class="enemies">${combat.enemies.map((e, i) => `
        <div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${needsTarget && e.hp > 0 ? 'targetable' : ''}" data-enemy="${i}">
          <div class="intent ${intentOf(e).buff ? 'buff' : ''}">${e.hp > 0 ? intentOf(e).text : '💀 Defeated'}</div>
          ${creature(e.art)}
          <div class="fighter-name">${esc(e.name)}</div>
          <div class="hpbar"><i style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></i><span>${Math.max(0, e.hp)} / ${e.maxHp}</span></div>
          <div class="chips">${chipsFor(e)}</div>
        </div>`).join('')}
      </div>
    </div>
  </div>
  <div class="hand-zone">
    <div class="energy"><div class="energy-orb">${combat.energy}/${combat.maxEnergy}</div><small>ENERGY</small></div>
    <div class="piles">Draw pile<br><b>${combat.draw.length}</b><br>Discard<br><b>${combat.discard.length}</b></div>
    <div class="hand">${combat.hand.map((c, i) => cardHTML(c, { energy: combat.energy, selected: i === selected, hotkey: i + 1, attrs: `data-hand="${i}"` })).join('') || '<p style="color:var(--muted)">Your hand is empty.</p>'}</div>
    <div class="endturn"><button class="btn btn-primary btn-big" id="end-turn" ${combat.busy ? 'disabled' : ''}>End turn ⏎</button>
      <div style="color:var(--muted);margin-top:6px">${needsTarget ? 'Choose a target →' : 'Click a card, then a target'}</div></div>
  </div>`;
  stage.querySelectorAll('[data-hand]').forEach((el) => el.onclick = () => clickCard(+el.dataset.hand));
  stage.querySelectorAll('[data-enemy]').forEach((el) => el.onclick = () => { if (selected >= 0) playCard(selected, +el.dataset.enemy); });
  $('#end-turn').onclick = endTurn;
}
function floatText(selector, text, colour = '#ffd166') {
  const el = stage.querySelector(selector); if (!el) return;
  const s = document.createElement('span'); s.className = 'float-num'; s.textContent = text; s.style.color = colour;
  el.appendChild(s); el.classList.add('shake'); setTimeout(() => s.remove(), 1000);
}
function needsTarget(d) { return !d.all && !d.random && (d.dmg || d.weak || d.burn) && d.kind !== 'power'; }
function clickCard(i) {
  if (combat.busy) return;
  const d = CARDS[combat.hand[i].id];
  if (d.unplayable) { toast('Damp Wick cannot be played. It just sits there, damp.'); return; }
  const cost = combat.firstAttackFree && d.kind === 'attack' ? 0 : d.cost;
  if (cost > combat.energy) { toast('Not enough energy.'); sound('hurt'); return; }
  if (needsTarget(d) && combat.enemies.filter((e) => e.hp > 0).length > 1) {
    selected = selected === i ? -1 : i; renderCombat(); return;
  }
  playCard(i, combat.enemies.findIndex((e) => e.hp > 0));
}
function damageEnemy(e, amount, pierce = false) {
  let dmg = Math.floor(amount * (e.vuln > 0 ? 1.5 : 1));
  if (!pierce && e.block > 0) { const absorbed = Math.min(e.block, dmg); e.block -= absorbed; dmg -= absorbed; }
  e.hp -= dmg;
  return dmg;
}
function playCard(i, targetIdx, free = false) {
  const c = combat.hand[i]; if (!c) return;
  const d = CARDS[c.id];
  if (!free) {
    const cost = combat.firstAttackFree && d.kind === 'attack' ? 0 : d.cost;
    if (cost > combat.energy) { toast('Not enough energy.'); return; }
    combat.energy -= cost;
    if (d.kind === 'attack') combat.firstAttackFree = false;
  }
  combat.hand.splice(i, 1); selected = -1; run.cardsPlayed++;
  const alive = () => combat.enemies.filter((e) => e.hp > 0);
  const targets = d.all ? alive() : d.random ? [] : [combat.enemies[targetIdx]].filter(Boolean);
  let dealt = 0;
  if (d.dmg) {
    const hits = d.hits || 1;
    for (let h = 0; h < hits; h++) {
      const ts = d.random ? [pick(alive())].filter(Boolean) : targets.filter((e) => e.hp > 0);
      for (const e of ts) {
        let base = d.dmg + combat.strength + (combat.firstAttackBonus && d.kind === 'attack' ? 4 : 0);
        if (d.bonusBlock && e.block > 0) base += d.bonusBlock;
        dealt += damageEnemy(e, base, d.pierce);
      }
    }
    combat.firstAttackBonus = false;
    sound('hit');
  }
  for (const e of (d.all ? alive() : targets)) {
    if (d.vuln) e.vuln += d.vuln;
    if (d.weak) e.weak += d.weak;
    if (d.burn) e.burn += d.burn;
  }
  if (d.block) { combat.block += d.block; sound('block'); }
  if (d.energy) combat.energy += d.energy;
  if (d.draw) drawCards(d.draw);
  if (d.heal) run.hp = Math.min(run.maxHp, run.hp + d.heal);
  if (d.selfDmg) run.hp -= d.selfDmg;
  if (d.thorns) combat.thorns += d.thorns;
  if (d.strength) combat.strength += d.strength;
  if (d.regen) combat.regen += d.regen;
  if (d.startBlock) combat.startBlock += d.startBlock;
  if (d.retainBlock) combat.retain = true;
  if (d.discardRandom && combat.hand.length) combat.discard.push(combat.hand.splice(ri(0, combat.hand.length - 1), 1)[0]);
  if (d.exhaustHand && combat.hand.length) combat.exhaust.push(combat.hand.splice(ri(0, combat.hand.length - 1), 1)[0]);
  if (d.copyLast && combat.lastPlayed) {
    combat.hand.push(inst(combat.lastPlayed));
    playCard(combat.hand.length - 1, combat.enemies.findIndex((e) => e.hp > 0), true);
  }
  if (d.kind !== 'skill' || !d.copyLast) combat.lastPlayed = c.id;
  (d.exhaust ? combat.exhaust : combat.discard).push(c);
  combat.log = dealt ? `${d.name} deals ${dealt} damage.` : `You play ${d.name}.`;
  sound('play');
  if (checkCombatEnd()) return;
  renderCombat();
  if (dealt) floatText(`[data-enemy="${targetIdx}"]`, `-${dealt}`);
}
function hurtHero(amount) {
  let dmg = amount;
  if (combat.block > 0) { const absorbed = Math.min(combat.block, dmg); combat.block -= absorbed; dmg -= absorbed; }
  run.hp -= dmg;
  return dmg;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function endTurn() {
  if (!combat || combat.busy) return;
  combat.busy = true; selected = -1;
  combat.discard.push(...combat.hand); combat.hand = [];
  sound('turn'); renderCombat();
  for (const e of combat.enemies) {
    if (e.hp <= 0) continue;
    if (e.burn > 0) { e.hp -= e.burn; combat.log = `${e.name} burns for ${e.burn}.`; e.burn = Math.max(0, e.burn - 1); renderCombat(); await wait(420); if (checkCombatEnd()) return; if (e.hp <= 0) continue; }
    const intent = intentOf(e);
    e.moveIdx++;
    if (intent.dmg > 0) {
      const taken = hurtHero(intent.dmg);
      combat.log = `${e.name} hits you for ${taken}${taken < intent.dmg ? ` (${intent.dmg - taken} blocked)` : ''}.`;
      sound(taken ? 'hurt' : 'block');
      if (combat.thorns) e.hp -= combat.thorns;
    } else if (intent.kind === 'curl' || intent.kind === 'guardup') { e.block += e.boss ? 14 : 9; combat.log = `${e.name} guards up.`; }
    else if (intent.kind === 'curse') { combat.discard.push(inst('curse')); combat.log = `${e.name} slips a Damp Wick into your discard pile.`; }
    else if (intent.kind === 'shriek' || intent.kind === 'web') { combat.weakNext = true; combat.log = `${e.name} weakens your next turn (−1 energy).`; }
    else if (intent.kind === 'boil' || intent.kind === 'melt') { e.strength += 3; combat.log = `${e.name} grows stronger.`; }
    else if (intent.kind === 'summon' && combat.enemies.filter((x) => x.hp > 0).length < 3) {
      combat.enemies.push(makeEnemy('moth', run.floor)); combat.log = 'The Warden releases a Velvet Moth!';
    } else combat.log = `${e.name} watches you.`;
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    renderCombat();
    floatText('#hero', intent.dmg ? `-${intent.dmg}` : '·', '#ff9d8a');
    await wait(520);
    if (run.hp <= 0) return showEnd(false);
    if (checkCombatEnd()) return;
  }
  combat.busy = false;
  beginTurn();
  if (combat.weakNext) { combat.energy = Math.max(0, combat.energy - 1); combat.weakNext = false; renderCombat(); }
}
function checkCombatEnd() {
  if (run.hp <= 0) { showEnd(false); return true; }
  if (combat.enemies.every((e) => e.hp <= 0)) {
    run.kills += combat.enemies.length;
    if (hasRelic('heart')) run.hp = Math.min(run.maxHp, run.hp + 4);
    sound('win');
    if (combat.boss) showEnd(true); else showReward();
    return true;
  }
  return false;
}

/* ---------------- rewards & rooms ---------------- */
function draftChoices(n = 3, rareBoost = false) {
  const pool = shuffle([...REWARD_POOL]);
  const out = [];
  for (const id of pool) {
    if (out.length >= n) break;
    if (RARE.has(id) && rng() > (rareBoost ? 0.75 : 0.3)) continue;
    out.push(id);
  }
  while (out.length < n) out.push(pick(REWARD_POOL));
  return out;
}
function gainRelic() {
  const left = RELICS.filter((r) => !hasRelic(r.id));
  if (!left.length) { run.gold += 60; return null; }
  const r = pick(left); run.relics.push(r);
  if (r.id === 'crown') run.deck.push(inst('curse'));
  return r;
}
function showReward() {
  screen = 'reward';
  const gold = Math.round(ri(18, 32) * (combat.elite ? 1.8 : 1) * (hasRelic('coin') ? 1.25 : 1));
  run.gold += gold;
  const relic = combat.elite ? gainRelic() : null;
  const choices = draftChoices(3, combat.elite);
  renderTop(); sound('coin');
  stage.innerHTML = `<div class="panel" style="text-align:center">
    <div class="big-emoji">✨</div>
    <h2>Victory — the room goes quiet</h2>
    <p class="sub">You gather <b style="color:var(--gold)">${gold} gold</b>${relic ? ` and the relic <b>${esc(relic.name)}</b> (${esc(relic.text)})` : ''}.<br>Add one card to your deck, or skip to keep it lean.</p>
    <div class="reward-row">${choices.map((id) => cardHTML(id, { attrs: `data-pick="${id}"` })).join('')}</div>
    <button class="btn" id="skip">Skip — keep the deck lean</button>
  </div>`;
  stage.querySelectorAll('[data-pick]').forEach((el) => el.onclick = () => {
    run.deck.push(inst(el.dataset.pick)); toast(`${CARDS[el.dataset.pick].name} added to your deck.`); sound('pick'); showMap();
  });
  $('#skip').onclick = showMap;
}
function showShop() {
  screen = 'shop';
  const stock = draftChoices(4).map((id) => ({ id, price: RARE.has(id) ? ri(95, 130) : ri(45, 80), sold: false }));
  let removalPrice = 50;
  const draw = () => {
    renderTop();
    stage.innerHTML = `<div class="panel" style="text-align:center">
      <div class="big-emoji">🪙</div><h2>The Moth Merchant</h2>
      <p class="sub">"Light for gold, gold for light," she clicks. You have <b style="color:var(--gold)">${run.gold} gold</b>.</p>
      <div class="shop-grid">${stock.map((s, i) => `<div class="shop-item">${cardHTML(s.id, { attrs: `data-buy="${i}" ${s.sold ? 'disabled style="opacity:.35"' : ''}` })}
        <div class="price">${s.sold ? 'Sold' : `◉ ${s.price} gold`}</div></div>`).join('')}</div>
      <div class="choices">
        <button class="choice-card" id="remove"><h3>✂️ Remove a card — ◉ ${removalPrice}</h3><p>A leaner deck draws its best cards more often.</p></button>
        <button class="choice-card" id="tonic"><h3>🧪 Ember tonic — ◉ 40</h3><p>Heal 20 HP right now.</p></button>
      </div>
      <button class="btn btn-primary btn-big" id="leave">Leave the shop</button></div>`;
    stage.querySelectorAll('[data-buy]').forEach((el) => el.onclick = () => {
      const s = stock[+el.dataset.buy];
      if (s.sold) return;
      if (run.gold < s.price) { toast('Not enough gold.'); return; }
      run.gold -= s.price; s.sold = true; run.deck.push(inst(s.id)); sound('coin'); draw();
    });
    $('#remove').onclick = () => {
      if (run.gold < removalPrice) { toast('Not enough gold.'); return; }
      pickCardFromDeck('Remove which card?', (c) => { run.gold -= removalPrice; removalPrice += 25; run.deck = run.deck.filter((x) => x.uid !== c.uid); draw(); });
    };
    $('#tonic').onclick = () => {
      if (run.gold < 40) { toast('Not enough gold.'); return; }
      run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 20); sound('pick'); draw();
    };
    $('#leave').onclick = showMap;
  };
  draw();
}
function showRest() {
  screen = 'rest'; renderTop();
  stage.innerHTML = `<div class="panel" style="text-align:center">
    <div class="big-emoji">🕯️</div><h2>A candlelit alcove</h2>
    <p class="sub">Someone kept this corner dry. A kettle, a blanket, a whetstone for paper. Choose one.</p>
    <div class="choices">
      <button class="choice-card" id="heal"><h3>💤 Rest</h3><p>Heal ${Math.floor(run.maxHp * 0.32)} HP (32% of max).</p></button>
      <button class="choice-card" id="trim"><h3>✂️ Trim the deck</h3><p>Remove one card permanently. Consistency is power.</p></button>
      <button class="choice-card" id="train"><h3>🔥 Train</h3><p>Gain +6 max HP and heal 6. The climb makes you harder to extinguish.</p></button>
    </div></div>`;
  $('#heal').onclick = () => { run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.32)); sound('win'); showMap(); };
  $('#train').onclick = () => { run.maxHp += 6; run.hp += 6; sound('win'); showMap(); };
  $('#trim').onclick = () => pickCardFromDeck('Remove which card?', (c) => { run.deck = run.deck.filter((x) => x.uid !== c.uid); showMap(); });
}
function showEvent() {
  screen = 'event'; renderTop();
  const ev = pick(EVENTS);
  stage.innerHTML = `<div class="panel" style="text-align:center">
    <div class="big-emoji">🦋</div><h2>${esc(ev.title)}</h2>
    <p class="sub" style="max-width:720px;margin-left:auto;margin-right:auto">${esc(ev.body)}</p>
    <div class="choices">${ev.choices.map(([label, act], i) => `<button class="choice-card" data-ev="${i}"><h3>${esc(label)}</h3></button>`).join('')}</div>
  </div>`;
  stage.querySelectorAll('[data-ev]').forEach((el) => el.onclick = () => {
    const act = ev.choices[+el.dataset.ev][1];
    if (act === 'rare') { run.hp -= 6; const id = pick([...RARE]); run.deck.push(inst(id)); toast(`You gain ${CARDS[id].name}.`); }
    else if (act === 'gold') { run.gold += 40; toast('+40 gold.'); }
    else if (act === 'feed') { if (run.gold >= 30) { run.gold -= 30; run.hp = Math.min(run.maxHp, run.hp + 18); } else toast('The moth waits. You have no gold.'); }
    else if (act === 'relic') { run.maxHp += 2; run.hp += 2; const r = gainRelic(); toast(r ? `Relic: ${r.name}` : '+60 gold instead.'); }
    else if (act === 'card') { const id = pick(REWARD_POOL); run.deck.push(inst(id)); toast(`You gain ${CARDS[id].name}.`); }
    else if (act === 'remove') { pickCardFromDeck('The moth eats which card?', (c) => { run.deck = run.deck.filter((x) => x.uid !== c.uid); showMap(); }); return; }
    sound('pick');
    if (run.hp <= 0) showEnd(false); else showMap();
  });
}
function showEnd(won) {
  screen = 'end'; combat = null; renderTop(); sound(won ? 'win' : 'lose');
  stage.innerHTML = `<div class="panel" style="text-align:center">
    <div class="big-emoji">${won ? '🌅' : '🌑'}</div>
    <h2>${won ? 'Dawn over the drowned library' : 'Your light goes out'}</h2>
    <p class="sub" style="max-width:680px;margin-left:auto;margin-right:auto">${won
      ? 'The Warden bows, sets down his lantern, and becomes a thousand ordinary moths. You hang the light where the whole flooded city can see it.'
      : 'The moths gather, gentle as snow, and carry your lantern up without you. The library keeps another secret.'}</p>
    <div class="end-stats"><span>Floor reached <b>${Math.min(run.floor + 1, 9)}</b></span><span>Enemies defeated <b>${run.kills}</b></span>
    <span>Cards played <b>${run.cardsPlayed}</b></span><span>Deck size <b>${run.deck.length}</b></span><span>Gold <b>${run.gold}</b></span></div>
    <div class="deck-grid">${run.deck.map((c) => cardHTML(c)).join('')}</div>
    <button class="btn btn-primary btn-big" id="again">Climb again</button>
  </div>`;
  $('#again').onclick = newRun;
}

/* ---------------- overlays & keys ---------------- */
function openOverlay(html) { const o = $('#overlay'); o.innerHTML = `<div class="overlay-box">${html}</div>`; o.hidden = false; }
function closeOverlay() { $('#overlay').hidden = true; }
function pickCardFromDeck(title, done) {
  openOverlay(`<h2>${esc(title)}</h2><div class="deck-grid">${run.deck.map((c, i) => cardHTML(c, { attrs: `data-del="${i}"` })).join('')}</div>
    <button class="btn" id="ov-close">Cancel</button>`);
  $('#overlay').querySelectorAll('[data-del]').forEach((el) => el.onclick = () => { closeOverlay(); done(run.deck[+el.dataset.del]); });
  $('#ov-close').onclick = closeOverlay;
}
$('#overlay').addEventListener('click', (e) => { if (e.target.id === 'overlay') closeOverlay(); });
$('#btn-deck').onclick = () => {
  if (!run) return toast('Start a run first.');
  const piles = combat ? `<p style="color:var(--muted)">In combat — draw pile ${combat.draw.length} · hand ${combat.hand.length} · discard ${combat.discard.length} · exhausted ${combat.exhaust.length}</p>` : '';
  openOverlay(`<h2>Your deck (${run.deck.length} cards)</h2>${piles}<div class="deck-grid">${[...run.deck].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost).map((c) => cardHTML(c)).join('')}</div>
    <button class="btn btn-primary" id="ov-close">Close</button>`);
  $('#ov-close').onclick = closeOverlay;
};
$('#btn-map').onclick = () => {
  if (!run) return toast('Start a run first.');
  openOverlay(`<h2>The nine floors</h2>${mapSVG(false)}<button class="btn btn-primary" id="ov-close">Close</button>`);
  $('#ov-close').onclick = closeOverlay;
};
$('#btn-help').onclick = () => {
  openOverlay(`<h2>How to play MOTHLIGHT</h2>
    <p style="color:var(--muted);line-height:1.65">Climb 9 floors on the branching map and defeat the Lamp Warden.<br>
    <b style="color:#fff">Combat:</b> you draw 5 cards and gain 3 energy each turn. Click a card; attacks ask you to click a target.
    Enemy <b style="color:#fff">intents</b> above their heads show exactly what they will do — block the big hits, race the buffs.<br>
    <b style="color:#fff">Keywords:</b> Block absorbs damage and fades each turn · Burn ticks at the enemy's turn start ·
    Vulnerable = +50% damage taken · Weak = −25% damage dealt · Exhaust removes a card for the combat.<br>
    <b style="color:#fff">Deckbuilding:</b> draft a card after fights, buy and remove cards at shops, rest to heal or trim,
    take elites for relics. A small deck of strong cards beats a big deck of everything.<br>
    <b style="color:#fff">Keys:</b> 1–9 play a card · Space ends the turn · D deck · M map · Esc closes panels.</p>
    <button class="btn btn-primary" id="ov-close">Back to the climb</button>`);
  $('#ov-close').onclick = closeOverlay;
};
$('#btn-new').onclick = () => { if (confirm('Abandon this run and start a new climb?')) newRun(); };
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return closeOverlay();
  if (!$('#overlay').hidden) return;
  if (e.key === 'd' || e.key === 'D') return $('#btn-deck').click();
  if (e.key === 'm' || e.key === 'M') return $('#btn-map').click();
  if (screen !== 'combat' || !combat) return;
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endTurn(); }
  const n = Number(e.key);
  if (n >= 1 && n <= combat.hand.length) clickCard(n - 1);
});

/* ---------------- screenshot staging (?shot=…) ----------------
   Real game states, staged deterministically so screenshots show actual play. */
function stageShot(kind) {
  newRun();
  if (kind === 'map') {
    run.current = run.map[2][1]; run.visited = new Set([run.map[0][1], run.map[1][1], run.map[2][1]]);
    run.floor = 2; run.gold = 118; run.hp = 58;
    run.relics = [RELICS[0], RELICS[3]];
    run.deck.push(inst('flare'), inst('ember'), inst('wall'));
    showMap(); return;
  }
  run.floor = kind === 'boss' ? 8 : 4;
  run.hp = kind === 'boss' ? 49 : 61; run.gold = 143;
  run.relics = [RELICS[0], RELICS[1], RELICS[5]];
  run.deck.push(inst('flare'), inst('moths'), inst('bellows'), inst('cocoon'));
  startCombat(kind === 'boss' ? ['warden', 'moth'] : ['knight', 'moth'], kind === 'boss', kind === 'boss');
  combat.turn = 3; combat.block = 11; combat.strength = 2; combat.thorns = 3;
  combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * 0.62);
  combat.enemies[0].burn = 4; combat.enemies[0].vuln = 2;
  if (combat.enemies[1]) combat.enemies[1].hp = Math.floor(combat.enemies[1].maxHp * 0.8);
  combat.hand = ['flare', 'cocoon', 'moths', 'jab', 'oil'].map(inst);
  combat.energy = 3;
  combat.log = kind === 'boss' ? '"Little moth," says the Warden. "That light was never yours."' : 'The Ashen Knight raises his blade — 13 damage incoming. Your move.';
  if (kind === 'reward') { combat.elite = true; showReward(); return; }
  renderCombat();
}
const shot = params.get('shot');
if (shot) stageShot(shot); else showTitle();

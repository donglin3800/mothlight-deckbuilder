// MOTHLIGHT card pool. Every card is data: the combat engine reads these fields,
// so new cards never need new engine code. kind drives colour and targeting.
export const CARDS = {
  jab:      { name:'Lantern Jab', cost:1, kind:'attack', icon:'flame', dmg:7, text:'Deal 7 damage.' },
  guard:    { name:'Glass Guard', cost:1, kind:'skill', icon:'shield', block:7, text:'Gain 7 Block.' },
  sweep:    { name:'Cinder Sweep', cost:1, kind:'attack', icon:'wave', dmg:5, all:true, text:'Deal 5 damage to ALL enemies.' },
  poke:     { name:'Wick Poke', cost:0, kind:'attack', icon:'spark', dmg:4, text:'Deal 4 damage.' },
  brace:    { name:'Iron Wick', cost:1, kind:'skill', icon:'shield', block:5, draw:1, text:'Gain 5 Block. Draw 1 card.' },
  flare:    { name:'Sudden Flare', cost:2, kind:'attack', icon:'burst', dmg:14, vuln:1, text:'Deal 14 damage. Apply 1 Vulnerable.' },
  soot:     { name:'Soot Veil', cost:1, kind:'skill', icon:'moon', weak:2, text:'Apply 2 Weak to an enemy.' },
  ember:    { name:'Kindle', cost:1, kind:'skill', icon:'flame', burn:4, text:'Apply 4 Burn. Burn ticks at turn start.' },
  twin:     { name:'Twin Candles', cost:1, kind:'attack', icon:'twin', dmg:4, hits:2, text:'Deal 4 damage twice.' },
  shatter:  { name:'Shatterpane', cost:2, kind:'attack', icon:'shard', dmg:9, bonusBlock:9, text:'Deal 9 damage. If the enemy has Block, deal 9 more.' },
  oil:      { name:'Lamp Oil', cost:0, kind:'skill', icon:'drop', energy:1, exhaust:true, text:'Gain 1 Energy. Exhaust.' },
  study:    { name:'Read the Dark', cost:1, kind:'skill', icon:'eye', draw:3, text:'Draw 3 cards.' },
  wall:     { name:'Chimney Wall', cost:2, kind:'skill', icon:'wall', block:16, text:'Gain 16 Block.' },
  moths:    { name:'Release the Moths', cost:2, kind:'attack', icon:'moth', dmg:3, hits:4, text:'Deal 3 damage 4 times to random enemies.', random:true },
  siphon:   { name:'Siphon Wick', cost:1, kind:'attack', icon:'drop', dmg:6, heal:3, text:'Deal 6 damage. Heal 3 HP.' },
  anvil:    { name:'Falling Anvil', cost:3, kind:'attack', icon:'anvil', dmg:26, text:'Deal 26 damage.' },
  mirror:   { name:'Mirror Shard', cost:1, kind:'skill', icon:'mirror', block:4, thorns:3, text:'Gain 4 Block and 3 Thorns this combat.' },
  bellows:  { name:'Bellows', cost:1, kind:'power', icon:'wind', strength:2, text:'Gain 2 Strength for this combat.' },
  halo:     { name:'Moth Halo', cost:2, kind:'power', icon:'halo', regen:2, text:'At the start of your turn, heal 2 HP.' },
  furnace:  { name:'Pocket Furnace', cost:2, kind:'power', icon:'furnace', startBlock:6, text:'At the start of your turn, gain 6 Block.' },
  gamble:   { name:'Loaded Die', cost:0, kind:'skill', icon:'die', draw:2, discardRandom:1, text:'Draw 2 cards. Discard 1 at random.' },
  purge:    { name:'Clean Burn', cost:1, kind:'skill', icon:'burst', exhaustHand:true, block:8, text:'Gain 8 Block. Exhaust a random card in hand.' },
  finale:   { name:'Grand Illumination', cost:3, kind:'attack', icon:'sun', dmg:12, all:true, burn:3, text:'Deal 12 damage and 3 Burn to ALL enemies.' },
  needle:   { name:'Silver Needle', cost:1, kind:'attack', icon:'needle', dmg:5, pierce:true, vuln:2, text:'Deal 5 damage through Block. Apply 2 Vulnerable.' },
  cocoon:   { name:'Silk Cocoon', cost:1, kind:'skill', icon:'cocoon', block:9, retainBlock:true, text:'Gain 9 Block. Your Block is not lost next turn.' },
  swarm:    { name:'Paper Swarm', cost:1, kind:'attack', icon:'paper', dmg:2, hits:3, all:false, text:'Deal 2 damage 3 times.' },
  tithe:    { name:'Blood Tithe', cost:0, kind:'skill', icon:'drop', selfDmg:3, energy:2, text:'Lose 3 HP. Gain 2 Energy.' },
  encore:   { name:'Encore', cost:1, kind:'skill', icon:'star', copyLast:true, exhaust:true, text:'Play a copy of the last card you played. Exhaust.' },
  curse:    { name:'Damp Wick', cost:1, kind:'curse', icon:'moon', unplayable:true, text:'Unplayable. Clogs your hand.' },
};
export const REWARD_POOL = ['sweep','poke','brace','flare','soot','ember','twin','shatter','oil','study','wall','moths','siphon','anvil','mirror','bellows','halo','furnace','gamble','purge','finale','needle','cocoon','swarm','tithe','encore'];
export const RARE = new Set(['anvil','finale','halo','furnace','encore','moths']);

export const ENEMIES = {
  grub:    { name:'Paper Grub', hp:[24,30], art:'grub', moves:[['bite',7],['bite',7],['curl',6]] },
  scribe:  { name:'Hollow Scribe', hp:[30,38], art:'scribe', moves:[['ink',8],['curse',0],['ink',10]] },
  bat:     { name:'Chimney Bat', hp:[22,28], art:'bat', moves:[['swoop',6],['swoop',6],['shriek',0]] },
  kettle:  { name:'Angry Kettle', hp:[40,48], art:'kettle', moves:[['steam',9],['boil',0],['steam',12]] },
  moth:    { name:'Velvet Moth', hp:[28,36], art:'moth', moves:[['dust',5],['drain',7],['dust',5]] },
  knight:  { name:'Ashen Knight', hp:[52,62], art:'knight', moves:[['slash',11],['guardup',10],['slash',13]] },
  spider:  { name:'Index Spider', hp:[34,42], art:'spider', moves:[['sting',8],['web',0],['sting',10]] },
  golem:   { name:'Wax Golem', hp:[58,70], art:'golem', moves:[['slam',14],['melt',0],['slam',16]] },
  warden:  { name:'The Lamp Warden', hp:[118,118], art:'warden', boss:true, moves:[['lash',13],['summon',0],['nova',18],['guardup',14]] },
};
export const ENCOUNTERS = [
  ['grub'], ['bat','bat'], ['scribe'], ['grub','moth'], ['kettle'],
  ['spider','bat'], ['knight'], ['moth','scribe'], ['golem'], ['knight','bat'],
];
export const ELITES = [['knight','scribe'], ['golem','moth'], ['kettle','kettle']];

export const RELICS = [
  { id:'brass', name:'Brass Key', icon:'key', text:'Start each combat with 8 Block.' },
  { id:'phial', name:'Ember Phial', icon:'drop', text:'Enemies start combat with 3 Burn.' },
  { id:'lens', name:'Cracked Lens', icon:'eye', text:'Draw 1 extra card on turn 1.' },
  { id:'heart', name:'Paper Heart', icon:'heart', text:'Heal 4 HP after each combat.' },
  { id:'coin', name:'Two-Headed Coin', icon:'die', text:'Gain 25% more gold.' },
  { id:'boot', name:'Soot Boots', icon:'wind', text:'The first attack each combat costs 0.' },
  { id:'crown', name:'Moth Crown', icon:'halo', text:'+1 Energy every turn. Start with a Damp Wick curse.' },
  { id:'anvilr', name:'Pocket Anvil', icon:'anvil', text:'Your first attack each turn deals +4.' },
];

export const EVENTS = [
  { title:'The Drowned Confessional', body:'A booth of black wood stands in ankle-deep ink. Something inside is breathing in iambic pentameter. It offers to trade a memory for a secret.',
    choices:[['Trade a memory (−6 HP, gain a rare card)','rare'],['Listen at the grate (gain 40 gold)','gold'],['Walk away','leave']] },
  { title:'A Moth the Size of a Dog', body:'It regards you with enormous, gentle eyes. Its wings are covered in tiny handwriting. One wing flutters toward your deck, the other toward your purse.',
    choices:[['Let it read your deck (remove a card)','remove'],['Feed it 30 gold (heal 18 HP)','feed'],['Shoo it gently','leave']] },
  { title:'The Staircase That Counts', body:'Each step whispers a number as you pass. The numbers are getting smaller. At the landing, a shrine of melted candles waits for an offering of strength.',
    choices:[['Offer strength (+2 max HP, gain a relic)','relic'],['Count backwards (gain a random card)','card'],['Hurry past','leave']] },
];

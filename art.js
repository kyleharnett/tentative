/* Tentative – drawings, colours and names */
var INK = '#1B2A2A';
function svg(vb, body, cls) { return '<svg viewBox="' + vb + '" class="' + (cls || '') + '" aria-hidden="true">' + body + '</svg>'; }
/* Artwork in img/ is rendered from the Blender scripts in tools/art. */
var TENTS = {
  ridge: { name: 'Ridge tent' }, dome: { name: 'Dome', cost: 15 }, bell: { name: 'Bell tent', cost: 25 }, van: { name: 'Caravan', cost: 40 },
  pumpkin: { name: 'Pumpkin', cost: 50 }, rocket: { name: 'Rocket', cost: 65 }, castle: { name: 'Castle', cost: 80 }, ufo: { name: 'Flying saucer', cost: 100 },
  igloo: { name: 'Igloo', event: 'winter' }, tulip: { name: 'Tulip tent', event: 'spring' }, hut: { name: 'Beach hut', event: 'summer' }, shroom: { name: 'Mushroom', event: 'autumn' }
};
function img(name, cls) { return '<img src="img/' + name + '.webp" class="' + (cls || '') + '" alt="" draggable="false">'; }
function tent(k, cls, lit) { return img('tent_' + k + (lit ? '_lit' : ''), 'tent ' + (cls || '')); }
var WHO = ['bear', 'fox', 'rabbit', 'owl', 'frog', 'moose', 'raccoon', 'duck'];
var WHOBG = { bear: '#F6C667', fox: '#8FD3C1', rabbit: '#F5A6A0', owl: '#9DB7EA', frog: '#F7E08A', moose: '#A9D8F0', raccoon: '#F2B27A', duck: '#D9B8EE' };
/* Hats: [centre %, brim %, size] for each animal. A player's look is "fox" or "fox+toque". */
var FIT = { bear: [50, 33, .98], fox: [50, 35, .86], rabbit: [50, 45, .66], owl: [50, 33, .9], frog: [50, 40, .62], moose: [50, 37, .64], raccoon: [50, 34, .9], duck: [50, 31, .86] };
var HATS = { none: { name: 'No hat' }, toque: { name: 'Toque', cost: 12 }, flower: { name: 'Flower crown', cost: 20 }, cowboy: { name: 'Cowboy hat', cost: 25 }, phones: { name: 'Headphones', cost: 30 }, pirate: { name: 'Pirate hat', cost: 40 }, wizard: { name: 'Wizard hat', cost: 50 }, viking: { name: 'Viking helmet', cost: 60 }, party: { name: 'Party hat', badge: 'Beat a weekly boss' }, cap: { name: 'Propeller cap', badge: 'Clear 10 in a Blitz' }, crown: { name: 'Golden crown', badge: 'Beat Old Grizz' } };
function okWho(w) { var p = String(w).split('+'); return !WHOBG.hasOwnProperty(p[0]) ? 'bear' : p[0] + (p[1] !== 'none' && HATS.hasOwnProperty(p[1]) ? '+' + p[1] : ''); }
function critter(w, cls) { var p = okWho(w).split('+'), f = FIT[p[0]]; return '<span class="critter ' + (cls || '') + '">' + img('who_' + p[0]) + (p[1] ? '<img src="img/hat_' + p[1] + '.webp" alt="" draggable="false" style="position:absolute;height:auto;margin:0;width:' + f[2] * 100 + '%;left:' + (f[0] - f[2] * 50) + '%;top:' + (f[1] - f[2] * 67.4) + '%">' : '') + '</span>'; }
function face(w, cls) { return '<span class="face ' + (cls || '') + '" style="--f:' + WHOBG[okWho(w).split('+')[0]] + '">' + critter(w) + '</span>'; }
/* The family camp grows with every board anyone solves. */
var CAMP = [[0, ''], [5, 'A red canoe'], [15, 'A picnic table'], [30, 'String lights'], [60, 'A sleepy dog'], [100, 'The caravan']];
var GROUND = { grass: 'moss heather mint pine sage cactus kelp lime clover', sand: 'sand clay lemon snow peach bone gold blush shell sun banana melon vanilla dusk rose bubblegum cherry coral lilac grape', stone: 'slate bark rust shale cobble steel driftwood cocoa liquorice', water: 'sky turquoise ice teal foam aqua soda blueberry' };
function groundOf(name) { for (var k in GROUND) if ((' ' + GROUND[k] + ' ').indexOf(' ' + name.split(' ').pop() + ' ') >= 0) return k; return 'water'; }

var PALS = {
  meadow: { name: 'Meadow', c: 'moss 8FB85C|sky 8EC9E8|sand F0D58A|heather B79AD6|clay DE8F6C|mint A6E0C4|rose F2A9B8|slate 8C9CB0|lemon F5EE7C|pine 5E9C7E|snow F1F1EA|bark B8946F' },
  canyon: { name: 'Canyon', cost: 20, c: 'rust CB7051|sage A9B98A|dusk 9482B0|peach F6BE98|turquoise 67BDB4|bone F1E7D3|cactus 6F9A63|gold E9B949|shale 8A9199|blush E79AA0|cobble B59B84|ice BFE0EA' },
  lagoon: { name: 'Lagoon', cost: 20, c: 'teal 4FB3AE|coral F59A86|foam E4F4EF|kelp 7FA85A|deep blue 7596D6|shell F5CFC0|sun F7D969|lilac BFA6E2|lime C6E07A|steel 93A6B5|aqua 9ADBEA|driftwood BDA58C' },
  candy: { name: 'Sweet shop', cost: 30, c: 'bubblegum F59CC4|mint A5E6CB|blueberry 8C9BEA|banana F8E487|grape B78BDB|melon F8A58B|lime B9E07C|soda 8FD6F0|vanilla F8EFDC|cocoa AD8670|cherry E47382|liquorice 8F8C9E' },
  aurora: { name: 'Northern lights', cost: 45, c: 'mint 86E8B8|grape 9C7BE8|sky 7CC8F2|lime C9F07A|bubblegum F08CD0|slate 7F93B8|lemon FAF08A|teal 3FB6A8|lilac CDB6F8|coral FF9E94|snow F2F6FF|cobble A8A2B8' },
  maple: { name: 'Maple season', cost: 45, c: 'rust D9622F|gold F2B632|moss 9DA64A|cherry C94A44|sand F3DDA6|bark A87A54|peach FFB98A|pine 6F9470|vanilla FBF0D2|grape 9A6A94|shale 8C93A0|sun F9DC58' }
};
/* What a ruled-out square looks like. */
function glyph(b) { return svg('0 0 24 24', b, 'x'); }
var MARKS = {
  x: { name: 'Classic', g: glyph('<path d="M4 4l16 16M20 4 4 20" stroke="#16211F" stroke-width="4.6" stroke-linecap="round"/>') },
  paw: { name: 'Paw print', cost: 15, g: glyph('<g fill="#16211F"><path d="M12 11.5c3 0 6 3 6 6 0 2.2-1.6 3.3-3.3 3.3-1.2 0-1.7-.5-2.7-.5s-1.5.5-2.7.5C7.6 20.8 6 19.7 6 17.500c0-3 3-6 6-6z"/><ellipse cx="4.3" cy="11" rx="2.3" ry="3"/><ellipse cx="9" cy="6" rx="2.4" ry="3.2"/><ellipse cx="15" cy="6" rx="2.4" ry="3.2"/><ellipse cx="19.7" cy="11" rx="2.3" ry="3"/></g>') },
  leaf: { name: 'Leaf', cost: 15, g: glyph('<path d="M4 20C3 9 9 3 21 3c0 12-6 18-14 16.5" fill="#1E5631"/><path d="M3 22 15 9" stroke="#1E5631" stroke-width="2.2" stroke-linecap="round"/><path d="M7 17.5 16 8" stroke="#CDEBC0" stroke-width="1.4" stroke-linecap="round"/>') },
  star: { name: 'Star', cost: 20, g: glyph('<path d="M12 2l3 6.8 7.3.7-5.5 4.9 1.6 7.200L12 17.8 5.6 21.600l1.6-7.200L1.7 9.5 9 8.800z" fill="#3B2A7A" stroke="#3B2A7A" stroke-width="1.5" stroke-linejoin="round"/>') },
  snow: { name: 'Snowflake', cost: 20, g: glyph('<g stroke="#1C4E80" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 3.500l3 2.5 3-2.500M9 20.500l3-2.5 3 2.5"/></g>') },
  heart: { name: 'Heart', cost: 25, g: glyph('<path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.5-10 13z" fill="#A81E3C"/>') },
  bolt: { name: 'Lightning', cost: 30, g: glyph('<path d="M14 1 4 14h6l-2 9L20 9h-7z" fill="#16211F" stroke="#16211F" stroke-width="1.4" stroke-linejoin="round"/>') }
};
/* Board frames: top colour, bottom colour, side, edge light, stripe. */
var FRAMES = { timber: { name: 'Timber', c: ['#C98A52', '#9A5C2D', '#4A2811', '#FFE8C4'] }, birch: { name: 'Birch', cost: 25, c: ['#F3E9D6', '#CDBB9C', '#75644A', '#FFFFFF'] }, stone: { name: 'River stone', cost: 35, c: ['#A9B4BD', '#6E7A86', '#38424C', '#F0F6FA'] }, candy: { name: 'Candy cane', cost: 50, c: ['#FFF7F2', '#FFE1DC', '#8E1F2B', '#FFFFFF', '#E23B4B'] }, night: { name: 'Midnight', cost: 60, c: ['#3C3A78', '#1D1C46', '#0B0A20', '#A9B8FF'] }, gold: { name: 'Solid gold', cost: 120, c: ['#FFE07A', '#D98E12', '#7A4A05', '#FFFBE0'] } };
var CONTRAST = 'white FFFFFF|grey 9E9E9E|orange E69F00|sky blue 56B4E9|green 20A67E|yellow F0E442|blue 4F88C9|red-orange E0702A|pink D287B3|cream FFE3B8|pale mint B6F0DC|lavender C9B8F5';
function colours(str) { return str.split('|').map(function (s) { var i = s.lastIndexOf(' '); return { name: s.slice(0, i), hex: '#' + s.slice(i + 1) }; }); }

var FX = {
  fireflies: { name: 'Fireflies', col: ['#FFE27A', '#FFF6C4', '#C9F27B'], rise: 1, glow: 1 },
  sparks: { name: 'Campfire sparks', cost: 15, col: ['#FF7A1A', '#FFC145', '#FF4D2E'], rise: 3, glow: 1 },
  confetti: { name: 'Confetti', cost: 25, col: ['#FF5A7A', '#FFD24A', '#4AC7F0', '#7BE08A', '#B58AF5'], rise: -2.4, bit: 1 },
  hearts: { name: 'Hearts', cost: 35, col: ['#FF5A7A', '#FF9DB5', '#E2304F'], rise: 1.6, heart: 1 },
  fireworks: { name: 'Fireworks', quest: 1, col: ['#FF5A4D', '#FFD65A', '#6FE3C4', '#7FB6FF', '#FF9DE0'], rise: 0, glow: 1, burst: 1 },
  snow: { name: 'Snowfall', event: 'winter', col: ['#FFFFFF', '#CFEAFF'], rise: -1.2 },
  petals: { name: 'Petals', event: 'spring', col: ['#F9A8C5', '#FFD9E6', '#F07BA4'], rise: -1.6, leaf: 1 },
  bubbles: { name: 'Bubbles', event: 'summer', col: ['#9ADBEA', '#FFFFFF'], rise: 1.8, ring: 1 },
  leaves: { name: 'Falling leaves', event: 'autumn', col: ['#D9602B', '#E9A23B', '#A8442A'], rise: -2, leaf: 1 }
};
var EVENTS = {
  winter: { name: 'First Snow', sub: 'Twelve cold-weather pitches', from: 11, tent: 'igloo', fx: 'snow', sky: ['#5B7FA6', '#CFE3F2'] },
  spring: { name: 'Mud and Tulips', sub: 'Twelve pitches in the spring meadow', from: 2, tent: 'tulip', fx: 'petals', sky: ['#7DB9A5', '#FBDCE6'] },
  summer: { name: 'Long Weekend', sub: 'Twelve pitches by the water', from: 5, tent: 'hut', fx: 'bubbles', sky: ['#2E8BC0', '#FFE3A3'] },
  autumn: { name: 'Leaf Season', sub: 'Twelve pitches under the maples', from: 8, tent: 'shroom', fx: 'leaves', sky: ['#8A4B3A', '#F3C47A'] }
};
var STRETCH = ['Fern Hollow', 'Pebble Creek', 'Marmot Meadow', 'Crooked Pines', 'Lantern Lake', 'Windy Saddle', 'Bramble Bend', 'Otter Slough', 'Echo Canyon', 'Thimble Falls', 'Raven Flats', 'Mossback Ridge', 'Kettle Pond', 'Larch Alley', 'Badger Gap', 'Foggy Notch', 'Boulder Garden', 'Moose Crossing', 'Starlight Basin', 'The Switchbacks', 'The Summit'];

function ic(b) { return svg('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + b + '</g>', 'ic'); }
var IC = {
  camp: ic('<path d="M12 4 3 20h18zM12 11l-4 9M12 11l4 9"/>'),
  trail: ic('<path d="M6 21V4M6 5h10l3 3-3 3H6M6 14h7"/>'),
  daily: ic('<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'),
  season: ic('<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>'),
  pack: ic('<path d="M6 21V10a6 6 0 0 1 12 0v11zM9 4.8V3h6v1.8M9 14h6v4H9z"/>'),
  gear: ic('<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>'),
  back: ic('<path d="M15 5l-7 7 7 7"/>'), next: ic('<path d="M9 5l7 7-7 7"/>'),
  undo: ic('<path d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  clear: ic('<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/>'),
  cross: ic('<path d="M6 6l12 12M18 6 6 18"/>'),
  owl: ic('<path d="M5 4c1 2 3 2 4 2h6c1 0 3 0 4-2v10a7 7 0 0 1-14 0z"/><circle cx="9" cy="11" r="2"/><circle cx="15" cy="11" r="2"/><path d="M12 13.5v2"/>'),
  link: ic('<path d="M4 9a12 12 0 0 1 16 0M7 12.5a7.5 7.5 0 0 1 10 0M10 16a3 3 0 0 1 4 0M12 19.5v.01"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'), note: ic('<path d="M4 5h16v11H11l-5 4v-4H4z"/>'),
  lock: ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  share: ic('<path d="M12 15V4M8 7l4-4 4 4M5 13v7h14v-7"/>')
};
var MALLOW = img('p_mallow', 'mallow');
function lantern(on) { return img(on ? 'p_lantern_on' : 'p_lantern_off', 'lantern'); }

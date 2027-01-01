/* Tentative – drawings, colours and names */
var INK = '#1B2A2A';
function svg(vb, body, cls) { return '<svg viewBox="' + vb + '" class="' + (cls || '') + '" aria-hidden="true">' + body + '</svg>'; }
/* Artwork in img/ is rendered from the Blender scripts in tools/art. */
var TENTS = { boot: { name: 'Hiking boot', drop: 1 }, pine2: { name: 'Pineapple', drop: 1 }, star: { name: 'Starlight tent', drop: 3 }, cave: { name: 'Bigfoot’s cave', map: 1 }, train: { name: 'Steam train', cost: 300 }, drake: { name: 'Dragon’s lair', cost: 500 }, diamond: { name: 'The Diamond', cost: 2500 }, gold: { name: 'Golden tent', drop: 2 }, tree: { name: 'Treehouse', drop: 2 },
  ridge: { name: 'Ridge tent' }, dome: { name: 'Dome', cost: 15 }, bell: { name: 'Bell tent', cost: 25 }, van: { name: 'Caravan', cost: 40 },
  pumpkin: { name: 'Pumpkin', cost: 50 }, rocket: { name: 'Rocket', cost: 65 }, castle: { name: 'Castle', cost: 80 }, ufo: { name: 'Flying saucer', cost: 100 },
  pine: { name: 'Tree tent', cost: 35 }, cheese: { name: 'Big cheese', cost: 60 }, cupcake: { name: 'Cupcake', cost: 75 }, shark: { name: 'Shark', cost: 120 }, volcano: { name: 'Volcano', cost: 160 },
  acorn: { name: 'Acorn house', boss: 'squirrel' }, ship: { name: 'Pirate ship', boss: 'captain' }, crystal: { name: 'Ice palace', boss: 'blizzard' }, ghost: { name: 'Ghost tent', boss: 'bandit' }, hive: { name: 'Honey hive', boss: 'granny' },
  haunted: { name: 'Haunted tent', boss: 'last' }, clock: { name: 'Midnight clock', event: 'newyear' }, igloo: { name: 'Igloo', event: 'winter' }, tulip: { name: 'Tulip tent', event: 'spring' }, hut: { name: 'Beach hut', event: 'summer' }, shroom: { name: 'Mushroom', event: 'autumn' }
};
function img(name, cls) { return '<img src="img/' + name + '.webp" class="' + (cls || '') + '" alt="" draggable="false">'; }
function tent(k, cls, lit) { return img('tent_' + k + (lit ? '_lit' : ''), 'tent ' + (cls || '')); }
var WHO = ['bear', 'fox', 'rabbit', 'owl', 'frog', 'moose', 'raccoon', 'duck'];
var WHOBG = { bear: '#F6C667', fox: '#8FD3C1', rabbit: '#F5A6A0', owl: '#9DB7EA', frog: '#F7E08A', moose: '#A9D8F0', raccoon: '#F2B27A', duck: '#D9B8EE', dog: '#9AD0F0', cat: '#F7C9A0', pig: '#A8DDB8', penguin: '#BFE3F5', panda: '#B5D98A', koala: '#F2C5D0', tiger: '#8ECFC0', axolotl: '#9ADBE6', dragon: '#F5B08A', robot: '#C3B2F0', jack: '#A9CFE8', phoenix: '#5A3A78', nessie: '#F2B9C6', bigfoot: '#B9D98F' };
/* Who you can be. The first eight are free. Beat a boss alone on Hard and you can play as them too (b_cat uses the boss picture), and on Nightmare in gold (g_cat). */
var ANIMALS = { bear: { name: 'Bear' }, fox: { name: 'Fox' }, rabbit: { name: 'Rabbit' }, owl: { name: 'Owl' }, frog: { name: 'Frog' }, moose: { name: 'Moose' }, raccoon: { name: 'Raccoon' }, duck: { name: 'Duck' },
  dog: { name: 'Dog', cost: 20 }, cat: { name: 'Cat', cost: 20 }, pig: { name: 'Pig', cost: 25 }, penguin: { name: 'Penguin', cost: 35 }, koala: { name: 'Koala', cost: 40 }, panda: { name: 'Panda', cost: 45 }, tiger: { name: 'Tiger', cost: 60 }, axolotl: { name: 'Axolotl', cost: 80 }, robot: { name: 'Robot', cost: 110 }, dragon: { name: 'Dragon', cost: 140 }, jack: { name: 'Jackalope', cost: 500 }, phoenix: { name: 'Phoenix', cost: 1000 }, nessie: { name: 'Lake monster', drop: 3 }, bigfoot: { name: 'Bigfoot', map: 1 } };
'raccoon frog owl moose bear skunk squirrel captain hopscotch polar wolf loon beaver cat panda king wizard viking fennec baker blizzard bandit duke countess granny alpha moth deep hollow last raven weaver straw warden winter'.split(' ').forEach(function (k, i) { ANIMALS['b_' + k] = { name: k, full: k, legend: i > 24 }; WHOBG['b_' + k] = i > 24 ? ['#5B4A78', '#7A5A3C', '#2F6B70', '#6B7A3C', '#4A5F86'][i % 5] : ['#F2C46B', '#9ED8C6', '#C7B4EE', '#F3AFA2', '#A6CDEB'][i % 5]; if (i < 25) { ANIMALS['g_' + k] = { name: k, gold: k }; WHOBG['g_' + k] = '#4A2E78'; } });
/* Hats: [centre %, brim %, size] for each animal. A player's look is "fox" or "fox+toque". */
var FIT = { bear: [50, 33, .98], fox: [50, 35, .86], rabbit: [50, 45, .66], owl: [50, 33, .9], frog: [50, 40, .62], moose: [50, 37, .64], raccoon: [50, 34, .9], duck: [50, 31, .86], dog: [50, 32, .84], cat: [50, 34, .88], pig: [50, 32, .86], penguin: [50, 29, .84], panda: [50, 31, .9], koala: [50, 32, .82], tiger: [50, 32, .9], axolotl: [50, 38, .84], dragon: [50, 36, .8], robot: [50, 34, .8], jack: [50, 50, .6], phoenix: [50, 43, .66], nessie: [50, 38, .62], bigfoot: [50, 27, .86] };
var HATS = { none: { name: 'No hat' }, duckie: { name: 'Rubber duck', drop: 1 }, toadstool: { name: 'Toadstool', drop: 1 }, planet: { name: 'Own planet', drop: 3 }, rainbow: { name: 'Rainbow', cost: 300 }, diadem: { name: 'Diamond crown', cost: 1000 }, lamp: { name: 'Headlamp', drop: 1 }, campfire: { name: 'Campfire hat', drop: 2 }, toque: { name: 'Toque', cost: 12 }, flower: { name: 'Flower crown', cost: 20 }, cowboy: { name: 'Cowboy hat', cost: 25 }, phones: { name: 'Headphones', cost: 30 }, pirate: { name: 'Pirate hat', cost: 40 }, wizard: { name: 'Wizard hat', cost: 50 }, viking: { name: 'Viking helmet', cost: 60 }, bucket: { name: 'Bucket hat', cost: 15 }, santa: { name: 'Santa hat', cost: 35 }, tophat: { name: 'Top hat', cost: 55 }, unicorn: { name: 'Unicorn horn', cost: 85 }, halo: { name: 'Halo', cost: 110 },
  bandana: { name: 'Bandana', boss: 'raccoon' }, grad: { name: 'Graduation cap', boss: 'owl' }, antlers: { name: 'Antlers', boss: 'moose' }, hard: { name: 'Hard hat', boss: 'beaver' }, chef: { name: 'Chef’s hat', boss: 'baker' }, wolf: { name: 'Wolf hood', boss: 'alpha' }, straw: { name: 'Straw hat', boss: 'straw' }, newyear: { name: 'New Year hat', event: 'newyear' }, party: { name: 'Party hat', badge: 'Beat a weekly boss' }, cap: { name: 'Propeller cap', badge: 'Clear 10 in a Blitz' }, crown: { name: 'Golden crown', badge: 'Beat Old Grizz' } };
function okWho(w) { var p = String(w).split('+'); return !WHOBG.hasOwnProperty(p[0]) ? 'bear' : p[0] + (p[1] !== 'none' && HATS.hasOwnProperty(p[1]) ? '+' + p[1] : ''); }
function critter(w, cls) { var p = okWho(w).split('+'), f = FIT[p[0]]; return '<span class="critter ' + (p[0].slice(0, 2) === 'g_' ? 'gilt ' : '') + (cls || '') + '">' + img(/^[bg]_/.test(p[0]) ? 'boss_' + p[0].slice(2) : 'who_' + p[0]) + (p[1] && f ? '<img src="img/hat_' + p[1] + '.webp" alt="" draggable="false" style="position:absolute;height:auto;margin:0;width:' + f[2] * 100 + '%;left:' + (f[0] - f[2] * 50) + '%;top:' + (f[1] - f[2] * 67.4) + '%">' : '') + '</span>'; }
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
  maple: { name: 'Maple season', cost: 45, c: 'rust D9622F|gold F2B632|moss 9DA64A|cherry C94A44|sand F3DDA6|bark A87A54|peach FFB98A|pine 6F9470|vanilla FBF0D2|grape 9A6A94|shale 8C93A0|sun F9DC58' },
  sunrise: { name: 'Sunrise', cost: 35, c: 'rose F59AA8|gold F7C95A|lilac C3A4E8|peach FFBE94|sky 9CD0F0|cherry E0707C|vanilla FFF1D2|mint A9E2C6|shale 8F93AC|clay D98A66|lime CDE687|grape 9A78BE' },
  berry: { name: 'Berry patch', cost: 35, c: 'blueberry 7E8FE0|rose F7A1B9|moss 94BE68|cherry D9596E|vanilla FBEFD6|grape 8D66B0|peach FBBF9E|mint AEE3CB|lilac CDB4EC|gold EDBE55|slate 8B95A6|sky 9FD4EE' },
  deep: { name: 'Deep sea', cost: 50, c: 'aqua 6FD6DC|steel 7E93B8|coral FF9C86|kelp 6FA36E|foam E3F7F2|turquoise 3FA9A2|sun FBD866|lilac B9A2E8|sky 8CBFF2|shell FAD3C6|lime BFE07E|slate 9AA3B4' },
  arcade: { name: 'Arcade', cost: 65, c: 'bubblegum FF8AC6|lime B8F06A|sky 6FC3FF|lemon FFF07A|grape A884F5|coral FF9470|mint 7DEBC0|snow F4F4FF|slate 8A90B5|turquoise 3DBCC0|peach FFC9A0|cherry EE6A86' },
  jewels: { name: 'Crown jewels', cost: 400, c: 'cherry D9405E|sky 5FB8F0|mint 6FD6A6|grape 8E5BD0|gold F2BE3A|snow F6F4FF|coral FF8A70|slate 6F7F9C|lilac D0AEF2|lime B9E070|turquoise 38B2AC|rose F59ABF' },
  embers: { name: 'By the fire', drop: 1, c: 'rust D9592E|gold F6B83C|dusk 6E5A8E|peach FFB48A|shale 7D8796|cherry B83A3F|vanilla FFEFD0|bark 9A6A48|lilac B79AD6|sun FFDD6B|coral FF8E6E|pine 5F8A74' },
  perfume: { name: 'Perfume', boss: 'skunk', c: 'lilac D3B2F2|rose F8A5C2|snow FAF4FA|slate 8A8799|mint A8E6CF|peach FFCBA8|grape 9C74C9|lemon F7EE94|sky A3CDF5|cobble B9A9A0|coral F78D8D|pine 6FA28C' },
  desert: { name: 'Desert night', boss: 'fennec', c: 'sand EBCB95|dusk 8377B5|rust C96F4E|ice B7DCEB|gold E6AE46|cactus 7BA271|rose DE98A6|shale 747F98|bone F5EBD8|turquoise 5FB3B0|peach F3B48C|lilac B8A4DB' },
  syrup: { name: 'Pancake breakfast', boss: 'duke', c: 'gold F0B840|vanilla FCF0D4|cocoa A5744E|blueberry 8394DB|cherry DB6470|mint A9DCBE|peach FBC093|slate 9498A3|lemon F8EA86|rose F1A7B4|moss 93AF62|sky 98CCE8' }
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
  moon: { name: 'Moon', cost: 20, g: glyph('<path d="M19 15.500A9 9 0 1 1 10 3a7.500 7.500 0 0 0 9 12.500z" fill="#2B3A78"/>') },
  clover: { name: 'Clover', cost: 20, g: glyph('<g fill="#1E6B3A"><circle cx="12" cy="6.500" r="4.200"/><circle cx="6.800" cy="12.500" r="4.200"/><circle cx="17.200" cy="12.500" r="4.200"/><path d="M11 11h2l1.500 11h-3z"/></g>') },
  bone: { name: 'Bone', cost: 25, g: glyph('<g fill="#3A2F2A"><path d="M6.500 14.700 14.700 6.500l2.800 2.800-8.200 8.200z"/><circle cx="5.500" cy="15.500" r="2.900"/><circle cx="8.500" cy="18.500" r="2.900"/><circle cx="15.500" cy="5.500" r="2.900"/><circle cx="18.500" cy="8.500" r="2.900"/></g>') },
  music: { name: 'Music note', cost: 25, g: glyph('<g fill="#16211F"><ellipse cx="6.500" cy="18.500" rx="3.800" ry="3"/><ellipse cx="17" cy="16.500" rx="3.800" ry="3"/><path d="M8 5.500 20.800 3v13.500h-2.600V8.200L10.300 9.700v8.800H8z"/></g>') },
  flame: { name: 'Flame', cost: 35, g: glyph('<path d="M12.500 1.500c1 5 6.500 7 6.500 13a7 7 0 0 1-14 0c0-3.500 2-5 3-8 1.500 1 2 2.500 2 4 1.500-2 2.500-5 2.500-9z" fill="#A3260F"/><path d="M12 13c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#FFC64A"/>') },
  gem: { name: 'Gemstone', cost: 300, g: glyph('<path d="M6 3h12l4.500 6.500L12 22 1.500 9.500z" fill="#1E8FC2"/><path d="M6 3h12l-2.500 6.500h-7z" fill="#BFF0FF"/><path d="M8.500 9.500h7L12 22z" fill="#5CC8F0"/><path d="M1.500 9.500h7L6 3zM22.500 9.500h-7L18 3z" fill="#2FA6DA"/>') },
  track: { name: 'Bigfoot print', map: 1, g: glyph('<path d="M12.500 8.500c4 0 5.500 2.500 5 5.500-.4 2.500-2 3-2 5 0 2-1.500 3.500-3.500 3.500S8.500 21 8.500 18.500c0-2-2-3-2-5.500 0-3 2.500-4.500 6-4.500z" fill="#4A2E1C"/><g fill="#4A2E1C"><ellipse cx="6.300" cy="6" rx="2.300" ry="2.900"/><circle cx="10.600" cy="4.100" r="1.900"/><circle cx="14.200" cy="4.200" r="1.700"/><circle cx="17.300" cy="5.500" r="1.500"/><circle cx="19.500" cy="7.900" r="1.300"/></g>') },
  spark: { name: 'Little fire', side: 'Campfire Circle', g: glyph('<path d="M4 21l16-4M20 21 4 17" stroke="#4A2E1C" stroke-width="3" stroke-linecap="round"/><path d="M12.500 1.500c.8 4.500 5.500 6 5.500 11a6 6 0 0 1-12 0c0-3 1.800-4.500 2.700-7 1.300 1 1.800 2 1.800 3.500 1.200-2 2-4.500 2-7.500z" fill="#D9480F"/><path d="M12 10.500c1.700 1.700 2.600 2.700 2.600 4.300a2.600 2.600 0 0 1-5.200 0c0-1.600 1.300-2.700 2.600-4.300z" fill="#FFD65A"/>') },
  smore: { name: 'S’more', drop: 1, g: glyph('<rect x="3" y="3.500" width="18" height="5" rx="1.500" fill="#9A5A22"/><rect x="2" y="8" width="20" height="5" rx="2.500" fill="#FFF8EC" stroke="#5A3A20" stroke-width="1"/><path d="M3 13h18v2.500c-1.500 0-1.500 2-3 2s-1.500-2-3-2H3z" fill="#4A2412"/><rect x="3" y="16" width="18" height="5" rx="1.500" fill="#9A5A22"/><path d="M7 6h.1M12 6h.1M17 6h.1M7 18.500h.1M12 18.500h.1M17 18.500h.1" stroke="#4A2412" stroke-width="1.600" stroke-linecap="round"/>') },
  compass: { name: 'Compass', drop: 2, g: glyph('<circle cx="12" cy="12" r="10" fill="#C9891A"/><circle cx="12" cy="12" r="7.800" fill="#FFF6E0"/><path d="M12 5 14.500 12h-5z" fill="#C2261A"/><path d="M12 19 14.500 12h-5z" fill="#2A3A4A"/><circle cx="12" cy="12" r="1.400" fill="#C9891A"/>') },
  feather: { name: 'Raven feather', boss: 'raven', g: glyph('<path d="M20.500 2.500C12 3 6 8 5 16l-2.500 5.500 1.800.6L6.500 18C15 18 20 12 20.500 2.500z" fill="#15161F"/><path d="M6 18 17 6M10 13.800l.6-4M10 13.800l4 .2M13.300 10.200l.4-3.600M13.300 10.200l3.600-.2" stroke="#8FA0E0" stroke-width="1.100" fill="none" stroke-linecap="round"/>') },
  carrot: { name: 'Carrot', boss: 'hopscotch', g: glyph('<path d="M15 6.500c3 1.500 3 4 1.500 5.500L4 21.500c-1 .7-2-.3-1.300-1.300L10 8c1.300-1.800 3-2.300 5-1.500z" fill="#B3440A"/><path d="M15.500 8.500 15 2.500M15.500 8.500l5.800-.8M15.500 8.500 20 3.800" stroke="#1E6B3A" stroke-width="2.600" stroke-linecap="round"/>') },
  fish: { name: 'Fish bone', boss: 'cat', g: glyph('<g stroke="#1B2A44" stroke-width="2.300" stroke-linecap="round" fill="none"><path d="M8 12h11M10.500 8v8M13.500 8.500v7M16.500 9.500v5M19 12l3-3.500M19 12l3 3.500"/></g><path d="M8.500 7v10C4.500 16.500 2 14 1.500 12 2 10 4.500 7.500 8.500 7z" fill="#1B2A44"/><circle cx="5.500" cy="11" r="1.100" fill="#fff"/>') },
  shield: { name: 'Viking shield', boss: 'viking', g: glyph('<circle cx="12" cy="12" r="10" fill="#6E1F1B"/><path d="M12 2a10 10 0 0 1 0 20zM2 12h10V2A10 10 0 0 0 2 12z" fill="#D8A53C"/><path d="M12 12h10a10 10 0 0 1-10 10z" fill="#D8A53C"/><path d="M12 2a10 10 0 0 1 10 10H12zM12 22A10 10 0 0 1 2 12h10z" fill="#6E1F1B"/><circle cx="12" cy="12" r="3.200" fill="#2A2D35"/>') },
  bolt: { name: 'Lightning', cost: 30, g: glyph('<path d="M14 1 4 14h6l-2 9L20 9h-7z" fill="#16211F" stroke="#16211F" stroke-width="1.4" stroke-linejoin="round"/>') }
};
/* Board frames: top colour, bottom colour, side, edge light, stripe. */
var FRAMES = { timber: { name: 'Timber', c: ['#C98A52', '#9A5C2D', '#4A2811', '#FFE8C4'] }, birch: { name: 'Birch', cost: 25, c: ['#F3E9D6', '#CDBB9C', '#75644A', '#FFFFFF'] }, stone: { name: 'River stone', cost: 35, c: ['#A9B4BD', '#6E7A86', '#38424C', '#F0F6FA'] }, candy: { name: 'Candy cane', cost: 50, c: ['#FFF7F2', '#FFE1DC', '#8E1F2B', '#FFFFFF', '#E23B4B'] }, night: { name: 'Midnight', cost: 60, c: ['#3C3A78', '#1D1C46', '#0B0A20', '#A9B8FF'] }, gold: { name: 'Solid gold', cost: 120, c: ['#FFE07A', '#D98E12', '#7A4A05', '#FFFBE0'] },
  moss: { name: 'Mossy log', cost: 30, c: ['#8DB069', '#5E7A3E', '#33441F', '#DDF0BE'] }, wave: { name: 'Ocean', cost: 45, c: ['#7FD3E6', '#2E86B8', '#123F63', '#E6FBFF'] }, bee: { name: 'Bumblebee', cost: 55, c: ['#FFD23F', '#F0B400', '#4A3500', '#FFF4C2', '#33302B'] }, lava: { name: 'Lava', cost: 80, c: ['#FF7A2E', '#C2261A', '#4A0E0A', '#FFD9A0', '#FFC13A'] }, diamond: { name: 'Diamond', cost: 200, c: ['#F2FCFF', '#A9DDF5', '#4E88B0', '#FFFFFF', '#CDEFFF'] },
  rainbow: { name: 'Rainbow road', cost: 300, c: ['#FF7A8A', '#7A6AF5', '#3A2A8A', '#FFFFFF', '#FFD65A'] }, diamond: { name: 'Diamond', cost: 600, c: ['#F2FDFF', '#8FD3F2', '#2F6F9A', '#FFFFFF', '#C4F0FF'] }, starry: { name: 'Night sky', drop: 3, c: ['#3A2A8F', '#1A1250', '#0A0628', '#C9B8FF', '#FFD65A'] },
  river: { name: 'Riverbank', side: 'River Run', c: ['#6CC4DC', '#1E7FA8', '#0F4258', '#E6FBFF', '#C9A56A'] },
  canvas: { name: 'Patched canvas', drop: 1, c: ['#7FA06A', '#4F6E42', '#26381F', '#E4F0D0', '#C9B26A'] }, gilded: { name: 'Solid gold', drop: 2, c: ['#FFE07A', '#D99A12', '#6A4400', '#FFF9DC'] },
  webbed: { name: 'Spider silk', boss: 'weaver', c: ['#4A3550', '#2B1E2E', '#120B15', '#D9CCE0', '#5E4666'] },
  gnarled: { name: 'Gnarled root', boss: 'hollow', c: ['#6B4F35', '#3E2C1C', '#1B120A', '#A8864F', '#54402B'] },
  ice: { name: 'Glacier', boss: 'polar', c: ['#E6F6FF', '#9CCBEA', '#3F6F96', '#FFFFFF'] }, bamboo: { name: 'Bamboo', boss: 'panda', c: ['#B9D46A', '#7FA03A', '#3E5418', '#F2FBCB', '#A3C152'] }, royal: { name: 'Royal', boss: 'king', c: ['#7A3FC0', '#4B1F86', '#240C46', '#FFE08A', '#F2B632'] } };
/* Skies behind the board: three tints for day, three for night. Day ones stay pale and night ones dark so the text is always readable. */
var SKIES = { none: { name: 'Camp sky' },
  dawn: { name: 'Rosy dawn', cost: 25, d: ['#FFD9DF', '#FFE9D2', '#FFF3E2'], n: ['#4A2748', '#7A3A50', '#3A2140'] }, golden: { name: 'Golden hour', cost: 30, d: ['#FFE3A8', '#FFEFC9', '#FBE0B4'], n: ['#4A3012', '#7D4F1B', '#3A2410'] },
  lagoon: { name: 'Blue lagoon', cost: 40, d: ['#BDEBF2', '#DDF7F4', '#BCEBDD'], n: ['#0B3B4E', '#0F5E66', '#093341'] }, aurora: { name: 'Northern lights', cost: 70, d: ['#C9F2DC', '#E3DCFA', '#CFF0F2'], n: ['#0C2140', '#17695E', '#3B2468'] }, galaxy: { name: 'Galaxy', cost: 95, d: ['#D9D0FA', '#F6D5EE', '#CFDCFB'], n: ['#150B33', '#4A1E70', '#0F1444'] },
  blossom: { name: 'Cherry blossom', cost: 300, d: ['#FBD9E4', '#FDF0F0', '#F7E3EA'], n: ['#2A1436', '#5A2A56', '#1E1030'] }, eclipse: { name: 'Total eclipse', drop: 3, d: ['#C9CCE8', '#F5DFC8', '#D9D0EA'], n: ['#07060F', '#2A1A38', '#0A0812'] }, frost: { name: 'Frozen peaks', land: 2, d: ['#D3EAF8', '#F3F8FC', '#D6E8F4'], n: ['#06142E', '#2C6E8E', '#0E2A44'] }, canyon: { name: 'Painted desert', land: 3, d: ['#F7C98A', '#FDEFD6', '#F2CFA0'], n: ['#1A1038', '#8C3E4E', '#2A1428'] }, shrooms: { name: 'Toadstool wood', land: 4, d: ['#DCC9F2', '#FBF0EE', '#E0D3EC'], n: ['#0E0A2A', '#3E2F6E', '#140E30'] }, coast: { name: 'Coral shore', land: 5, d: ['#8FD8F4', '#FFF4DC', '#9CE0E2'], n: ['#0A1440', '#7A4A7E', '#0E2A50'] },
  emberland: { name: 'Sleeping volcano', land: 6, d: ['#F4B89A', '#FCE9D8', '#EDB498'], n: ['#12060E', '#8A2A16', '#1A080A'] }, crystals: { name: 'Crystal cavern', land: 7, d: ['#CFC9F6', '#F4E6F8', '#CDD3F5'], n: ['#0A0626', '#3A1E7A', '#0C0828'] }, isles: { name: 'Floating isles', land: 8, d: ['#7FC4F4', '#E6F6FE', '#A9D6F4'], n: ['#0A1040', '#6A6AB8', '#141C54'] }, starfen: { name: 'Starfall', land: 9, d: ['#C4CDF2', '#EFEFFA', '#C6DAEA'], n: ['#040818', '#1E4A6A', '#061428'] },
  highland: { name: 'Wild highlands', side: 'Wild Country', d: ['#CDDDF2', '#F0E6F0', '#D9DDE6'], n: ['#10162E', '#3A2C52', '#0E1420'] }, misty: { name: 'Misty valley', map: 1, d: ['#CFE3DA', '#EAF2E4', '#C9DDD0'], n: ['#0C1F22', '#1F4344', '#0A1A1A'] },
  meteor: { name: 'Meteor shower', drop: 2, d: ['#D3DDF8', '#FCE6CF', '#DCD3F4'], n: ['#0A0F2E', '#33296B', '#7A3E2E'] }, firelight: { name: 'Firelight', drop: 1, d: ['#FFDDB8', '#FFEFD8', '#FFD3AE'], n: ['#1E1016', '#6B2E16', '#2A130E'] },
  lightsout: { name: 'Lights out', boss: 'warden', d: ['#CDD3C4', '#E9EBD2', '#C3CBBE'], n: ['#070A08', '#2A3220', '#060807'] },
  abyss: { name: 'The deep', boss: 'deep', d: ['#BFD8DC', '#D3E8E2', '#A9C9CF'], n: ['#03151C', '#0B3A42', '#020C12'] },
  midnight: { name: 'Midnight', event: 'newyear', d: ['#D5CCF5', '#FBE7B8', '#E3D3F5'], n: ['#120A33', '#3B1B6B', '#5A3A12'] },
  storm: { name: 'Stormy sky', boss: 'frog', d: ['#C5CEDA', '#DEE4EA', '#C9D6D6'], n: ['#141A26', '#2C3A4C', '#10202A'] }, moon: { name: 'Full moon', boss: 'wolf', d: ['#DCE3F5', '#F5F1DE', '#D5DDF0'], n: ['#0C1230', '#39466F', '#0A0F28'] }, velvet: { name: 'Velvet night', boss: 'countess', d: ['#F0D3E2', '#F8E6EE', '#E3D2EE'], n: ['#2A0B2C', '#5C1741', '#1D0A28'] } };
var CONTRAST = 'white FFFFFF|grey 9E9E9E|orange E69F00|sky blue 56B4E9|green 20A67E|yellow F0E442|blue 4F88C9|red-orange E0702A|pink D287B3|cream FFE3B8|pale mint B6F0DC|lavender C9B8F5';
function colours(str) { return str.split('|').map(function (s) { var i = s.lastIndexOf(' '); return { name: s.slice(0, i), hex: '#' + s.slice(i + 1) }; }); }

var FX = {
  fireflies: { name: 'Fireflies', col: ['#FFE27A', '#FFF6C4', '#C9F27B'], rise: 1, glow: 1 },
  sparks: { name: 'Campfire sparks', cost: 15, col: ['#FF7A1A', '#FFC145', '#FF4D2E'], rise: 3, glow: 1 },
  confetti: { name: 'Confetti', cost: 25, col: ['#FF5A7A', '#FFD24A', '#4AC7F0', '#7BE08A', '#B58AF5'], rise: -2.4, bit: 1 },
  hearts: { name: 'Hearts', cost: 35, col: ['#FF5A7A', '#FF9DB5', '#E2304F'], rise: 1.6, heart: 1 },
  popcorn: { name: 'Popcorn', cost: 30, col: ['#FFF6DC', '#FFE9A8', '#FFFFFF'], rise: 3.4 },
  butterflies: { name: 'Butterflies', cost: 45, col: ['#FF9D3C', '#5BC0F0', '#B58AF5', '#FFD24A'], rise: 1.1, leaf: 1 },
  comets: { name: 'Shooting stars', cost: 60, col: ['#BFE6FF', '#FFFFFF', '#8FB8FF'], rise: -5, glow: 1 },
  coins: { name: 'Gold rush', cost: 85, col: ['#FFC928', '#FFE07A', '#E09A10'], rise: -3.2, bit: 1 },
  disco: { name: 'Disco', boss: 'loon', col: ['#FF3D9A', '#3DF0FF', '#C9FF3D', '#A25BFF'], rise: 0, glow: 1, burst: 1 },
  magic: { name: 'Magic dust', boss: 'wizard', col: ['#C79BFF', '#8AF0D0', '#FFE27A'], rise: 1.4, glow: 1 },
  fireworks: { name: 'Fireworks', quest: 1, col: ['#FF5A4D', '#FFD65A', '#6FE3C4', '#7FB6FF', '#FF9DE0'], rise: 0, glow: 1, burst: 1 },
  dragonfire: { name: 'Dragon fire', cost: 350, col: ['#FF3B1A', '#FF8A1E', '#FFE04A', '#7AF0FF'], rise: 5, glow: 1, burst: 1 },
  stardust: { name: 'Stardust', drop: 3, col: ['#FFFFFF', '#FFE27A', '#C9A6FF', '#8FF0FF', '#FF9AD8'], rise: 1.4, glow: 1, burst: 1 },
  mallows: { name: 'Marshmallow rain', drop: 1, col: ['#FFFFFF', '#FFF1DC', '#F3C99A'], rise: -2.8 },
  whiteout: { name: 'Whiteout', boss: 'winter', col: ['#FFFFFF', '#CFEBFF', '#9FD2F5'], rise: -4.2, glow: 1 },
  moths: { name: 'Moth swarm', boss: 'moth', col: ['#CDBBA0', '#A3865E', '#FF6A4A', '#FFE9A8'], rise: 1.5, leaf: 1 },
  countdown: { name: 'Countdown confetti', event: 'newyear', col: ['#FFD04A', '#8A4FE0', '#FF6FA8', '#6FE3E8', '#FFFFFF'], rise: -2.6, bit: 1 },
  snow: { name: 'Snowfall', event: 'winter', col: ['#FFFFFF', '#CFEAFF'], rise: -1.2 },
  petals: { name: 'Petals', event: 'spring', col: ['#F9A8C5', '#FFD9E6', '#F07BA4'], rise: -1.6, leaf: 1 },
  bubbles: { name: 'Bubbles', event: 'summer', col: ['#9ADBEA', '#FFFFFF'], rise: 1.8, ring: 1 },
  leaves: { name: 'Falling leaves', event: 'autumn', col: ['#D9602B', '#E9A23B', '#A8442A'], rise: -2, leaf: 1 }
};
var EVENTS = {
  newyear: { name: 'New Year’s Bash', sub: 'Twelve boards, one for every chime at midnight', from: 0, tent: 'clock', fx: 'countdown' },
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

/* One prize per boss that can't be bought: LOOT.frog = ['sky', 'storm'] */
var KINDS = { who: ANIMALS, tent: TENTS, hat: HATS, sky: SKIES, mark: MARKS, frame: FRAMES, pal: PALS, fx: FX }, LOOT = { bear: ['hat', 'crown'] };
Object.keys(KINDS).forEach(function (k) { Object.keys(KINDS[k]).forEach(function (j) { if (KINDS[k][j].boss) LOOT[KINDS[k][j].boss] = [k, j]; }); });

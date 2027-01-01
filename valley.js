/* Tentative – Bigfoot's Valley: a secret map of twenty boards. Unlock it with marshmallows, or for free by finding five torn pieces in supply drops. */
LEVELS.season.valley = ["Naaaaaabacaaaabacddaadaeeddddaeeefdfeeeefffeeggfff","Naabbbbbacbbdbdacccdddcceedddcffegddccfgggdccggggg","Naaaaaaaabbaaaaccbbaaaaddbeedaaddbeedadddfedddddgfehdhhhgffhhhhhg","Nabbbccccabbbbdccaabbbdecabbfbeecaaffffeeaaaafffeghaffffeghheeeee","Haaabccccaaabcccdeeaaadddeeeeadddeeefadddeeffffddgegfhfffggghhfff","Haaaaabbbcaaadbebcaaaddeecaaafdeecaaafdfeccaffffegcchhffegcchhhhe","Naaaaaaabbaaacccbbbaaaccddbbaeadddfffaeaeeegffaeeeegggfaeeeegghfaieeegghfiiigggghf","Haaabbccccaaaabbbbcaaaabbbbbaaabbbbbdaeabfbbddeeaffbghheeeifbghgeeiifggggeeeiiiggg","Haaaaaaabbcddaababecdddbbbbecfffbbbeecccfeeeeeccffeegeecccffggeechhhfggegiiihffggg","Haaaabbcccdaaabbbccddaaabbbceeffbbbcceefbbfccceeffbffccgeffffhhcggfffihicgggffiiic","Uabbbcccccaabbccccbaabbcddcbaabbbbbbbaaebfffggaaehhhhggaaeehhhhgaaeehhiigeeeehiiii","Uaaaaabbccaddabbbecdddabebeeddddbeeeedffffeeggddfffgggghhhfffiiihhhhhfffihhhhfffii","Haabbccccccaaabcccddceeabbccddceeeeeffdggeeeeffffggeeefffgggghffffggggghhfffffgggihhhfffjjgihhhfjjjgg","Haaaaaabbbcadaaaaabecfdaaaaaeecfdgaaagggcfdggggggcchddgiiggcchhiiijjjcjhiiijjjjjjhhiiiijjjjhiiiiijjjj","Haabcccccddaabceccccdabbeeefffgbbbeeeeffgbbbeeeefgghheeeeiggghiieieiggghiiiiiiggghijiiiiigghhjjiiiggg","Uaaaaaabbbbcddaaaaaabcdddeeaafbcgghheeeficgghheeiiigggjheeiiijjjjhehiiijhjhhhhiiijhhhhhhiiijjjhhhhiii","Uabbbbbcccaaaabbbccaaaddbbccaaadddbbceeafdddddeeffgddddhefggddddhefgiiiiifffgiiiii","Uaaaaabbccdaaeeabccddaaeebbccddaaeeeffggdaaaeefffffaaaaefffffahhhffffiiahhjjjffiihhjjjjfiiihhhjjjjjjj","Uaaaabbbbccaaabbcccccaabbbbccccddddebccccdddeebbcccffdeeegghhiidjjjggghiddjjjgghhidddjjjghhddjjjjgggg","Uabbcccddddaabbcceeddaabcceeeedaaccceeeddfaafggggddffffhhhgggiifihhhhjgiiiiiihhjjiiiiiihhhhiiiiiiihhh"];
EVENTS.valley = { name: 'Bigfoot’s Valley', sub: 'Twenty boards on the trail of something big', from: 0, tent: 'cave', fx: 'fireflies' };
window.Valley = function (X) {
'use strict';
var ID = '0_valley', N = 20, COST = 500, GAP = 96, TOP = 330, END = 150;
function m() { return X.S.map; }
function won() { return X.S.season[ID] || []; }
function own(k, j) { return function () { if (X.S.own[k].indexOf(j) < 0) X.S.own[k].push(j); }; }
function track() {
  return [{ at: 5, name: 'Bigfoot print mark', pic: X.pic('mark', 'track'), give: own('mark', 'track') }, { at: 10, name: 'Misty valley sky', pic: X.pic('sky', 'misty'), give: own('sky', 'misty') },
    { at: 15, name: 'Cave tent', pic: tent('cave'), give: own('tent', 'cave') }, { at: 20, name: 'Bigfoot himself, and 100 marshmallows', pic: X.pic('who', 'bigfoot'), give: function () { own('who', 'bigfoot')(); X.S.mallow += 100; } }];
}
function next() { var l = won(); for (var i = 1; i <= N; i++) if (l.indexOf(i) < 0) return i; return 0; }
function piece() { // from a supply drop
  var q = m(); if (q.own || q.bits >= 5) return; q.bits++; if (q.bits === 5) q.own = 1;
}
function want() { return !m().own && m().bits < 5; }
function rewards() { var n = won().length; return track().map(function (r) { return '<div class="item"><span class="pic">' + r.pic + '</span><span class="sp"><h3>' + r.name + '</h3><span class="soft small">' + (n >= r.at ? 'Yours to keep' : 'At ' + r.at + ' boards') + '</span></span><b>' + Math.min(n, r.at) + '/' + r.at + '</b></div>'; }).join(''); }
function pieces() { var h = ''; for (var i = 0; i < 5; i++) h += '<span class="' + (i < m().bits ? 'on' : '') + '" style="--t:' + [-14, 9, -4, 15, -9][i] + 'deg">' + X.img('p_scrap') + '</span>'; return '<div class="scraps" role="img" aria-label="' + m().bits + ' of 5 map pieces">' + h + '</div>'; }
function x(i) { return .5 + .31 * Math.sin(i * 1.02 + .4); }
function y(i) { return TOP + (N - i) * GAP; }
function page(top) {
  var back = '<button class="btn slim" data-a="tab ' + (m().own ? 'atlas' : 'camp') + '">' + IC.back + (m().own ? 'Atlas' : 'Camp') + '</button>';
  if (!m().own) { var short = COST - X.S.mallow; return '<div class="wrap">' + back + top('A secret map') + '<div class="valley shut"><canvas></canvas><div class="eyes2"><i></i><i></i></div></div><p class="soft">Somewhere past the Deep Woods there’s a valley that isn’t on any map. The footprints there are <b>very</b> large.</p>' + pieces() + '<p class="center"><b>' + m().bits + ' of 5 map pieces</b></p><p class="soft small center">Find the pieces in supply drops, three stars or better, and the valley opens for free. Or buy the whole map now.</p>' + (short > 0 ? '<button class="btn" disabled>' + COST + ' ' + MALLOW + '</button><p class="soft small center">' + short + ' more to go</p>' : '<button class="btn main" data-a="vbuy">Buy the map for ' + COST + ' ' + MALLOW + '</button>') + '<h3>What’s out there</h3>' + rewards() + '</div>'; }
  var l = won(), now = next(), h = '', i; for (i = 1; i <= N; i++) { var d = l.indexOf(i) >= 0, u = d || i <= l.length + 2, p = X.puzzle('s:' + ID + ':' + i); h += '<button class="lv' + (d ? ' done' : u ? '' : ' lock') + (i === now ? ' now' : '') + (i % 5 ? '' : ' mile') + '" style="left:' + x(i) * 100 + '%;top:' + y(i) + 'px" data-a="play s:' + ID + ':' + i + '"' + (u ? '' : ' disabled') + ' aria-label="Board ' + i + ', ' + X.DNAME[p.d] + (d ? ', solved' : '') + '">' + i + '<i>' + X.DNAME[p.d] + '</i></button>'; }
  var b = Math.min(N, (now || N) + 3); // he always keeps a few boards ahead, until you catch him
  return '<div class="wrap">' + back + top('Bigfoot’s Valley') + '<p class="soft">' + (l.length === N ? 'You found him. He says you can stay as long as you like.' : l.length + ' of ' + N + ' boards. Follow the footprints.') + '</p><div class="valley" style="height:' + (TOP + N * GAP + END) + 'px"><canvas></canvas>' + X.img('tent_cave', 'vcave') + X.img('tent_ridge', 'vcamp') + X.img('who_bigfoot', 'vfoot' + (now ? '' : ' met')) + h + '</div><h3>Rewards</h3>' + rewards() + '<button class="btn main" data-a="land 2">See what’s past the valley</button></div>' + '<style>.vfoot{left:' + (now ? (x(b) > .5 ? 7 : 93) : 50) + '%;top:' + (now ? y(b) - 26 : 196) + 'px}</style>';
}
function mount() {
  var cv = document.querySelector('.valley canvas'); if (!cv) return; var box = cv.parentNode, r = []; for (var i = 1; i <= N; i++) r.push([x(i), y(i)]); Skies.valley(cv, document.documentElement.classList.contains('night'), box.clientWidth, box.clientHeight, m().own ? r : null, won().length);
  var n = document.querySelector('.valley .now'); if (n && m().own) n.scrollIntoView({ block: 'center' });
}
function buy() { if (m().own || X.S.mallow < COST) return; X.S.mallow -= COST; m().own = 1; X.save(); X.snd('win'); X.celebrate(); X.toast('The valley is yours to explore.'); X.show('valley'); }
function card() { if (m().own && X.more) return X.more(); var o = m().own, n = won().length; return '<button class="item valleycard" data-a="tab valley"><span class="pic">' + (o ? X.img('who_bigfoot') : X.img('p_scrap')) + '</span><span class="sp"><h3>' + (o ? 'Bigfoot’s Valley' : 'A secret map') + '</h3><span class="small">' + (o ? n === N ? 'You found him!' : n + ' of ' + N + ' boards' : m().bits + ' of 5 pieces found') + '</span></span>' + IC.next + '</button>'; }
return { ID: ID, page: page, mount: mount, track: track, piece: piece, want: want, buy: buy, card: card, size: N };
};

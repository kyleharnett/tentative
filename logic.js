/* Tentative – puzzle logic. Shared by the app (hints) and tools/generate.js (rating). */
(function (root) {
  'use strict';
  var cache = {};

  /* rule (optional): '~r3.4.5' a river, '~f12' campfires, '~t' + patch number for a patch that needs two tents. Several can follow each other.
     P.off squares can't hold a tent, P.solid ones can't even be marked. Fires become extra units: exactly one tent among the squares around each. */
  function make(str, once, rule) {
    var key = str + (rule || ''); if (cache[key]) return cache[key];
    var n = Math.round(Math.sqrt(str.length)), N = n * n, c, i, j;
    var P = { n: n, N: N, reg: [], units: [], peers: [], off: new Uint8Array(N), solid: new Uint8Array(N), river: [], fires: [], twin: [], rule: rule || '' };
    for (c = 0; c < N; c++) P.reg.push(str.charCodeAt(c) - 97);
    P.m = Math.max.apply(null, P.reg) + 1; P.R = 2 * n + P.m;      // number of patches; end of the patch units
    P.rule.split('~').filter(Boolean).forEach(function (q) { var l = q.slice(1).split('.').map(Number); if (q[0] === 'r') P.river = l; if (q[0] === 'f') P.fires = l; if (q[0] === 't') P.twin = l; });
    for (i = 0; i < P.R; i++) P.units.push([]);       // rows, columns, patches
    for (c = 0; c < N; c++) {
      P.units[(c / n) | 0].push(c);
      P.units[n + c % n].push(c);
      P.units[2 * n + P.reg[c]].push(c);
    }
    function near(a, b) { return Math.abs(((a / n) | 0) - ((b / n) | 0)) < 2 && Math.abs(a % n - b % n) < 2; }
    P.river.forEach(function (w) { P.solid[w] = P.off[w] = 1; [w % n ? w - 1 : -1, w % n < n - 1 ? w + 1 : -1, w - n, w + n].forEach(function (d) { if (d >= 0 && d < N) P.off[d] = 1; }); });
    P.fires.forEach(function (f) { var u = []; P.solid[f] = P.off[f] = 1; for (j = 0; j < N; j++) if (j !== f && near(f, j)) u.push(j); P.units.push(u); });
    P.need = P.units.map(function (u, i) { return P.twin.indexOf(i - 2 * n) >= 0 && i < P.R ? 2 : 1; });
    P.of = P.reg.map(function (g, c) { var l = [(c / n) | 0, n + c % n, 2 * n + g]; P.fires.forEach(function (f, i) { if (f !== c && near(f, c)) l.push(P.R + i); }); return l; });
    for (c = 0; c < N; c++) {
      var r = (c / n) | 0, k = c % n, list = [];
      for (j = 0; j < N; j++) {
        if (j === c) continue;
        var r2 = (j / n) | 0, k2 = j % n;
        if (r === r2 || k === k2 || (P.reg[j] === P.reg[c] && P.need[2 * n + P.reg[c]] === 1) || (Math.abs(r - r2) < 2 && Math.abs(k - k2) < 2) || (P.fires.length && P.of[c].some(function (u) { return u >= P.R && P.of[j].indexOf(u) >= 0; }))) list.push(j);
      }
      P.peers.push(list);
    }
    P.sees = P.peers.map(function (l) { var a = new Uint8Array(N); l.forEach(function (x) { a[x] = 1; }); return a; });
    if (!once) cache[key] = P;
    return P;
  }
  /* Like solve(), for boards with extra rules. */
  function solveP(P, max) {
    if (!P.rule) return solve(P.reg, P.n, max);
    var n = P.n, out = [], cols = [], left = P.need.slice(), last = P.units.map(function (u) { return (u[u.length - 1] / n) | 0; });
    (function go(r, cm) {
      if (r === n) { for (var u = 2 * n; u < left.length; u++) if (left[u]) return; out.push(cols.slice()); return; }
      for (var q = 2 * n; q < left.length; q++) if (left[q] && last[q] < r) return;
      for (var k = 0; k < n && out.length < max; k++) {
        var c = r * n + k; if (cm & (1 << k) || P.off[c] || (r && Math.abs(cols[r - 1] - k) < 2)) continue;
        var us = P.of[c], ok = true, i; for (i = 2; i < us.length; i++) if (!left[us[i]]) ok = false; if (!ok) continue;
        for (i = 2; i < us.length; i++) left[us[i]]--; cols[r] = k; go(r + 1, cm | 1 << k); for (i = 2; i < us.length; i++) left[us[i]]++;
      }
    })(0, 0);
    return out;
  }

  /* All solutions up to `max`, as arrays of column-per-row. */
  function solve(reg, n, max) {
    var out = [], cols = new Array(n), due = new Array(n).fill(0), last = {}, c, g;
    for (c = 0; c < n * n; c++) last[reg[c]] = (c / n) | 0;
    for (g in last) for (c = last[g] + 1; c <= n; c++) due[c] |= 1 << g;   // patches that must be filled before row c
    (function go(r, cm, rm) {
      if (r === n) { out.push(cols.slice()); return; }
      if ((rm & due[r]) !== due[r]) return;
      for (var k = 0; k < n && out.length < max; k++) {
        var g = 1 << reg[r * n + k];
        if (cm & (1 << k) || rm & g || (r && Math.abs(cols[r - 1] - k) < 2)) continue;
        cols[r] = k;
        go(r + 1, cm | 1 << k, rm | g);
      }
    })(0, 0, 0);
    return out;
  }

  /* Candidate state: cand[c] = 1 while a tent is still possible at c. */
  function state(P, tents, crossed) {
    var S = { cand: new Uint8Array(P.N).fill(1), done: new Uint8Array(P.units.length), left: P.need.slice() };
    for (var o = 0; o < P.N; o++) if (P.off[o]) S.cand[o] = 0;
    crossed.forEach(function (c) { S.cand[c] = 0; });
    tents.forEach(function (c) { place(P, S, c); });
    return S;
  }
  function place(P, S, c) {
    S.cand[c] = 0;
    P.peers[c].forEach(function (p) { S.cand[p] = 0; });
    P.of[c].forEach(function (u) { if (--S.left[u] < 1) { S.done[u] = 1; if (P.need[u] > 1) P.units[u].forEach(function (x) { S.cand[x] = 0; }); } });
  }
  function open(P, S, u) { return P.units[u].filter(function (c) { return S.cand[c]; }); }
  function combos(a, k) {
    if (!k) return [[]];
    var out = [];
    for (var i = 0; i <= a.length - k; i++) combos(a.slice(i + 1), k - 1).forEach(function (t) { out.push([a[i]].concat(t)); });
    return out;
  }

  /* The easiest next deduction, or null.
     {tier, kind, place|elim:[cells], units:[unit ids], dead?:unit, chain?:[cells]} */
  function next(P, S) {
    var n = P.n, u, i, k, live = [], op = [], c;
    for (u = 0; u < P.units.length; u++) if (!S.done[u]) { op[u] = open(P, S, u); live.push(u); if (op[u].length < S.left[u]) return { broken: u }; }
    var byReg = live.slice().sort(function (a, b) { return (b >= 2 * n) - (a >= 2 * n); });

    for (i = 0; i < byReg.length; i++) if (op[byReg[i]].length === S.left[byReg[i]]) return { tier: 1, kind: 'single', place: op[byReg[i]], units: [byReg[i]] };

    for (i = 0; i < byReg.length; i++) {               // locked patch <-> line
      u = byReg[i]; if (u >= P.R || S.left[u] > 1) continue;
      var targets = u >= 2 * n ? [function (c) { return (c / n) | 0; }, function (c) { return n + c % n; }] : [function (c) { return 2 * n + P.reg[c]; }];
      for (k = 0; k < targets.length; k++) {
        var t = targets[k](op[u][0]);
        if (!op[u].every(function (c) { return targets[k](c) === t; }) || S.left[t] > 1 || !op[t]) continue;
        var el = op[t].filter(function (c) { return op[u].indexOf(c) < 0; });
        if (el.length) return { tier: 2, kind: u >= 2 * n ? 'claim' : 'lineclaim', elim: el, units: [u, t] };
      }
    }
    var best = null;                                    // cells that would wipe out a whole unit
    for (i = 0; i < byReg.length; i++) {
      u = byReg[i];
      if (op[u].length > 9 || (best && op[u].length >= best.size)) continue;
      var kill = [];
      for (c = 0; c < P.N; c++) if (S.cand[c]) { var self = op[u].indexOf(c) >= 0; if (self && S.left[u] < 2) continue; if (op[u].filter(function (x) { return x !== c && !P.sees[c][x]; }).length < S.left[u] - (self ? 1 : 0)) kill.push(c); }
      if (kill.length) best = { tier: op[u].length <= 3 ? 2 : 3, kind: 'overlap', elim: kill, units: [u], size: op[u].length };
    }
    if (best) return best;

    var regs = live.filter(function (u) { return u >= 2 * n && u < P.R; }), sum = function (us) { return us.reduce(function (t, u) { return t + S.left[u]; }, 0); };
    var axes = [live.filter(function (u) { return u < n; }), live.filter(function (u) { return u >= n && u < 2 * n; })];
    for (k = P.twin.length ? 1 : 2; k <= 4 && k < regs.length; k++) {
      for (var a = 0; a < 2; a++) {
        var lineOf = a ? function (c) { return n + c % n; } : function (c) { return (c / n) | 0; };
        var regOf = function (c) { return 2 * n + P.reg[c]; };
        var tries = [[regs, lineOf, 'subset'], [axes[a], regOf, 'cosubset']];
        for (var q = 0; q < 2; q++) {
          var f = tries[q][1], span = {}, pool = tries[q][0].filter(function (u) {
            var s = {}; op[u].forEach(function (c) { s[f(c)] = 1; });
            span[u] = Object.keys(s).map(Number); return span[u].length <= k + (P.twin.length && !q ? 1 : 0);
          });
          var cs = combos(pool, k);
          for (i = 0; i < cs.length; i++) {
            var un = {}; cs[i].forEach(function (u) { span[u].forEach(function (x) { un[x] = 1; }); });
            var ks = Object.keys(un).map(Number);
            if (q ? sum(ks) !== k : ks.length !== sum(cs[i])) continue;
            var src = cs[i], rem = [];
            ks.forEach(function (x) { op[x].forEach(function (c) {
              var home = q ? lineOf(c) : regOf(c);
              if (src.indexOf(home) < 0) rem.push(c);
            }); });
            if (rem.length) return { tier: k < 3 ? 4 : 5, kind: tries[q][2], elim: rem, units: src, into: ks, k: k };
          }
        }
      }
    }
    var ch = null;                                      // short what-if chains
    for (c = 0; c < P.N; c++) if (S.cand[c]) {
      var r = chain(P, S, c, ch ? ch.chain.length - 2 : 4);
      if (r && (!ch || r.chain.length < ch.chain.length)) ch = { tier: 6, kind: 'chain', elim: [c], units: [r.dead], chain: r.chain };
    }
    return ch;
  }
  function chain(P, S, c, depth) {
    var T = { cand: S.cand.slice(), done: S.done.slice(), left: S.left.slice() }, path = [c];
    place(P, T, c);
    for (;;) {
      var one = -1;
      for (var u = 0; u < P.units.length; u++) if (!T.done[u]) {
        var o = open(P, T, u);
        if (o.length < T.left[u]) return { dead: u, chain: path };
        if (o.length === T.left[u] && one < 0) one = o[0];
      }
      if (one < 0 || path.length > depth) return null;
      path.push(one); place(P, T, one);
    }
  }

  /* Solve by logic alone; returns {ok, tier, score, steps}. */
  function rate(P, maxTier) {
    var S = state(P, [], []), left = P.n, tier = 0, score = 0, steps = 0;
    while (left) {
      var s = next(P, S);
      if (!s || s.broken !== undefined || s.tier > maxTier) return { ok: false };
      tier = Math.max(tier, s.tier); score += s.tier * s.tier; steps++;
      if (s.place) { s.place.forEach(function (c) { if (S.cand[c]) { place(P, S, c); left--; } else S.bad = 1; }); if (S.bad) return { ok: false }; } else s.elim.forEach(function (c) { S.cand[c] = 0; });
    }
    return { ok: true, tier: tier, score: score, steps: steps };
  }

  var api = { make: make, solve: solve, solveP: solveP, state: state, next: next, rate: rate };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic = api;
})(typeof window !== 'undefined' ? window : globalThis);

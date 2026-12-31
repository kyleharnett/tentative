/* Web version only: offline copy, updates, and the Add to Home Screen tip for iPhones. */
(function () {
  'use strict';
  var standalone = navigator.standalone || matchMedia('(display-mode:standalone)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), had = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (navigator.serviceWorker) { navigator.serviceWorker.register('sw.js').catch(function () {}); navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) window.WEB_NEW = true; had = true; }); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (window.WEB_NEW && TENTATIVE.idle()) return location.reload(); if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {}); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  var link = /(CAMP|TENT)\.[\w-]+\.[a-z0-9]{3}/.exec(location.hash), android = /Android/.test(navigator.userAgent), APK = 'Tentative.apk', here = location.origin + location.pathname, get = /[?&]get\b/.test(location.search); link = link && link[0];
  /* notifications: used by online.js. On an iPhone these exist only in the copy on the Home Screen. */
  var PUB = 'BDc14uhW2fgw3UTlpD6S_pF6Hakh-Dp6jylfDdM3VkC4SYYc23w368kVz2snScXkb4TAv5DHSm7fwVmTMXu3PeY'; function raw(s) { return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }); }
  window.PUSHER = {
    can: function () { return !!(navigator.serviceWorker && window.PushManager && window.Notification && (standalone || !(ios || android))); },
    ask: function () { return new Promise(function (ok) { var p = Notification.requestPermission(ok); if (p && p.then) p.then(ok, function () { ok('default'); }); }); },
    sub: function (on) { return navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription().then(function (s) { if (!on || s) return s; return Notification.permission === 'granted' ? r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(PUB) }) : null; }); }).then(function (s) { return s && s.toJSON(); }); }
  };
  function mem(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} }
  function open() { if (!link || (standalone && mem('tent-link') === link)) return; if (standalone) mem('tent-link', link); else history.replaceState(null, '', location.pathname); window.LINK = link; window.onShared(); }
  window.addEventListener('hashchange', function () { if (/(CAMP|TENT)\./.test(location.hash)) location.reload(); });
  if (android && !standalone && (link || !mem('tent-web'))) {
    var a = document.createElement('div'); a.className = 'addhome';
    var steps = '<ol><li><a class="btn' + (link ? '' : ' main') + '" href="' + APK + '" download="Tentative.apk">Download the game</a></li><li>Open the download and tap <b>Install</b>. Android may ask you to allow it first.</li><li>Open Tentative and tap <b>Set up camp and connect</b>.</li>' + (link ? '<li>Come back here and tap <b>Open in Tentative</b>.</li>' : '') + '</ol><p><b>Opened in the wrong app?</b> Open your Files app, go to Downloads, then tap Tentative.apk. If you’re asked which app to use, pick <b>Package installer</b>.</p>';
    a.innerHTML = '<div><img src="img/icon-180.png" alt="" width="76" height="76"><h2>' + (!link ? 'Tentative' : link[0] === 'C' ? 'You’re invited to a group' : 'You’ve been challenged') + '</h2>' + (link ? '<a class="btn main" href="intent://open/' + link + '#Intent;scheme=tentative;package=ca.tentative.game;S.browser_fallback_url=' + encodeURIComponent(here + '?get=1#' + link) + ';end">Open in Tentative</a>' : '<p>A free camping puzzle game.</p>') + (link && !get ? '<a class="btn" href="' + here + '?get=1#' + link + '">I don’t have the game yet</a>' : (link ? '<p><b>Already have Tentative?</b> You don’t need to download it again. Tap <b>Copy my invite</b>, then in the game tap <b>Family</b>, <b>I was sent an invite link</b> and <b>Paste from clipboard</b>.</p><a class="btn main" id="cp" href="#">Copy my invite</a><h2>New here?</h2>' : '') + steps) + '<button class="btn">Play in the browser instead</button></div>';
    a.querySelector('button').onclick = function () { mem('tent-web', '1'); a.remove(); open(); }; document.body.appendChild(a); var cp = a.querySelector('#cp'); if (cp) cp.onclick = function (e) { e.preventDefault(); navigator.clipboard.writeText(link).then(function () { cp.textContent = 'Copied. Now open Tentative'; }, function () { prompt('Copy this:', link); }); }; return;
  }
  if (!ios || standalone) return open();
  if (link) { var mf = document.querySelector('link[rel=manifest]'); if (mf) mf.remove(); } // so the Home Screen copy remembers the invite
  // Safari and the Home Screen app keep separate saves, so ask before anyone starts playing.
  var d = document.createElement('div'); d.className = 'addhome';
  d.innerHTML = '<div><img src="img/icon-180.png" alt="" width="76" height="76"><h2>Add Tentative to your Home Screen first</h2><p>That gives you the full game, offline play and saved progress.</p><ol><li>Tap <b>Share</b> in Safari. If you don’t see it, tap the <b>•••</b> button.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Tentative from your Home Screen.</li></ol><button class="btn">Just play here for now</button></div>';
  d.querySelector('button').onclick = function () { d.remove(); open(); }; document.body.appendChild(d);
})();

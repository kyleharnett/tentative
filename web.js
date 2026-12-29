/* Web version only: offline copy, updates, and the Add to Home Screen tip for iPhones. */
(function () {
  'use strict';
  var standalone = navigator.standalone || matchMedia('(display-mode:standalone)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), had = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (navigator.serviceWorker) { navigator.serviceWorker.register('sw.js').catch(function () {}); navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) window.WEB_NEW = true; had = true; }); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (window.WEB_NEW && TENTATIVE.idle()) return location.reload(); if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {}); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  var link = /(CAMP|TENT)\.[\w-]+\.[a-z0-9]{3}/.exec(location.hash), android = /Android/.test(navigator.userAgent), APK = 'https://github.com/Kyleharnett/tentative/raw/main/Tentative.apk'; link = link && link[0];
  function mem(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} }
  function open() { if (!link || (standalone && mem('tent-link') === link)) return; if (standalone) mem('tent-link', link); else history.replaceState(null, '', location.pathname); window.LINK = link; window.onShared(); }
  window.addEventListener('hashchange', function () { if (/(CAMP|TENT)\./.test(location.hash)) location.reload(); });
  if (android && !standalone && (link || !mem('tent-web'))) {
    var a = document.createElement('div'); a.className = 'addhome';
    a.innerHTML = '<div><img src="img/icon-180.png" alt="" width="76" height="76"><h2>' + (!link ? 'Tentative' : link[0] === 'C' ? 'You’re invited to a group' : 'You’ve been challenged') + '</h2>' + (link ? '<a class="btn main" href="intent://open/' + link + '#Intent;scheme=tentative;package=ca.tentative.game;S.browser_fallback_url=' + encodeURIComponent(APK) + ';end">Open in Tentative</a><p>Don’t have the game yet? Get it, then tap your link again.</p>' : '<p>A free camping puzzle game.</p>') + '<a class="btn' + (link ? '' : ' main') + '" href="' + APK + '">Get the Android game</a><p>Open the file when it’s done. Android may ask you to allow the install.</p><button class="btn">Play in the browser instead</button></div>';
    a.querySelector('button').onclick = function () { mem('tent-web', '1'); a.remove(); open(); }; document.body.appendChild(a); return;
  }
  if (!ios || standalone) return open();
  if (link) { var mf = document.querySelector('link[rel=manifest]'); if (mf) mf.remove(); } // so the Home Screen copy remembers the invite
  // Safari and the Home Screen app keep separate saves, so ask before anyone starts playing.
  var d = document.createElement('div'); d.className = 'addhome';
  d.innerHTML = '<div><img src="img/icon-180.png" alt="" width="76" height="76"><h2>Add Tentative to your Home Screen first</h2><p>That gives you the full game, offline play and saved progress.</p><ol><li>Tap <b>Share</b> in Safari. If you don’t see it, tap the <b>•••</b> button.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Tentative from your Home Screen.</li></ol><button class="btn">Just play here for now</button></div>';
  d.querySelector('button').onclick = function () { d.remove(); open(); }; document.body.appendChild(d);
})();

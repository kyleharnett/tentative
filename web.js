/* Web version only: offline copy, updates, and the Add to Home Screen tip for iPhones. */
(function () {
  'use strict';
  var standalone = navigator.standalone || matchMedia('(display-mode:standalone)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), had = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (navigator.serviceWorker) { navigator.serviceWorker.register('sw.js').catch(function () {}); navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) window.WEB_NEW = true; had = true; }); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (window.WEB_NEW && TENTATIVE.idle()) return location.reload(); if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {}); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if (!ios || standalone) return;
  // Safari and the Home Screen app keep separate saves, so ask before anyone starts playing.
  var d = document.createElement('div'); d.className = 'addhome';
  d.innerHTML = '<div><img src="img/icon-180.png" alt="" width="76" height="76"><h2>Add Tentative to your Home Screen first</h2><p>That gives you the full game, offline play and saved progress.</p><ol><li>Tap <b>Share</b> in Safari. If you don’t see it, tap the <b>•••</b> button.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Tentative from your Home Screen.</li></ol><button class="btn">Just play here for now</button></div>';
  d.querySelector('button').onclick = function () { d.remove(); }; document.body.appendChild(d);
})();

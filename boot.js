// Écran de démarrage retiré dès que l'app s'affiche, puis service worker (mode hors ligne).
(function () {
  var root = document.getElementById('root');
  var done = function () {
    var b = document.getElementById('boot');
    if (b) b.remove();
  };
  if (root.childElementCount) done();
  else new MutationObserver(function (m, o) { if (root.childElementCount) { done(); o.disconnect(); } }).observe(root, { childList: true });
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
})();

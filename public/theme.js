// Loaded from index.html before the app. A file, not inline: the server's security policy
// refuses inline scripts.
// Pick light or dark before the first paint, so the page never flashes the wrong one.
(function () {
  var t = null;
  try { t = localStorage.getItem('utsushi-theme'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
})();

// Stands in for the phone app's shell when the game runs in a browser.
(function () {
  var touch = navigator.maxTouchPoints > 0;
  var home = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  var quiet = function () {}; // the person closed the share sheet

  window.Droid = {
    save: function (name, text) {
      var file = new File([text], name, { type: 'application/x-chess-pgn' });
      if (touch && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(quiet); return }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(file); a.download = name; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href) }, 60000);
    },
    share: function (text) {
      if (navigator.share) { navigator.share({ text: text }).catch(quiet); return }
      navigator.clipboard.writeText(text).then(function () { alert('Game copied.') }, function () { alert('This browser can’t share. Use Save file instead.') });
    },
    old: function () { return '' }, keep: quiet
  };

  document.addEventListener('DOMContentLoaded', function () {
    var add = function (parent, before, tag, id, text) { var e = document.createElement(tag); e.id = id; e.textContent = text; parent.insertBefore(e, before) };
    add(document.body, null, 'div', 'turn', 'Turn your phone upright to play.');
    if (!navigator.vibrate) document.getElementById('vib').parentNode.style.display = 'none';
    // navigator.standalone exists only in Safari on iPhone and iPad
    var menu = document.querySelector('#home .menu');
    if ('standalone' in navigator && !home) add(menu.parentNode, menu, 'p', 'keep', 'To keep your games, add this to your Home Screen before you start. Tap ⋯ or Share, then Add to Home Screen.');
  });

  if ('serviceWorker' in navigator) window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready }).then(function (reg) {
      if (home) reg.active.postMessage('engine'); // fetch Stockfish now, so that it works offline
    }).catch(quiet);
  });
})();

/* Click any photo on a project page to open it full size.
   Swipe left or right to move between photos; tap the photo or the x to close.
   Images that are links (such as the homepage tiles) are left alone. */
(function () {
  var imgs = Array.prototype.slice.call(document.querySelectorAll('img')).filter(function (img) {
    return !img.closest('a') && !img.closest('header') && !img.closest('footer');
  });
  if (!imgs.length) return;

  var css = [
    '.lb { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;',
    '  background: rgba(18, 18, 16, 0.96); padding: 1rem; touch-action: pan-y; }',
    '.lb[hidden] { display: none; }',
    '.lb-fig { margin: 0; display: flex; align-items: center; justify-content: center; }',
    '.lb-fig img { display: block; max-width: calc(100vw - 2rem); max-height: calc(100vh - 4.5rem); width: auto; height: auto; object-fit: contain; user-select: none; -webkit-user-drag: none; }',
    '.lb-close { position: absolute; top: 0.25rem; right: 0.5rem; background: none; border: 0; color: #fff; font: inherit; font-size: 2.25rem; line-height: 1; cursor: pointer; padding: 0.75rem; opacity: 0.85; }',
    '.lb-close:hover { opacity: 1; }',
    '.lb-count { position: absolute; bottom: 1rem; left: 0; right: 0; text-align: center; color: #fff; font-size: 0.85rem; opacity: 0.7; }',
    '.lb-target { cursor: zoom-in; }',
    'body.lb-open { overflow: hidden; }'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var box = document.createElement('div');
  box.className = 'lb';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML =
    '<button type="button" class="lb-close" aria-label="Close">&times;</button>' +
    '<figure class="lb-fig"><img alt=""></figure>' +
    '<span class="lb-count"></span>';
  document.body.appendChild(box);

  var big = box.querySelector('img');
  var count = box.querySelector('.lb-count');
  var idx = 0;

  function show(i) {
    idx = (i + imgs.length) % imgs.length;
    var src = imgs[idx];
    big.src = src.currentSrc || src.src;
    big.alt = src.alt || '';
    count.textContent = imgs.length > 1 ? (idx + 1) + ' / ' + imgs.length : '';
    box.hidden = false;
    document.body.classList.add('lb-open');
  }

  function close() {
    box.hidden = true;
    document.body.classList.remove('lb-open');
  }

  function step(d) { show(idx + d); }

  imgs.forEach(function (img, i) {
    img.classList.add('lb-target');
    img.addEventListener('click', function () { show(i); });
  });

  // Tap the photo itself or the empty area around it to close
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lb-fig') || e.target === big) close();
  });
  box.querySelector('.lb-close').addEventListener('click', close);

  // Swipe to move between photos
  var startX = null, startY = null;
  box.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  // Keyboard: arrows move, Escape closes
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
})();

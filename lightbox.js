/* Click any photo on a project page to open it full size.
   Images that are links (such as the homepage tiles) are left alone. */
(function () {
  var imgs = Array.prototype.slice.call(document.querySelectorAll('img')).filter(function (img) {
    return !img.closest('a') && !img.closest('header') && !img.closest('footer');
  });
  if (!imgs.length) return;

  var css = [
    '.lb { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;',
    '  background: rgba(18, 18, 16, 0.94); padding: 3.5rem 4.5rem; }',
    '.lb[hidden] { display: none; }',
    '.lb-fig { margin: 0; display: flex; align-items: center; justify-content: center; max-width: 100%; max-height: 100%; }',
    '.lb-fig img { display: block; max-width: calc(100vw - 9rem); max-height: calc(100vh - 7rem); width: auto; height: auto; object-fit: contain; }',
    '.lb button { position: absolute; background: none; border: 0; color: #fff; font: inherit; font-size: 2rem; line-height: 1; cursor: pointer; padding: 0.75rem; opacity: 0.8; }',
    '.lb button:hover { opacity: 1; }',
    '.lb-close { top: 0.5rem; right: 0.75rem; }',
    '.lb-prev { left: 0.5rem; top: 50%; transform: translateY(-50%); }',
    '.lb-next { right: 0.5rem; top: 50%; transform: translateY(-50%); }',
    '.lb-count { position: absolute; bottom: 0.9rem; left: 0; right: 0; text-align: center; color: #fff; font-size: 0.85rem; opacity: 0.7; }',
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
    '<button type="button" class="lb-prev" aria-label="Previous photo">&larr;</button>' +
    '<figure class="lb-fig"><img alt=""></figure>' +
    '<button type="button" class="lb-next" aria-label="Next photo">&rarr;</button>' +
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

  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lb-fig')) close();
  });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
  box.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); step(1); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
})();

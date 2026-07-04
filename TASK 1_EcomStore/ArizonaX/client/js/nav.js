(function() {
  var b = document.getElementById('hamburgerBtn');
  var n = document.getElementById('mobileNav');
  var o = document.getElementById('mobileNavOverlay');
  var c = document.getElementById('mobileNavClose');
  if (b && n && o) {
    function open() {
      n.classList.add('is-open'); n.setAttribute('aria-hidden', 'false');
      o.classList.add('is-open'); b.classList.add('is-active'); b.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      n.classList.remove('is-open'); n.setAttribute('aria-hidden', 'true');
      o.classList.remove('is-open'); b.classList.remove('is-active'); b.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
    b.addEventListener('click', function() { n.classList.contains('is-open') ? close() : open(); });
    if (c) c.addEventListener('click', close);
    o.addEventListener('click', close);
    n.querySelectorAll('.nav-button').forEach(function(l) { l.addEventListener('click', close); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && n.classList.contains('is-open')) close(); });
  }
  if (typeof CartManager !== 'undefined' && CartManager.updateBadge) CartManager.updateBadge();
})();

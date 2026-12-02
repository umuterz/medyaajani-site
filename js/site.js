// medya ajanı. — site davranışları
(function () {
  var ust = document.querySelector('.ust');
  var onScroll = function () { ust && ust.classList.toggle('kaydi', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var btn = document.querySelector('.menu-ac'), menu = document.getElementById('menu');
  if (btn && menu) btn.addEventListener('click', function () {
    var acik = menu.classList.toggle('acik');
    btn.setAttribute('aria-expanded', acik ? 'true' : 'false');
    btn.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
  });

  // Tek açılış anı: vizör köşeleri başlığın etrafında kapanır, kayıt noktası yanar.
  var v = document.querySelector('.vizor');
  if (v) requestAnimationFrame(function () { setTimeout(function () { v.classList.add('acik'); }, 120); });
})();

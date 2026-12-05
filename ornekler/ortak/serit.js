// Medya Ajanı örnek tasarımları: üstte "Örnek tasarım" şeridi.
// Sayfa medyaajani.com/ornekler.html içindeki önizleme penceresinde açıldıysa şerit gösterilmez (orada zaten yazıyor).
(function () {
  var ad = (document.querySelector('meta[name="ornek-ad"]') || {}).content || 'Örnek tasarım';
  // Ziyaretçi sayacı (medyaajani.com/js/sayac.js; token yoksa boş). Kapak görseli çekilirken yüklenmez.
  if (!/[?&]kapak\b/.test(location.search)) { var sy = document.createElement('script'); sy.defer = true; sy.src = '../../js/sayac.js'; document.head.appendChild(sy); }
  if (window.self !== window.top || /[?&]kapak\b/.test(location.search)) { document.documentElement.classList.add('gomulu'); return; }
  var metin = 'Merhaba, sitenizdeki "' + ad + '" örneği gibi bir site istiyorum.';
  var wa = 'https://wa.me/905316707724?text=' + encodeURIComponent(metin);
  var s = document.createElement('div');
  s.className = 'ma-serit';
  s.setAttribute('role', 'note');
  s.innerHTML =
    '<a class="ma-geri" href="../../ornekler.html">← Örnekler</a>' +
    '<span><b>Örnek tasarım.</b> Marka adı, metinler ve fiyatlar örnektir; Medya Ajanı tarafından hazırlandı.</span>' +
    '<a class="ma-iste" href="' + wa + '" target="_blank" rel="noopener">Bu tasarımı istiyorum →</a>';
  var st = document.createElement('style');
  st.textContent =
    '.ma-serit{position:relative;z-index:1000;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 16px;padding:9px 16px;background:#0E0E13;color:#C9C4BA;font:13px/1.4 Inter,system-ui,-apple-system,sans-serif;text-align:center}' +
    '.ma-serit b{color:#FF5B3A;font-weight:600}' +
    '.ma-serit a{color:#F4F1EA;font-weight:600;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}' +
    '.ma-serit .ma-geri{color:#8B8B99;font-weight:500}';
  document.head.appendChild(st);
  document.body.insertBefore(s, document.body.firstChild);
})();

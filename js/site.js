// medya ajanı. — site davranışları
{
  const ust = document.querySelector('.ust');
  const kay = () => ust && ust.classList.toggle('kaydi', scrollY > 20);
  addEventListener('scroll', kay, { passive: true }); kay();

  // Mobil menü
  const ac = document.querySelector('.ac'), menu = document.getElementById('menu');
  if (ac && menu) {
    ac.addEventListener('click', () => {
      const acik = menu.classList.toggle('acik');
      ust.classList.toggle('acik-m', acik);
      ac.setAttribute('aria-expanded', acik ? 'true' : 'false');
      ac.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      menu.classList.remove('acik'); ust.classList.remove('acik-m'); ac.setAttribute('aria-expanded', 'false');
    }));
  }

  // Kaydırınca görünme
  const els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('gor'); io.unobserve(e.target); }
    }), { threshold: .1 });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('gor'));

  // Kamera ekranı: timecode + 3 sahne (4 sn)
  const ek = document.querySelector('.ekran');
  if (ek && ek.querySelector('.sahne')) {
    const sh = [...ek.querySelectorAll('.sahne')], tc = ek.querySelector('#tc'), il = ek.querySelector('#il'), sad = ek.querySelector('#sad');
    const adlar = ['01 / Reels', '02 / Reklam', '03 / Kokpit'], SURE = 4000;
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = n => String(n).padStart(2, '0'); const bas = performance.now(); let i = 0;
    const kare = t => {
      const g = Math.max(0, (Number.isFinite(t) ? t : performance.now()) - bas), s = Math.floor(g / 1000), fr = Math.floor((g % 1000) / 40);
      tc.textContent = `00:${p(Math.floor(s / 60))}:${p(s % 60)}:${p(fr)}`;
      const yeni = Math.floor(g / SURE) % sh.length;
      if (yeni !== i && sh[yeni]) { sh[i].classList.remove('aktif'); i = yeni; sh[i].classList.add('aktif'); sad.textContent = adlar[i]; ek.dataset.s = i; }
      il.style.width = ((g % SURE) / SURE * 100) + '%';
      if (!az) requestAnimationFrame(kare);
    };
    requestAnimationFrame(kare);
  }

  // Kokpit canlı önizleme: geniş ekranda sayfanın içinde açılır, telefonda tam sayfa (bağlantı) kalır
  const oz = document.querySelector('.onizle');
  if (oz) {
    const fr = oz.querySelector('iframe'), kapak = oz.querySelector('.onizle-kapak'), sif = oz.querySelector('.onizle-sifirla');
    const genis = matchMedia('(min-width: 761px)');
    oz.querySelector('[data-onizle]').addEventListener('click', e => {
      if (!genis.matches) return;
      e.preventDefault();
      fr.src = 'kokpit-demo/'; fr.hidden = false; kapak.hidden = true; sif.hidden = false;
    });
    sif.addEventListener('click', () => {
      Object.keys(localStorage).filter(k => k.startsWith('kokpit-onizleme:')).forEach(k => localStorage.removeItem(k));
      Object.keys(sessionStorage).filter(k => k.startsWith('kokpit-onizleme:')).forEach(k => sessionStorage.removeItem(k));
      fr.src = 'kokpit-demo/?' + Date.now();
    });
  }

  // Örnekler: geniş ekranda önizleme penceresi (masaüstü/telefon), telefonda doğrudan demo sayfası
  const gos = document.querySelector('.gosterici'), veri = document.getElementById('ornek-veri');
  if (gos && veri && gos.showModal) {
    const O = JSON.parse(veri.textContent), genis = matchMedia('(min-width: 761px)');
    const fr = gos.querySelector('iframe'), boy = [...gos.querySelectorAll('[data-boy]')];
    const temizHash = () => history.replaceState(null, '', location.pathname + location.search);
    const boyut = b => { gos.classList.toggle('tel', b === 'tel'); boy.forEach(x => x.setAttribute('aria-pressed', x.dataset.boy === b)); };
    const ac = slug => {
      const o = O[slug]; if (!o) return false;
      gos.querySelector('.g-ad').textContent = o.ad;
      gos.querySelector('.g-yeni').href = o.yol;
      const iste = gos.querySelector('.g-iste'); iste.href = o.wa; iste.textContent = o.iste;
      boyut('masa'); fr.src = o.yol;
      document.documentElement.classList.add('g-acik');
      gos.showModal();
      history.replaceState(null, '', '#' + slug);
      return true;
    };
    document.querySelectorAll('[data-ornek]').forEach(a => a.addEventListener('click', e => {
      if (genis.matches && ac(a.dataset.ornek)) e.preventDefault();
    }));
    boy.forEach(b => b.addEventListener('click', () => boyut(b.dataset.boy)));
    gos.querySelector('.g-kapat').addEventListener('click', () => gos.close());
    gos.addEventListener('click', e => { if (e.target === gos) gos.close(); });
    gos.addEventListener('close', () => { fr.src = 'about:blank'; document.documentElement.classList.remove('g-acik'); temizHash(); });
    const h = location.hash.slice(1);
    if (h && O[h] && genis.matches) ac(h);
  }
}

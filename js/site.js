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
  if (ek) {
    const sh = [...ek.querySelectorAll('.sahne')], tc = ek.querySelector('#tc'), il = ek.querySelector('#il'), sad = ek.querySelector('#sad');
    const adlar = ['01 / Reels', '02 / Reklam', '03 / Kokpit'], SURE = 4000;
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = n => String(n).padStart(2, '0'); const bas = performance.now(); let i = 0;
    const kare = t => {
      const g = Math.max(0, t - bas), s = Math.floor(g / 1000), fr = Math.floor((g % 1000) / 40);
      tc.textContent = `00:${p(Math.floor(s / 60))}:${p(s % 60)}:${p(fr)}`;
      const yeni = Math.floor(g / SURE) % sh.length;
      if (yeni !== i) { sh[i].classList.remove('aktif'); i = yeni; sh[i].classList.add('aktif'); sad.textContent = adlar[i]; ek.dataset.s = i; }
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
}

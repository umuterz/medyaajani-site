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
      const en = document.documentElement.lang === 'en';
      ac.setAttribute('aria-label', acik ? (en ? 'Close the menu' : 'Menüyü kapat') : (en ? 'Open the menu' : 'Menüyü aç'));
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      menu.classList.remove('acik'); ust.classList.remove('acik-m'); ac.setAttribute('aria-expanded', 'false');
    }));
  }

  // Geniş ekranda hizmet paneli: üstüne gelince ya da okla açılır, Esc ile kapanır
  const mg = document.querySelector('.mg'), mgA = mg && mg.querySelector('.mg-a');
  if (mg) {
    const ayar = a => { mg.classList.toggle('acik', a); mgA.setAttribute('aria-expanded', a); };
    mgA.addEventListener('click', () => ayar(!mg.classList.contains('acik')));
    mg.addEventListener('keydown', e => { if (e.key === 'Escape') { ayar(false); mgA.focus(); } });
    mg.addEventListener('focusout', e => { if (!mg.contains(e.relatedTarget)) ayar(false); });
    document.addEventListener('click', e => { if (!mg.contains(e.target)) ayar(false); });
  }

  // Kaydırınca görünme
  const els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('gor'); io.unobserve(e.target); }
    }), { threshold: .1 });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('gor'));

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

// Yukarı çık butonu: bir ekran aşağı inince belirir
{
  const y = document.querySelector('.yukari');
  if (y) {
    let bekle = false;
    const bak = () => { bekle = false; y.classList.toggle('gorun', scrollY > innerHeight * 0.9); };
    addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(bak); } }, { passive: true });
    bak();
    y.addEventListener('click', () => {
      const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTo({ top: 0, behavior: az ? 'auto' : 'smooth' });
      document.querySelector('.logo')?.focus({ preventScroll: true });
    });
  }
}

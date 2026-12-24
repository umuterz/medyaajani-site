// v3 bölümleri (bütün sayfalar): iş yayı, görününce oynayan klipler, kaydırmayla akan bölümler, plan seçici, teklif mesajı, video penceresi
{
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // İngilizce sayfalar (en/) için: dosya kökü ve kısa metinler
  const KOK = document.documentElement.dataset.kok || '', EN = document.documentElement.lang === 'en';
  const Y = EN ? { baslat: 'Resume motion', durdur: 'Pause motion', ses: 'sound on', yuk: 'loading', gonderi: 'posts', kopya: 'Copied', kopyaYok: "Couldn't copy" }
               : { baslat: 'Hareketi başlat', durdur: 'Hareketi durdur', ses: 'sesi açık', yuk: 'yükleniyor', gonderi: 'gönderi', kopya: 'Kopyalandı', kopyaYok: 'Kopyalanamadı' };
  const durB = document.querySelector('.dur-b'), yay = document.querySelector('.yay');
  let duruyor = az, acik = false, yayKlip = () => null, yayBasla = () => {};

  const oynat = v => { if (duruyor || acik) return; if (!v.src) v.src = v.dataset.src; v.play().then(() => v.classList.add('oynuyor')).catch(() => {}); };
  const durdur = v => { v.pause(); };

  // Aynı anda az video: ekranın ortasına (ya da imlece) en yakın olanlar oynar, yenisi kaydırma durunca başlar
  const gorunen = new Set(), EN_COK = matchMedia('(max-width:760px)').matches ? 1 : 2;
  let kayiyor = 0, ustunde = null;
  const hepsi = () => [...new Set([...gorunen, ...(yayKlip() ? [yayKlip()] : [])])];
  const sirala = () => {
    if (duruyor || acik || kayiyor) return;
    const uz = v => { if (v === ustunde) return -1; const r = v.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - innerWidth / 2, r.top + r.height / 2 - innerHeight / 2); };
    hepsi().map(v => [uz(v), v]).sort((a, b) => a[0] - b[0]).forEach(([, v], i) => i < EN_COK ? v.paused && oynat(v) : durdur(v));
  };
  addEventListener('scroll', () => { clearTimeout(kayiyor); kayiyor = setTimeout(() => { kayiyor = 0; sirala(); }, 180); }, { passive: true });
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const v = e.target.closest?.('[data-is]')?.querySelector('video[data-gorunce]') || null;
    if (v !== ustunde) { ustunde = v; if (v) sirala(); }
  });

  // ── İş yayı: konum sürekli bir sayı; kartlar en yakın uzaklığa göre dizilir, uçlar birleşir
  if (yay) {
  const kartlar = [...yay.querySelectorAll('.yk')], N = kartlar.length, adEl = document.querySelector('.yay-ad'), turEl = document.querySelector('.yay-tur');
  let yayGorunur = true, konum = 0, hedef = 0, secili = -1, kare = 0, tut = null, surukledi = false, sonDokunus = performance.now();
  const uzak = i => { let d = (i - konum) % N; if (d > N / 2) d -= N; if (d < -N / 2) d += N; return d; };
  const yerlestir = () => {
    const w = kartlar[0].offsetWidth;
    kartlar.forEach((k, i) => {
      const d = uzak(i), a = Math.abs(d), y = Math.sign(d);
      const x = y * (Math.min(a, 1) * w * 1.13 + Math.max(a - 1, 0) * w * .98);
      k.style.transform = `translate3d(${x}px,${Math.min(a, 5) ** 1.5 * 5}px,${-Math.min(a, 1) * 90 + Math.max(a - 1, 0) * 34}px) rotateY(${-y * Math.min(a, 4) * 11}deg)`;
      k.style.setProperty('--karart', Math.min(a * .22, .6));
      k.style.zIndex = 20 - Math.round(a);
      k.style.visibility = a > 4.4 ? 'hidden' : '';
      k.tabIndex = a < .5 ? 0 : -1;
    });
    const s = ((Math.round(konum) % N) + N) % N;
    if (s !== secili) {
      if (secili >= 0) { const v = kartlar[secili].querySelector('video'); v.classList.remove('oynuyor'); durdur(v); }
      secili = s; adEl.textContent = kartlar[s].dataset.ad; turEl.textContent = kartlar[s].dataset.tur;
    }
  };
  const adim = () => {
    const f = hedef - konum;
    if (!tut && Math.abs(f) < .002) { konum = hedef; yerlestir(); kare = 0; yay.classList.remove('gecis'); sirala(); return; }
    konum = az ? hedef : konum + f * (tut ? .35 : .085);
    yerlestir(); kare = requestAnimationFrame(adim);
  };
  const git = h => { hedef = h; yay.classList.add('gecis'); if (!kare) kare = requestAnimationFrame(adim); };
  const elle = h => { sonDokunus = performance.now(); git(h); };
  yayKlip = () => yayGorunur && !kare ? kartlar[secili].querySelector('video') : null;
  yayBasla = () => { sonDokunus = performance.now(); };
  yerlestir(); git(0);
  addEventListener('resize', yerlestir);

  yay.addEventListener('pointerdown', e => { if (e.button) return; tut = { x: e.clientX, h: hedef, id: e.pointerId, sx: e.clientX, st: e.timeStamp, hiz: 0 }; surukledi = false; });
  addEventListener('pointermove', e => {
    if (!tut || e.pointerId !== tut.id) return;
    const dx = e.clientX - tut.x;
    if (!surukledi && Math.abs(dx) > 6) { surukledi = true; yay.classList.add('tut'); }
    if (!surukledi) return;
    tut.hiz = (e.clientX - tut.sx) / Math.max(1, e.timeStamp - tut.st); tut.sx = e.clientX; tut.st = e.timeStamp;
    elle(tut.h - dx / (kartlar[0].offsetWidth * 1.05));
  });
  const birak = e => {
    if (!tut || e.pointerId !== tut.id) return;
    const h = tut.hiz; tut = null; yay.classList.remove('tut');
    if (surukledi) elle(Math.round(hedef - Math.max(-1.5, Math.min(1.5, h * .9)))); // savurma en çok ~2 kart
  };
  addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
  yay.addEventListener('click', e => {
    if (surukledi) { e.preventDefault(); e.stopImmediatePropagation(); surukledi = false; return; }
    const k = e.target.closest('.yk'); if (!k) return;
    const d = Math.round(uzak(kartlar.indexOf(k)));
    if (d) { e.stopImmediatePropagation(); elle(Math.round(hedef) + d); }
  });
  yay.addEventListener('keydown', e => {
    const y = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!y) return;
    e.preventDefault(); elle(Math.round(hedef) + y);
    kartlar[(((Math.round(hedef)) % N) + N) % N].focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-yon]').forEach(b => b.addEventListener('click', () => elle(Math.round(hedef) + +b.dataset.yon)));
  setInterval(() => {
    if (duruyor || acik || tut || !yayGorunur || document.hidden || yay.matches(':focus-within') || performance.now() - sonDokunus < 5200) return;
    sonDokunus = performance.now(); git(Math.round(hedef) + 1);
  }, 400);
  new IntersectionObserver(es => es.forEach(e => {
    yayGorunur = e.isIntersecting; yayGorunur ? sirala() : durdur(kartlar[secili].querySelector('video'));
  }), { threshold: .25 }).observe(yay);
  }

  // ── Görününce oynayan klipler
  const klipler = document.querySelectorAll('video[data-gorunce]');
  const io = new IntersectionObserver(es => {
    es.forEach(e => { e.isIntersecting ? gorunen.add(e.target) : (gorunen.delete(e.target), durdur(e.target)); });
    sirala();
  }, { threshold: .25 });
  klipler.forEach(v => io.observe(v));

  const durum = d => {
    duruyor = d; document.documentElement.classList.toggle('dur', d);
    if (durB) durB.setAttribute('aria-pressed', d), durB.setAttribute('aria-label', d ? Y.baslat : Y.durdur);
    d ? hepsi().forEach(durdur) : sirala();
  };
  if (az) durum(true);
  durB?.addEventListener('click', () => durum(!duruyor));

  // ── Ekranda olmayan bölümün animasyonları uyur
  const uyku = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('uyku', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('main > section, main > div').forEach(b => uyku.observe(b));

  // ── Kaydırmayla akan afişler ve dolan süreç çizgisi
  const afis = document.querySelector('.afis-s'), yollar = [...document.querySelectorAll('.akan .yol')], yan = document.querySelector('.yan'), kelime = yan ? [...yan.children] : [];
  let bekle = false;
  const kaydir = () => {
    bekle = false; const H = innerHeight;
    if (afis) {
      const r = afis.parentElement.getBoundingClientRect();
      if (r.bottom > -100 && r.top < H + 100) {
        const o = Math.min(1, Math.max(0, (H - r.top) / (H + r.height)));
        afis.style.transform = `translate3d(${-o * Math.max(0, afis.scrollWidth - innerWidth + 20)}px,0,0)`;
      }
    }
    yollar.forEach(yol => {
      const y = yol.getBoundingClientRect(), p = az ? 1 : Math.min(1, Math.max(0, (H * .82 - y.top) / (H * .5))), ad = yol.querySelectorAll('.adim');
      yol.style.setProperty('--dol', p);
      ad.forEach((a, i) => a.classList.toggle('dolu', p > i / ad.length + .01));
    });
    if (yan) {
      const y = yan.getBoundingClientRect(), p = az ? 1 : (H * .85 - y.top) / (H * .35 + y.height);
      kelime.forEach((k, i) => k.classList.toggle('yandi', p > i / kelime.length));
    }
  };
  addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(kaydir); } }, { passive: true });
  addEventListener('resize', kaydir); addEventListener('load', kaydir); kaydir();

  // ── Hizmet ikonları: kart ekrana girince iki tur oynar, sonra durur (fare üstündeyken sürer)
  const ikG = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ik-gor'); ikG.unobserve(e.target); } }), { threshold: .6 });
  document.querySelectorAll('.hs a').forEach(a => ikG.observe(a));

  // ── Hizmet şeridi okları
  const hs = document.querySelector('.hs');
  document.querySelectorAll('[data-hs]').forEach(b => b.addEventListener('click', () => hs.scrollBy({ left: b.dataset.hs * 532, behavior: az ? 'auto' : 'smooth' })));

  // ── Video penceresi
  const pen = document.querySelector('.oynat'), pv = pen?.querySelector('video'), durumY = pen?.querySelector('.rec');
  pv?.addEventListener('playing', () => { durumY.textContent = Y.ses; });
  pv?.addEventListener('waiting', () => { durumY.textContent = Y.yuk; });
  if (pen) {
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-is]'); if (!k) return;
    const { is, ad, tur } = k.dataset;
    acik = true; hepsi().forEach(durdur);
    // İnmesi bitmemiş kesitleri bırak ki hat sesli videoya kalsın; pencere kapanınca yeniden yüklenirler
    document.querySelectorAll('video[data-src][src]').forEach(v => { if (v.networkState === 2 || v.readyState < 4) { v.classList.remove('oynuyor'); v.removeAttribute('src'); v.load(); } });
    const yatay = 'yatay' in k.dataset; pen.classList.toggle('yatay', yatay);
    durumY.textContent = Y.yuk; pv.poster = `${KOK}img/isler/${yatay ? 'yatay-' : ''}${is}.webp`; pv.src = `${KOK}video/sesli/${is}.mp4`; pv.muted = false;
    pen.querySelector('h3').textContent = ad; pen.querySelector('p').textContent = tur;
    pen.querySelector('a').href = 'https://wa.me/' + pen.dataset.wa + '?text=' + encodeURIComponent(EN ? `Hi, I'd like something like the "${ad} · ${tur}" project on your website.` : `Merhaba, sitenizdeki "${ad} · ${tur}" işi gibi bir iş istiyorum.`);
    pen.showModal(); pv.play().catch(() => {}); // tıklama sesli oynatmaya izin verir; engellenirse oynat düğmesi görünür
  });
  pen.querySelector('.oy-k').addEventListener('click', () => pen.close());
  pen.addEventListener('click', e => { if (e.target === pen) pen.close(); });
  pen.addEventListener('close', () => { acik = false; pv.pause(); pv.removeAttribute('src'); pv.load(); yayBasla(); sirala(); });
  }

  // ── Aylık plan seçici: takvim karelerini pakete göre boyar
  const planlar = [...document.querySelectorAll('[data-plan]')];
  if (planlar.length) {
    const kareler = [...document.querySelectorAll('.pl-g i')], ozet = document.querySelector('.pl-ozet');
    const sec = b => {
      const n = +b.dataset.n, r = +b.dataset.r;
      planlar.forEach(x => x.setAttribute('aria-pressed', x === b));
      document.querySelectorAll('[data-plan-ic]').forEach(x => { x.hidden = x.dataset.planIc !== b.dataset.plan; });
      const reels = new Set(Array.from({ length: r }, (_, i) => Math.floor((i + .5) * n / r)));
      kareler.forEach((k, i) => { k.style.setProperty('--n', i); k.className = i >= n ? 'yok-i' : reels.has(i) ? 'r' : ''; });
      ozet.textContent = `${n} ${Y.gonderi} · ${r} Reels`;
    };
    planlar.forEach(b => b.addEventListener('click', () => sec(b)));
    sec(planlar.find(b => b.getAttribute('aria-pressed') === 'true') || planlar[0]);
  }

  // ── Teklif mesajı: yalnızca tarayıcıda metin kurar, bağlantılara yazar; hiçbir yere istek atmaz
  const form = document.querySelector('.teklif');
  if (form) {
    const h = new URLSearchParams(location.search).get('h'), kutu = document.querySelector('.msj-b');
    if (h) form.querySelectorAll('[data-h]').forEach(x => { if (x.dataset.h === h) x.checked = true; });
    const yaz = () => {
      const f = new FormData(form), al = k => (f.get(k) || '').trim();
      const s = [EN ? "Hi, I'd like to get a quote." : 'Merhaba, teklif almak istiyorum.'], ek = (a, v) => { if (v) s.push(`${a}: ${v}`); };
      const B = EN ? ['I need', 'Brand', 'Link', 'Budget', 'Start', 'Note'] : ['İhtiyacım', 'Markam', 'Adresim', 'Bütçem', 'Başlangıç', 'Not'];
      ek(B[0], f.getAll('is').join(', ')); ek(B[1], al('marka')); ek(B[2], al('link'));
      ek(B[3], al('butce')); ek(B[4], al('zaman')); ek(B[5], al('not'));
      const m = s.join('\n'); kutu.textContent = m;
      form.querySelector('.tek-wa').href = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(m)}`;
      form.querySelector('.tek-mail').href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent(EN ? 'Quote request' : 'Teklif talebi')}&body=${encodeURIComponent(m)}`;
    };
    form.addEventListener('input', yaz); form.addEventListener('submit', e => e.preventDefault()); yaz();
  }

  // ── Kopyala düğmeleri
  document.querySelectorAll('[data-kopya]').forEach(b => b.addEventListener('click', async () => {
    const s = b.querySelector('span');
    try { await navigator.clipboard.writeText(b.dataset.kopya); s.textContent = Y.kopya; } catch { s.textContent = Y.kopyaYok; }
    setTimeout(() => { s.textContent = ''; }, 1800);
  }));
}

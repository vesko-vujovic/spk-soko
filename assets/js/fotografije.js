/* Pregled fotografija: klik otvara, strelice i prevlačenje mijenjaju, klik / točkić / dva prsta uvećavaju. */
(function () {
  var veze = Array.prototype.slice.call(document.querySelectorAll('main a.foto'));
  if (!veze.length || !window.HTMLDialogElement) return;

  veze.forEach(function (a) {
    a.setAttribute('aria-haspopup', 'dialog');
    var img = a.querySelector('img');
    a.setAttribute('aria-label', 'Uvećaj fotografiju' + (img.alt ? ': ' + img.alt : ''));
  });

  function ik(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var d = document.createElement('dialog');
  d.className = 'pregled' + (veze.length < 2 ? ' jedna' : '');
  d.setAttribute('aria-label', 'Pregled fotografija');
  d.innerHTML =
    '<div class="pregled-traka"><span></span>' +
    '<button type="button" data-r="manje" aria-label="Umanji">' + ik('M5 12h14') + '</button>' +
    '<button type="button" data-r="vise" aria-label="Uvećaj">' + ik('M5 12h14M12 5v14') + '</button>' +
    '<button type="button" data-r="zatvori" aria-label="Zatvori">' + ik('M6 6l12 12M18 6L6 18') + '</button></div>' +
    '<div class="pregled-scena"><img alt="" draggable="false"></div>' +
    '<button type="button" class="strelica nazad" data-r="nazad" aria-label="Prethodna fotografija">' + ik('M15 5l-7 7 7 7') + '</button>' +
    '<button type="button" class="strelica naprijed" data-r="naprijed" aria-label="Sljedeća fotografija">' + ik('M9 5l7 7-7 7') + '</button>' +
    '<p class="pregled-opis" aria-live="polite"></p>';
  document.body.appendChild(d);

  var slika = d.querySelector('img'), scena = d.querySelector('.pregled-scena');
  var broj = d.querySelector('span'), opis = d.querySelector('.pregled-opis');
  var MAX = 5, i = 0, z = 1, x = 0, y = 0;

  function crtaj() {
    var mx = Math.max(0, (slika.offsetWidth * z - scena.clientWidth) / 2);
    var my = Math.max(0, (slika.offsetHeight * z - scena.clientHeight) / 2);
    x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y));
    slika.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')';
    d.classList.toggle('uvecano', z > 1);
    d.querySelector('[data-r=manje]').disabled = z <= 1;
    d.querySelector('[data-r=vise]').disabled = z >= MAX;
  }
  // Uvećanje oko tačke, da ono na šta se klikne ostane pod prstom.
  function uvecaj(novo, cx, cy) {
    novo = Math.min(MAX, Math.max(1, novo));
    var r = scena.getBoundingClientRect();
    var px = cx === undefined ? 0 : cx - r.left - r.width / 2;
    var py = cy === undefined ? 0 : cy - r.top - r.height / 2;
    x = px - (px - x) * novo / z; y = py - (py - y) * novo / z; z = novo;
    crtaj();
  }
  function prikazi(n) {
    i = (n + veze.length) % veze.length;
    var mala = veze[i].querySelector('img');
    z = 1; x = y = 0;
    slika.style.transform = '';
    slika.src = veze[i].href; slika.alt = mala.alt;
    broj.textContent = (i + 1) + ' / ' + veze.length;
    opis.textContent = mala.alt;
    crtaj();
    [i + 1, i - 1].forEach(function (k) { new Image().src = veze[(k + veze.length) % veze.length].href; });
  }
  var radnje = {
    manje: function () { uvecaj(z / 1.6); }, vise: function () { uvecaj(z * 1.6); },
    zatvori: function () { d.close(); },
    nazad: function () { prikazi(i - 1); }, naprijed: function () { prikazi(i + 1); }
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('main a.foto');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    document.documentElement.classList.add('pregled-otvoren');
    d.showModal(); prikazi(veze.indexOf(a));
  });
  d.addEventListener('close', function () {
    document.documentElement.classList.remove('pregled-otvoren');
    slika.removeAttribute('src'); prsti = {};
    veze[i].focus({ preventScroll: true });
    veze[i].scrollIntoView({ block: 'nearest' });
  });
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) radnje[b.dataset.r]();
  });
  d.addEventListener('keydown', function (e) {
    var r = { ArrowLeft: 'nazad', ArrowRight: 'naprijed', '+': 'vise', '=': 'vise', '-': 'manje' }[e.key];
    if (r && !(veze.length < 2 && /na/.test(r))) { e.preventDefault(); radnje[r](); }
  });
  scena.addEventListener('wheel', function (e) {
    e.preventDefault(); uvecaj(z * Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY);
  }, { passive: false });

  var prsti = {}, pocetak, pomjeren, raspon, dvaPrsta;
  function lista() { return Object.keys(prsti).map(function (k) { return prsti[k]; }); }
  function razmak(p) { return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
  scena.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    scena.setPointerCapture(e.pointerId);
    prsti[e.pointerId] = { x: e.clientX, y: e.clientY };
    var p = lista();
    if (p.length === 1) { pocetak = { x: e.clientX, y: e.clientY, naSlici: e.target === slika }; pomjeren = dvaPrsta = false; }
    if (p.length === 2) { raspon = razmak(p); dvaPrsta = true; }
  });
  scena.addEventListener('pointermove', function (e) {
    var s = prsti[e.pointerId]; if (!s) return;
    var dx = e.clientX - s.x, dy = e.clientY - s.y;
    prsti[e.pointerId] = { x: e.clientX, y: e.clientY };
    var p = lista();
    if (Math.hypot(e.clientX - pocetak.x, e.clientY - pocetak.y) > 8) pomjeren = true;
    if (p.length === 2) {
      var r = razmak(p); d.classList.add('vuce');
      uvecaj(z * r / raspon, (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2); raspon = r;
    } else if (z > 1 && pomjeren) { d.classList.add('vuce'); x += dx; y += dy; crtaj(); }
  });
  function kraj(e) {
    if (!prsti[e.pointerId]) return;
    delete prsti[e.pointerId];
    if (lista().length) return;
    d.classList.remove('vuce');
    if (e.type === 'pointercancel' || dvaPrsta) return;
    var dx = e.clientX - pocetak.x, dy = e.clientY - pocetak.y;
    if (!pomjeren) {
      if (!pocetak.naSlici) d.close();
      else if (z > 1) uvecaj(1); else uvecaj(2.5, e.clientX, e.clientY);
    } else if (z === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && veze.length > 1) prikazi(i + (dx < 0 ? 1 : -1));
    else if (z === 1 && dy > 90) d.close();
  }
  scena.addEventListener('pointerup', kraj);
  scena.addEventListener('pointercancel', kraj);
  window.addEventListener('resize', function () { if (d.open) crtaj(); });
})();

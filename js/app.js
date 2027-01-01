{
  /* ================= keadaan ================= */
  const KCL = Math.min(innerWidth, innerHeight) < 600,
    SE = ['awal', 'tentang', 'kluster', 'bongkar', 'fasad', 'ruang', 'lokasi', 'kpr', 'kunjungi'];
  let W = innerWidth,
    H = innerHeight,
    HL = innerHeight,
    diam = null, // gambar jadi pengganti 3D dan foto hidup
    box = {},
    Y = scrollY,
    t0 = 0,
    clk = 0,
    tx = 0,
    ty = 0,
    mx = 0,
    my = 0,
    F = null,
    K = null,
    IMG = {},
    DZ = {},
    jamU = 8.5,
    secA = '';
  let len = null;
  try {
    if (!calm && !sentuh && !window.__still) len = new Lenis({ lerp: 0.14 });
  } catch {}
  const hp = () => W < H && W <= 1100,
    rebah = () => H <= 500 && W > 560;
  const ke = (y, h = 1) =>
    len
      ? len.scrollTo(
          y,
          h
            ? { duration: Math.min(2.6, 0.9 + Math.abs(y - scrollY) / 8000), easing: (t) => 1 - (1 - t) ** 4, force: true }
            : { immediate: true, force: true },
        )
      : scrollTo({ top: y, behavior: h && !calm && !window.__still ? 'smooth' : 'instant' });
  const layout = () => {
    [W, H, HL] = layar();
    kunciTinggi($('#bk'), ['#bt', '#bd', '#bx'], BONGKAR);
    kunciTinggi($('#rk'), ['#rn', '#rd'], FOTO.map((f) => [f.n, f.d]));
    SE.forEach((s) => {
      const e = $('#' + s);
      box[s] = [e.offsetTop, e.offsetHeight];
    });
    tbl.forEach((f) => f());
  };
  const prog = (s, y = Y) => cl((y - box[s][0]) / Math.max(1, box[s][1] - H));
  const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID'),
    rpP = (n) =>
      n >= 1e9
        ? 'Rp ' + (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' miliar'
        : 'Rp ' + Math.round(n / 1e6) + ' juta';
  const jamT = (h) => {
    const m = Math.round(h * 60);
    return String((m / 60) | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
  };
  const io = new IntersectionObserver(
    (E) =>
      E.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('lihat');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.2 },
  );
  const HD = '#awal h1,#fasad h2,#lokasi h2,#kpr h2,#kunjungi h2';
  $$(HD).forEach((h) => pecah(h, h.textContent));

  /* ================= awal: jam di maket ================= */
  const setJam = gs('#jm', (v) => {
    jamU = v;
    odo($('#jo'), jamT(v));
    isi(
      $('#jk'),
      v < 6.6
        ? 'Matahari baru naik, bayangannya panjang.'
        : v < 10
          ? 'Pagi. Blok barat dapat matahari duluan.'
          : v < 14
            ? 'Siang. Tajuk pohon menutup jalan setapak.'
            : v < 17.7
              ? 'Sore. Kisi kayu mulai bekerja.'
              : v < 18.5
                ? 'Magrib. Lampu teras mulai menyala.'
                : 'Malam. Kelihatan siapa yang sudah pulang.',
    );
  });

  /* ================= tentang ================= */
  $('#visi').innerHTML = VISI.split(' ')
    .map((w) => `<i>${w}</i>`)
    .join(' ');
  const viE = $$('#visi i');
  $('#fakta').innerHTML = FAKTA.map(([, t]) => `<li><b></b>${t}</li>`).join('');
  const faE = $$('#fakta b');

  /* ================= kluster ================= */
  const UN = [];
  Object.entries(BLOK).forEach(([b, a]) =>
    a.forEach((s, i) => {
      const [tp, st] = s.split(' ');
      UN.push({ k: b + (i + 1), b, tp, st });
    }),
  );
  let pil = 3,
    fTp = 'semua',
    fSd = false;
  const angkat = UN.map(() => 0),
    angV = UN.map(() => 0),
    lolos = () => UN.map((u) => (fTp == 'semua' || u.tp == fTp) && (!fSd || u.st == 't'));
  let LO = lolos(),
    tpF = 'dahan',
    lantai = 'utuh';
  const tUnit = () => {
    const u = UN[pil],
      t = TIPE[u.tp],
      e = $('#us');
    ganti($('#un'), `${t.n} ${u.k}`);
    e.textContent = STATUS[u.st];
    e.className = u.st;
    e.style.setProperty('--c', { t: '#ffd35c', p: '#ff9d6e', x: '#5a656c' }[u.st]);
    isi($('#uh'), u.st == 'x' ? 'Sudah ada yang punya' : rpP(t.harga));
    isi($('#ud'), `Menghadap ${HADAP[u.b][0].toLowerCase()}. ${HADAP[u.b][1]}`);
    $('#ux').innerHTML = [
      [t.lb + ' m²', 'bangunan'],
      [t.lh + ' m²', 'tanah'],
      [t.kt, 'kamar'],
      [t.mobil, 'mobil'],
    ]
      .map(([a, b]) => `<li><b>${a}</b>${b}</li>`)
      .join('');
    $('#lu').textContent = `${u.k}, ${STATUS[u.st].toLowerCase()}`;
    tpF = u.tp;
    sTp?.(tpF);
    tTipe();
    KP.tp = u.tp;
    sKpr(u.tp);
    hitung();
    tAjak();
  };
  const pilihU = (i) => {
      pil = i;
      angV[i] += 5;
      tUnit();
    },
    geserU = (d) => {
      let i = pil;
      for (let n = 0; n < UN.length; n++) {
        i = (i + d + UN.length) % UN.length;
        if (LO[i]) break;
      }
      if (LO[i]) pilihU(i);
    };
  $('#u0').onclick = () => geserU(-1);
  $('#u1').onclick = () => geserU(1);
  const saringU = () => {
    LO = lolos();
    if (!LO[pil]) geserU(1);
  };
  seg($('#ft'), [['semua', 'Semua'], ...Object.entries(TIPE).map(([k, t]) => [k, t.n])], 'semua', (v) => {
    fTp = v;
    saringU();
  });
  $('#fs').onclick = () => {
    fSd = !fSd;
    $('#fs').setAttribute('aria-pressed', fSd);
    saringU();
  };

  /* ================= fasad ================= */
  const FC = {},
    wrn = {};
  for (const k in FASAD) {
    const [n, l] = FASAD[k],
      d = document.createElement('div');
    d.className = 'wr';
    d.innerHTML = `${n}<div role="group" aria-label="${n}">${l.map(([a, c], i) => `<button type="button" style="--c:${c}" aria-label="${a}" aria-pressed="${!i}"></button>`).join('')}</div><span>${l[0][0]}</span>`;
    $('#fw').append(d);
    FC[k] = (i) => {
      wrn[k] = l[i][1];
      d.lastChild.textContent = l[i][0];
      d.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', i == j));
    };
    d.querySelectorAll('button').forEach((b, i) => (b.onclick = () => FC[k](i)));
    wrn[k] = l[0][1];
  }
  $('#acak').onclick = () => {
    for (const k in FC) FC[k]((Math.random() * 4) | 0);
  };
  // ruang di rumah rinci: tombolnya mengikuti lantai yang sedang dibuka
  let rg = null;
  const RGE = $('#rg'),
    tRg = () => {
      if (!K) return;
      const l = lantai == 'utuh' ? [] : K.kamar(tpF).filter((q) => q.lt == (lantai == 'dua' ? 2 : 1));
      if (rg && !l.some((q) => q.k == rg)) rg = null;
      RGE.innerHTML =
        (l.length ? `<button type="button" data-k="" aria-pressed="${!rg}">Semua ruang</button>` : '') +
        l.map((q) => `<button type="button" data-k="${q.k}" aria-pressed="${q.k == rg}">${q.n}</button>`).join('');
      RGE.classList.toggle('on', !!l.length);
      RGE.inert = !l.length;
      tKet();
    },
    tKet = () => {
      const q = rg && K?.kamar(tpF).find((v) => v.k == rg),
        e = $('#kt2');
      $('#fasad').classList.toggle('dlm', !!q);
      $('#fp').inert = !!q;
      if (q) {
        ganti(e.firstElementChild, q.n);
        isi(e.lastElementChild, 'Sekitar ' + q.u);
      }
    };
  RGE.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    rg = b.dataset.k || null;
    RGE.querySelectorAll('button').forEach((q) => q.setAttribute('aria-pressed', q.dataset.k == (rg || '')));
    b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' });
    putar = 0;
    tKet();
  };
  const tTipe = () => {
    const t = TIPE[tpF];
    isi($('#td'), t.d);
    $$('#ls button')[1].disabled = t.lt < 2;
    $$('#ls button')[1].style.opacity = t.lt < 2 ? 0.4 : '';
    if (t.lt < 2 && lantai == 'dua') {
      lantai = 'satu';
      sLt(lantai);
    }
    tRg();
  };
  const sTp = seg(
    $('#tp'),
    Object.entries(TIPE).map(([k, t]) => [k, t.n]),
    tpF,
    (v) => {
      tpF = v;
      tTipe();
    },
  );
  const sLt = seg(
    $('#ls'),
    [
      ['utuh', 'Utuh'],
      ['dua', 'Lantai 2'],
      ['satu', 'Lantai 1'],
    ],
    'utuh',
    (v) => {
      lantai = v;
      rg = null;
      putar = 0;
      tRg();
    },
  );

  /* ================= ruang ================= */
  const J0 = 5.4,
    J1 = 20.6,
    jx = (j) => (j - J0) / (J1 - J0),
    jy = (j) => 78 - 62 * Math.sin(cl((j - 6) / 12, -0.12, 1.12) * PI);
  {
    let d = '';
    for (let j = J0; j <= J1; j += 0.2) d += (d ? 'L' : 'M') + jx(j) * 1000 + ' ' + jy(j);
    $('#jp').setAttribute('d', d);
  }
  // bobot gulir tiap foto: empat jam pertama saling larut, sisanya lewat kisi
  const NF = FOTO.length,
    fokF = FOTO.map((f) => f.fd);
  let ri = -1,
    tengok = 0,
    tengokT = 0;
  let apT = 0;
  const tRuang = (i) => {
    if (i === ri) return;
    apT = 0;
    ri = i;
    const f = FOTO[i];
    ganti($('#rn'), f.n);
    isi($('#rd'), f.d);
    tengokT = 0;
  };
  $('#jr').oninput = (e) => {
    const j = J0 + (e.target.value / 1000) * (J1 - J0);
    let i = 0;
    while (i < 2 && j > FOTO[i + 1].j) i++;
    const q = cl((j - FOTO[i].j) / (FOTO[i + 1].j - FOTO[i].j));
    ke(box.ruang[0] + ((i + q) / (NF - 1)) * (box.ruang[1] - H), 0);
  };
  const kelvin = (j) => {
    const a = Math.abs(j - 12) / 6;
    return j > 18.3 ? '#b9c8f5' : `rgb(255,${Math.round(246 - 96 * cl(a) ** 2)},${Math.round(222 - 150 * cl(a) ** 2)})`;
  };

  /* ================= lokasi ================= */
  let sibuk = false;
  $('#lo').innerHTML = LOKASI.map(([n]) => `<li><span>${n}</span><b></b></li>`).join('');
  const loE = $$('#lo li'),
    loR = LOKASI.map((l) => l[1]),
    loV = LOKASI.map(() => 0),
    SUD = [-92, 8, 148, -38, 48, 196, -128, 92];
  $('#cc').innerHTML =
    [5, 10, 15, 20, 25, 30].map(() => '<ellipse/>').join('') +
    [5, 10, 15, 20, 25, 30].map((n) => `<text>${n} mnt</text>`).join('') +
    LOKASI.map(() => '<line/>').join('');
  const elE = $$('#cc ellipse'),
    teE = $$('#cc text'),
    liE = $$('#cc line');
  const tLok = () =>
    loE.forEach((e, i) => {
      const m = LOKASI[i][sibuk ? 2 : 1];
      odo(e.lastChild, m + ' mnt');
      e.style.setProperty('--w', (m / 30) * 100 + '%');
    });
  seg(
    $('#lj'),
    [
      ['l', 'Jalan lancar'],
      ['s', 'Jam pulang'],
    ],
    'l',
    (v) => {
      sibuk = v == 's';
      tLok();
    },
  );
  tLok();

  /* ================= cicilan ================= */
  const KP = { tp: 'dahan', dp: 20, th: 15, b: 7.5 };
  const hitung = () => {
    const h = TIPE[KP.tp].harga,
      p = h * (1 - KP.dp / 100),
      r = KP.b / 1200,
      n = KP.th * 12,
      a = (p * r) / (1 - (1 + r) ** -n);
    odo($('#kc'), rp(Math.round(a / 1000) * 1000));
    let s = p;
    const T = [];
    for (let t = 0; t < KP.th; t++) {
      let pk = 0;
      for (let m = 0; m < 12; m++) {
        const b = s * r;
        pk += a - b;
        s -= a - b;
      }
      T.push(pk / (a * 12));
    }
    // selalu 26 titik supaya bentuknya bisa bergerak halus
    const G = Array.from({ length: 26 }, (_, i) => {
      const x = (i / 25) * (KP.th - 1),
        k = Math.min(KP.th - 2, x | 0),
        f = x - k;
      return [i * 16, 150 - 150 * mix(T[Math.max(0, k)], T[Math.min(KP.th - 1, k + 1)], f)];
    });
    const g = $('#kg');
    if (!g.firstChild) g.innerHTML = '<path fill="#e08a52"/><path fill="#2f7d58"/>';
    g.firstChild.setAttribute('d', 'M0 0H400V150H0Z');
    const dd = 'M0 150L' + G.map((q) => q[0] + ' ' + q[1].toFixed(1)).join('L') + 'L400 150Z';
    g.lastChild.setAttribute('d', dd);
    $('#kl').innerHTML =
      [
        ['#2f7d58', 'Pokok', p],
        ['#e08a52', 'Total bunga', a * n - p],
      ]
        .map(([c, t, v]) => `<li style="--c:${c}">${t}<b>${rpP(v)}</b></li>`)
        .join('') + `<li style="--c:#0000">Uang muka<b>${rpP(h - p)}</b></li>`;
  };
  const sKpr = seg(
    $('#kt'),
    Object.entries(TIPE).map(([k, t]) => [k, t.n]),
    KP.tp,
    (v) => {
      KP.tp = v;
      hitung();
    },
  );
  gs('#k1', (v) => {
    KP.dp = v;
    $('#o1').textContent = v + '%';
    hitung();
  });
  gs('#k2', (v) => {
    KP.th = v;
    $('#o2').textContent = v + ' tahun';
    hitung();
  });
  gs('#k3', (v) => {
    KP.b = v;
    $('#o3').textContent = v.toLocaleString('id-ID') + '%';
    hitung();
  });

  /* ================= kunjungan ================= */
  const SAB = Array.from({ length: 4 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7) + i * 7);
    return d;
  });
  let sb = 0,
    jw = '16.30';
  $('#tg').innerHTML = SAB.map(
    (d, i) =>
      `<button type="button" aria-pressed="${!i}">Sabtu<b>${d.getDate()}</b>${d.toLocaleDateString('id-ID', { month: 'short' })}</button>`,
  ).join('');
  $$('#tg button').forEach(
    (b, i) =>
      (b.onclick = () => {
        sb = i;
        $$('#tg button').forEach((q, j) => q.setAttribute('aria-pressed', i == j));
      }),
  );
  seg(
    $('#jw'),
    ['09.00', '13.00', '16.30'].map((j) => [j, j]),
    jw,
    (v) => (jw = v),
  );
  const tAjak = () => {
    const u = UN[pil];
    $('#kq').textContent =
      u.st == 'x'
        ? `${TIPE[u.tp].n} ${u.k} sudah terjual, jadi kami siapkan rumah lain dengan tipe yang sama.`
        : `Kami siapkan ${TIPE[u.tp].n} ${u.k}, rumah yang terakhir kamu pilih di maket.`;
  };
  const pesan = () => {
    const u = UN[pil],
      n = $('#nm').value.trim();
    return `Halo Cluster Teduh, ${n ? 'saya ' + n + ', ' : ''}saya mau melihat tipe ${TIPE[u.tp].n}${u.st == 'x' ? '' : ' unit ' + u.k} hari ${SAB[sb].toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })} jam ${jw}.`;
  };
  if (WA) $('#kb').textContent = 'Kirim lewat WhatsApp';
  $('#kf').onsubmit = async (e) => {
    e.preventDefault();
    const s = pesan();
    if (WA) {
      open(`https://wa.me/${WA}?text=${encodeURIComponent(s)}`, '_blank', 'noopener');
      return;
    }
    try {
      await navigator.clipboard.writeText(s);
      $('#ks').textContent = 'Tersalin: ' + s;
    } catch {
      $('#ks').textContent = s;
    }
  };
  $('#f1').textContent = KONTAK.alamat;
  $('#f2').textContent = KONTAK.telp + ', ' + KONTAK.surel;
  $('#f3').textContent = KONTAK.jam;

  /* ================= penunjuk ================= */
  let trk = null,
    geser = 0,
    putar = 0,
    putV = 0,
    ang = 0,
    angN = 0;
  const UI = 'a,button,input,.kr,#jg,#lg,#lt,#tab,header';
  const zmF = () => (hp() ? 1 : 1.05);
  const fokus = (x, y) => {
    const f = FOTO[ri],
      z = f && DZ[f.z];
    if (!z || !F) return;
    const [a, b] = F.crop(),
      u = cl(((x / W - 0.5) * a) / zmF() + 0.5 + sgX(ri), 0, 0.999),
      v = cl(((y / H - 0.5) * b) / zmF() + 0.5, 0, 0.999);
    fokF[ri] = z[((v * 100) | 0) * 160 + ((u * 160) | 0)] / 255;
    apT = 0.006;
    $('#tip').style.opacity = 0;
  };
  const FX = [-0.02, -0.02, -0.02, -0.02, 0, 0.06, -0.05],
    sgX = (i) => {
      const a = F ? F.crop()[0] : 1,
        m = (1 - a / zmF()) / 2;
      return cl((a < 0.75 ? FX[i] : 0) + tengok, -m, m);
    };
  addEventListener('pointermove', (e) => {
    const x = e.clientX,
      y = e.clientY;
    if (trk && e.pointerId == trk.id) {
      const d = x - trk.x;
      trk.x = x;
      geser += Math.abs(d);
      if (secA == 'ruang') {
        if (F) tengokT = cl(tengokT - (d / W) * F.crop()[0] * 1.3, -0.5, 0.5);
      } else {
        putar -= d * 0.006;
        putV = mix(putV, -d * 0.36, 0.3);
      }
    }
    if (e.pointerType == 'touch') return;
    tx = (x / W) * 2 - 1;
    ty = (y / H) * 2 - 1;
  });
  addEventListener('pointerdown', (e) => {
    geser = 0;
    if (['awal', 'tentang', 'kluster', 'bongkar', 'fasad', 'ruang'].includes(secA) && !e.target.closest(UI + ',#rg'))
      trk = { id: e.pointerId, x: e.clientX };
  });
  addEventListener('pointerup', (e) => {
    trk = null;
    if (geser > 8 || e.target.closest?.(UI)) return;
    if (secA == 'kluster' && K) {
      const i = K.pilih(e.clientX, e.clientY);
      if (i >= 0) pilihU(i);
    } else if (secA == 'awal' && K && K.pilih(e.clientX, e.clientY) >= 0) {
      pilihU(K.pilih(e.clientX, e.clientY));
      ke(box.kluster[0] + H * 0.2);
    } else if (secA == 'ruang') fokus(e.clientX, e.clientY);
  });
  addEventListener('pointercancel', () => (trk = null));
  const nvA = $$('#tab a'),
    thT = $('#tab .th'),
    NV = { fasad: 'bongkar' };
  const pilT = (k) => {
    k = NV[k] || k;
    const a = nvA.find((q) => q.hash == '#' + k);
    thT.style.opacity = a ? 1 : 0;
    nvA.forEach((q) => (q === a ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current')));
    if (!a) return;
    thT.style.width = a.offsetWidth + 'px';
    thT.style.height = a.offsetHeight + 'px';
    thT.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  };
  const DT = { awal: 0, kluster: 0.3, bongkar: 0.02, ruang: 0.0, lokasi: 0.4, kpr: 0, kunjungi: 1 };
  $$('a[href^="#"]').forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        const k = a.hash.slice(1);
        ke(box[k][0] + (k == 'kpr' ? Math.max(0, $('#kp').offsetTop - box.kpr[0] - 80) : Math.max(0, box[k][1] - H) * DT[k]));
      }),
  );

  /* ================= kamera tiap bagian ================= */
  // titik kunci bongkar: p, ya, pi, jarak, tinggi, ox, bongkar, angin, hujan
  const KB = [
      [0, 0.5, 0.28, 42, 3.8, 0.15, 0, 0, 0],
      [0.12, 0.36, 0.24, 39, 3.8, 0.15, 0, 0, 0],
      [0.22, 0.52, 0.36, 50, 8.5, 0.15, 0.62, 0, 0],
      [0.31, 0.7, 0.34, 49, 8.8, 0.15, 0.62, 0, 0],
      [0.4, -0.38, 0.14, 33, 7, 0.17, 0.3, 0, 0],
      [0.49, -0.6, 0.14, 32, 7, 0.17, 0.3, 0, 0],
      [0.57, -0.2, 0.66, 36, 1.2, 0.15, 0, 1, 0],
      [0.66, -0.55, 0.74, 35, 1.2, 0.15, 0, 1, 0],
      [0.74, 0.42, 0.2, 43, 6.4, 0.15, 0.36, 0, 1],
      [0.84, 0.62, 0.22, 42, 6.2, 0.15, 0.36, 0, 1],
      [0.95, 0.42, 0.26, 39, 3.8, 0.15, 0, 0, 0],
      [1, 0.42, 0.26, 39, 3.8, 0.15, 0, 0, 0],
    ],
    BT = [0, 0.165, 0.355, 0.53, 0.7, 0.885];
  const kunci = (p) => {
    let i = 0;
    while (i < KB.length - 2 && p > KB[i + 1][0]) i++;
    const a = KB[i],
      b = KB[i + 1],
      t = ss(a[0], b[0], p);
    return a.map((v, j) => mix(v, b[j], t));
  };
  const NOL = { x: 0, y: 2, z: 0, ya: 0.5, pi: 0.4, j: 170, ox: 0, oy: 0, sunyi: 0, pelat: 0, bongkar: 0, angin: 0, hujan: 0 };
  const kamera = (s) => {
    const h = hp(),
      r = rebah(),
      U = K.UNIT[pil],
      sx = h ? 0 : 1,
      md = W < H && !h ? 1.35 : 1;
    if (s == 'awal') {
      const p = prog('awal');
      return {
        ...NOL,
        ya: (h ? 1.18 : 0.42) + p * 0.35,
        pi: mix(h ? 0.3 : 0.27, 0.42, p),
        j: (h ? 215 : 168) * md - p * 20,
        y: 2,
        oy: h ? 0.03 : r ? 0.12 : 0.13,
        ox: r ? 0.1 : 0,
      };
    }
    if (s == 'tentang') {
      const p = prog('tentang');
      return {
        ...NOL,
        ya: 1.2 + p * 0.9,
        pi: mix(0.34, 0.2, p),
        j: mix(120, 78, p) * (h ? 1.15 : 1),
        oy: h ? 0.12 : 0.2,
        x: mix(-10, 14, p),
      };
    }
    if (s == 'kluster') {
      const q = h ? 0.4 : 0.32;
      return {
        ...NOL,
        x: U.x * q,
        z: U.z * q,
        ya: h ? 1.25 : 0.32,
        pi: h ? 0.92 : 0.8,
        j: (h ? 250 : 172) * md,
        ox: r ? 0.2 : 0.13 * sx,
        oy: h ? -0.21 : 0,
        pelat: 1,
      };
    }
    if (s == 'bongkar') {
      const v = kunci(prog('bongkar'));
      return {
        ...NOL,
        x: U.x,
        z: U.z,
        y: v[4],
        ya: U.a + v[1],
        pi: v[2],
        j: v[3] * (h ? 1.75 : r ? 1.1 : md),
        ox: r ? 0.2 : v[5] * sx,
        oy: h ? -0.17 : 0.02,
        sunyi: 1,
        bongkar: v[6],
        angin: v[7],
        hujan: v[8],
      };
    }
    if (s == 'fasad') {
      const lt = lantai == 'utuh' ? 0 : 1,
        q = rg && K.kamar(tpF).find((v) => v.k == rg);
      if (q) {
        const c = Math.cos(U.a),
          n = Math.sin(U.a);
        return {
          ...NOL,
          x: U.x + q.x * c + q.z * n,
          z: U.z - q.x * n + q.z * c,
          y: q.y,
          ya: U.a + q.ya,
          pi: q.pi,
          j: q.j * (h ? 1.9 : r ? 1.05 : md),
          ox: r ? 0.03 : 0,
          oy: h ? 0.02 : -0.05,
          sunyi: 1,
        };
      }
      return {
        ...NOL,
        x: U.x,
        z: U.z,
        y: lt ? (lantai == 'dua' ? 3.4 : 0.4) : 3.2,
        ya: U.a + 0.42 - lt * 0.2,
        pi: lt ? 0.98 : 0.27,
        j: (lt ? 31 : 34) * (h ? 1.7 : r ? 1.1 : md),
        ox: r ? 0.2 : (lt ? 0.09 : 0.14) * sx,
        oy: h ? -0.16 : 0,
        sunyi: 1,
      };
    }
    if (s == 'ruang') return { ...NOL, x: U.x, z: U.z, y: 3.2, ya: U.a + 0.1, pi: 0.12, j: 24, sunyi: 1 };
    if (s == 'lokasi') return { ...NOL, ya: 0, pi: 1.35, j: h ? 900 : 760, ox: r ? 0.2 : h ? 0 : 0.15, oy: h ? 0.06 : -0.02 };
    if (s == 'kpr') return { ...NOL, ya: h ? 1.2 : 0.5, pi: 0.36, j: h ? 230 : 160 };
    return { ...NOL, ya: h ? 1.2 : 0.9, pi: 0.22, j: h ? 200 : 120 };
  };
  const putarDekat = (a, b) => a + ((((b - a + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
  const Q = {},
    dekati = (k, v, dt, s) => (Q[k] = Q[k] === undefined || calm || window.__still ? v : mix(Q[k], v, 1 - Math.exp(-dt * s)));

  /* ================= langit ================= */
  const LG = [
    [5.7, '#3c5688', '#e9a68a', '#f7d2ae'],
    [6.6, '#6b9ccf', '#f2cfae', '#fbe8cc'],
    [8.5, '#5fa5dc', '#c3dff2', '#f4eedd'],
    [13, '#4b99d8', '#b9dbf1', '#eef0e2'],
    [16.4, '#6aa3d0', '#dfd9c8', '#f6dfb8'],
    [17.7, '#54669c', '#ee9c74', '#f9c690'],
    [18.5, '#1d2a55', '#5c4a78', '#b36a62'],
    [19.4, '#0d1733', '#1e2d54', '#38416a'],
    [21, '#0d1733', '#1e2d54', '#38416a'],
  ];
  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
    lw = (a, b, t) => `rgb(${hx(a).map((v, i) => Math.round(mix(v, hx(b)[i], t)))})`;

  /* ================= bingkai ================= */
  const ukS = {};
  const rkE = $('#rk'),
    jtE = $('#jt'),
    jrE = $('#jr'),
    ftE = $('#foto'),
    glE = $('#gl'),
    lgE = $('#langit'),
    mtE = $('#mthr'),
    mkE = $('#merk');
  let lokW = 0,
    mulaiT = null,
    mlmA = null,
    fA = '';
  const frame = (nw, paksa) => {
    const raw = (nw - t0) / 1000 || 0.016,
      dt = Math.min(0.04, raw);
    t0 = nw;
    clk += calm ? 0 : dt;
    Y = calm || paksa ? scrollY : Y + (scrollY - Y) * (1 - Math.exp(-dt * (sentuh ? 24 : 18)));
    if (Math.abs(scrollY - Y) < 0.3) Y = scrollY;
    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;
    if (!trk) {
      putar += putV * dt;
      putV *= Math.exp(-dt * 2.4);
    }
    const s = SE.filter((k) => Y + H * 0.5 >= box[k][0]).pop() || 'awal';
    if (s !== secA) {
      secA = s;
      pilT(s);
    }
    if (!trk && !['awal', 'tentang', 'kluster', 'bongkar', 'fasad'].includes(s)) putar *= Math.exp(-dt * 3);
    putar = ((((putar + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;

    /* tentang */
    {
      const p = cl((Y - box.tentang[0] + H * 0.35) / (box.tentang[1] - H * 0.75));
      if (Math.abs(Y - box.tentang[0]) < box.tentang[1] + H) viE.forEach((e, i) => tulis(e, '--o', mix(0.16, 1, cl(p * (viE.length + 5) * 1.25 - i, 0, 4) / 4).toFixed(2)));
      const n = p > 0.42;
      faE.forEach((e, i) => odo(e, n ? String(FAKTA[i][0]) : '0'.repeat(String(FAKTA[i][0]).length)));
    }
    /* bongkar */
    const pb = prog('bongkar');
    {
      let bi = 0;
      while (bi < 5 && pb >= BT[bi + 1]) bi++;
      ganti($('#bt'), BONGKAR[bi][0]);
      isi($('#bd'), BONGKAR[bi][1]);
      isi($('#bx'), diam && !bi ? '' : BONGKAR[bi][2]); // gambar jadi tidak bisa diputar
    }

    /* foto: seberapa terbuka kisinya */
    const a0 = box.ruang[0],
      a1 = a0 + box.ruang[1] - H,
      c0 = box.kunjungi[0],
      bR = ss(a0 - H * 0.75, a0 - H * 0.02, Y) * (1 - ss(a1 + H * 0.02, a1 + H * 0.75, Y)),
      bK = ss(c0 - H * 0.85, c0 - H * 0.05, Y),
      bk = Math.max(bR, bK);
    const pr = prog('ruang') * (NF - 1),
      ia = Math.min(NF - 2, pr | 0),
      f = pr - ia,
      m = ss(0.24, 0.76, f),
      ni = f > 0.5 ? ia + 1 : ia;
    tRuang(ni);
    tengok += (tengokT - tengok) * 0.12;
    const jr = mix(FOTO[ia].j, FOTO[ia + 1].j, f),
      rk = ss(0, 1, cl(pr / 3)),
      jamR = pr <= 3 ? jr : FOTO[ni].j;
    if (bR > 0) {
      odo($('#rj'), jamT(jamR));
      const o = 1 - ss(3.2, 3.55, pr),
        e = $('#jg');
      const jw = e.offsetWidth,
        jh = e.offsetHeight;
      tulis(e, 'opacity', o.toFixed(3));
      tulis(e, 'visibility', o < 0.02 ? 'hidden' : 'visible');
      tulis(e, 'translate', `0 ${((1 - o) * 40).toFixed(1)}px`);
      tulis(rkE, 'transform', hp() || !rebah() ? `translateY(${((1 - o) * (jh + (hp() ? 12 : 20))).toFixed(1)}px)` : 'none');
      const kv = kelvin(jr);
      tulis(e, '--kv', kv);
      tulis(jtE, 'transform', `translate(${(24 + jx(Math.min(jr, 20)) * (jw - 48)).toFixed(1)}px,${(10 + (jy(jr) / 100) * (jh - 20)).toFixed(1)}px)`);
      if (document.activeElement !== jrE) jrE.value = jx(jr) * 1000;
    }
    tulis(ftE, 'visibility', bk > 0.001 ? 'visible' : 'hidden');
    if (diam) diam.foto(bk, bK, ni);
    if (F && bk > 0.001 && !document.hidden) {
      const par = [mx * (calm ? 0 : 0.013), -my * (calm ? 0 : 0.008)],
        zm = zmF(),
        S = (a, b, k, fd, i) => ({
          a: FOTO[a]?.i ?? a,
          b: FOTO[b]?.i ?? b,
          m: k,
          z: (a == 'luar_senja' ? 'senja' : FOTO[a].z) + '_z',
          fd,
          ap: Q.ap || 0,
          ms: par,
          zm,
          sg: [i == null ? (F.crop()[0] < 0.75 ? 0.0 : 0) : sgX(i), 0],
        });
      let L,
        tk = 0;
      dekati('ap', bK > 0 || (m > 0.02 && m < 0.98) ? 0 : apT, dt, 5);
      if (bK > 0) L = [S('luar_senja', 'luar_senja', 0, 0.55, null)];
      else {
        const fd = dekati('fd', fokF[ni], dt, 6);
        if (FOTO[ia].z == FOTO[ia + 1].z) L = [S(ia, ia + 1, m, fd, ni)];
        else if (m <= 0 || m >= 1) L = [S(ni, ni, 0, fd, ni)];
        else {
          L = [S(ia, ia, 0, fokF[ia], ia), S(ia + 1, ia + 1, 0, fokF[ia + 1], ia + 1)];
          tk = m;
        }
      }
      F.gambar(L, { tk, bk, vg: 0.36 });
    }

    /* jam dan langit */
    const ma = cl((Y - (box.lokasi[0] + box.lokasi[1] - H * 1.1)) / (H * 1.3)),
      gJ = jamU > 17.2 || jamU < 6.4 ? ss(box.bongkar[0] - H, box.bongkar[0] - H * 0.2, Y) : 0,
      jamE = mix(jamU, 9, gJ),
      jam = mix(jamE, 19.3, ss(0, 1, ma)),
      mlm = ss(17.7, 18.7, jam);
    {
      let i = 0;
      while (i < LG.length - 2 && jam > LG[i + 1][0]) i++;
      const q = cl((jam - LG[i][0]) / (LG[i + 1][0] - LG[i][0])),
        k = jam.toFixed(2);
      if (ukS.lg !== k) {
        ukS.lg = k;
        const L = lgE.style;
        [1, 2, 3].forEach((n) => L.setProperty('--l' + n, lw(LG[i][n], LG[i + 1][n], q)));
        const t = (jam - 6) / 12;
        mtE.style.transform = `translate(${mix(0.9, 0.1, t) * W}px,${mix(0.75, 0.1, Math.sin(cl(t) * PI)) * HL}px)`;
        mtE.style.opacity = 1 - mlm;
      }
    }
    const gelap = bk > 0.5 || mlm > 0.5;
    if (gelap !== mlmA) {
      mlmA = gelap;
      document.body.classList.toggle('mlm', gelap);
    }

    /* nama kaca */
    {
      const p = prog('awal'),
        e = mkE,
        o = 1 - ss(0.3, 0.9, p);
      tulis(e, 'visibility', o > 0.01 ? 'visible' : 'hidden');
      tulis(e, 'opacity', o.toFixed(3));
      if (o > 0.01) tulis(e, 'transform', calm
        ? hp()
          ? `translateY(${-0.225 * H}px)`
          : `translateY(${-0.2 * H}px)`
        : `translateY(${((hp() ? -0.225 : rebah() ? -0.16 : -0.19) * H - ss(0, 1, p) * H * 0.3 - (HL - H) / 2).toFixed(1)}px) scale(${(1 + p * 0.2).toFixed(4)})`);
    }

    /* maket */
    if (diam) diam.maket(s, pb, jam);
    const vis = K && bk < 0.999 && !document.hidden;
    tulis(glE, 'visibility', K && bk < 0.999 ? 'visible' : 'hidden');
    if (vis) {
      const i = SE.indexOf(s),
        dek = SE[i + 1],
        di = SE[i - 1];
      // campur dua bagian yang sedang bertukar di layar
      let A = kamera(s),
        B = null,
        t = 0;
      if (dek && Y > box[dek][0] - H) {
        B = kamera(dek);
        t = ss(box[dek][0] - H, box[dek][0], Y);
      } else if (di && Y < box[s][0]) {
        B = A;
        A = kamera(di);
        t = ss(box[s][0] - H, box[s][0], Y);
      }
      if (B) {
        B.ya = putarDekat(A.ya, B.ya);
        for (const k in A) A[k] = k == 'j' ? A[k] * (B[k] / A[k]) ** t : mix(A[k], B[k], t);
      }
      // gerak halus saat rumah, lantai, atau tipe diganti
      ['x', 'z', 'y', 'j', 'pi', 'ox', 'oy'].forEach((k) => (A[k] = dekati('c' + k, A[k], dt, 7)));
      if (Q.cya !== undefined) A.ya = putarDekat(Q.cya, A.ya);
      A.ya = dekati('cya', A.ya, dt, 7);
      const fs = ss(0.3, 0.7, cl((Y - box.fasad[0] + H * 0.6) / H)) * (Y < box.ruang[0] ? 1 : 0);
      const b1 = dekati('b1', fs && lantai != 'utuh' ? 1 : 0, dt, 4.5),
        b2 = dekati('b2', fs && lantai == 'satu' ? 1 : 0, dt, 4.5);
      angkat.forEach((v, n) => {
        const g = n === pil && A.pelat > 0.4 ? 1 : 0;
        angV[n] += (g - v) * 90 * dt;
        angV[n] *= Math.exp(-dt * 9);
        angkat[n] = paksa ? g : v + angV[n] * dt;
      });
      if (mulaiT == null) mulaiT = clk;
      const tpk = fs > 0.5 ? tpF : TIPE[UN[pil].tp].lt > 1 ? UN[pil].tp : 'dahan';
      for (const k in wrn) K.MD[k].color.lerp(new THREE.Color(wrn[k]), paksa ? 1 : 1 - Math.exp(-dt * 7));
      const jm =
        s == 'bongkar' || s == 'fasad'
          ? mix(jamE, 7.2 + 9.6 * ss(0.36, 0.52, pb), ss(0.33, 0.37, pb) * (1 - ss(0.53, 0.57, pb)))
          : jam;
      const lh = {
        ...A,
        ya: A.ya + putar + (s == 'awal' ? Math.sin(clk * 0.13) * 0.16 : 0) + mx * 0.05,
        pi: cl(A.pi + my * 0.04, 0.05, 1.5),
      };
      K.gambar({
        t: clk,
        kaku: paksa || calm,
        lihat: lh,
        unit: A.sunyi > 0.004 ? pil : -1,
        tp: tpk,
        sunyi: A.sunyi,
        pelat: A.pelat,
        lolos: LO,
        angkat,
        bongkar: A.bongkar,
        buka1: Math.max(b1, ss(0, 0.7, A.angin)),
        buka2: Math.max(b2, ss(0.25, 1, A.angin)),
        angin: A.angin,
        hujan: A.hujan,
        masuk: calm || paksa ? 1 : cl((clk - mulaiT - 0.2) / 2.4),
        jam: jm,
        malam: ss(17.7, 18.7, jm),
        dekat: A.sunyi > 0.5,
        dalam: rg && s == 'fasad' ? 1 : 0,
      });
      // label
      const lu = $('#lu'),
        lo = ss(0.6, 1, A.pelat);
      lu.style.opacity = lo;
      if (lo > 0.02) {
        const q = K.posU(pil, 12 + angkat[pil] * 1.6);
        lu.style.transform = `translate(${cl(q[0] - lu.offsetWidth / 2, 6, W - lu.offsetWidth - 6)}px,${Math.max(hp() ? 128 : 70, q[1] - 70)}px)`;
      }
      const b = A.bongkar,
        LBK = {
          1: [
            [0, 9.4 + b * 10, 2.4, 'Lapis genteng'],
            [-2.2, 6.5 + b * 5.4, 3, 'Kamar tetap sejuk'],
          ],
          2: [
            [-2.4, 6.5 + b * 5.4, 4.7, 'Bilah kayu'],
            [2.4, 4.4 + b * 5.4, 4.7, 'Balkon berpagar kaca'],
          ],
          3: [
            [2.2, 3 + b * 1.3, 3.4, 'Masuk dari taman'],
            [1.6, 3 + b * 1.3, -4.4, 'Keluar ke belakang'],
          ],
          4: [
            [2.4, 6.4 + b * 10, 5.5, 'Talang'],
            [2.6, 0.4, 4.6, 'Sumur resapan'],
          ],
        };
      let bi = 0;
      while (bi < 5 && pb >= BT[bi + 1]) bi++;
      const tt = BT[bi],
        tu = BT[bi + 1] ?? 2,
        on = s == 'bongkar' && LBK[bi] ? ss(tt + 0.035, tt + 0.06, pb) * (1 - ss(tu - 0.035, tu - 0.01, pb)) : 0;
      ['#l1', '#l2'].forEach((id, n) => {
        const e = $(id);
        e.style.opacity = on;
        if (on < 0.02) return;
        const L = LBK[bi][n];
        if (e.textContent !== L[3]) e.textContent = L[3];
        const q = K.titik(L.slice(0, 3));
        e.style.transform = `translate(${cl(q[0] - e.offsetWidth / 2, 6, W - e.offsetWidth - 6)}px,${Math.max(70, q[1] - 74)}px)`;
      });
    }

    /* lokasi */
    if (Math.abs(Y - box.lokasi[0]) < H * 2) {
      if (lokW !== W) {
        lokW = W;
        loE.forEach((e) => (e._u = null));
      }
      const daftar = hp() || rebah(),
        cx = W * 0.65,
        cy = H * 0.47,
        R = Math.min(H * 0.43, W * 0.3),
        ex = Math.min(1.35, (W * 0.335) / R),
        ms = ss(box.lokasi[0] - H * 0.35, box.lokasi[0] + H * 0.1, Y);
      $('#cc').style.display = daftar ? 'none' : '';
      if (daftar)
        loE.forEach((e) => {
          tulis(e, 'transform', 'none');
          tulis(e, 'opacity', 1);
        });
      else {
        const rr = (n) => R * (0.2 + 0.8 * (n / 30));
        elE.forEach((e, i) => {
          const r = rr((i + 1) * 5) * mix(0.5, 1, ms);
          e.setAttribute('cx', cx);
          e.setAttribute('cy', cy);
          e.setAttribute('rx', r * ex);
          e.setAttribute('ry', r);
          e.style.opacity = 0.55 * ms;
          teE[i].setAttribute('x', cx + r * ex * 0.707);
          teE[i].setAttribute('y', cy + r * 0.707 + 4);
          teE[i].style.opacity = ms * (i % 2 ? 1 : 0);
        });
        const UK = loE.map((e) => (e._u ??= [e.offsetWidth, e.offsetHeight]));
        loE.forEach((e, i) => {
          const g = LOKASI[i][sibuk ? 2 : 1];
          if (paksa || calm) loR[i] = g;
          else {
            loV[i] += (g - loR[i]) * 70 * dt;
            loV[i] *= Math.exp(-dt * 8);
            loR[i] += loV[i] * dt;
          }
          const a = (SUD[i] * PI) / 180,
            r = rr(loR[i] + 1.5) * ms,
            x = cx + Math.cos(a) * r * ex,
            y = cy + Math.sin(a) * r;
          const [lw2, lh2] = UK[i];
          tulis(e, 'opacity', ms.toFixed(3));
          tulis(e, 'transform', `translate(${cl(x - lw2 / 2, 8, W - lw2 - 8).toFixed(1)}px,${cl(y - lh2 / 2, 70, H - 150).toFixed(1)}px) scale(${mix(0.6, 1, ms).toFixed(4)})`);
          const l = liE[i];
          l.setAttribute('x1', cx);
          l.setAttribute('y1', cy);
          l.setAttribute('x2', x);
          l.setAttribute('y2', y);
          l.style.opacity = 0.35 * ms;
        });
      }
    }
  };
  /* ================= gambar jadi, untuk perangkat tanpa kartu grafis yang memadai =================
     img/diam: awal di enam jam, tentang, kluster, enam tahap bongkar, rumah per tipe dan lantai, lokasi, dan malam.
     l = mendatar, p = tegak. Dibuat dari maket 3D di halaman ini juga. */
  const gambarJadi = () => {
    const arah = () => (hp() ? 'p' : 'l'),
      M = bingkaiDiam($('#dm'), (n) => `img/diam/${arah()}-${n}.webp`),
      P = bingkaiDiam($('#df'), (n) => `img/${n}.webp`),
      JM = [6.2, 8.5, 13, 16.5, 17.9, 19.5];
    let ar = arah();
    return {
      siap: () => M.ambil('awal1'),
      maket(s, pb, jam) {
        if (ar !== arah()) {
          ar = arah();
          M.ulang();
        }
        let n = 'malam',
          l = [];
        if (s == 'awal') {
          const i = JM.reduce((b, j, i) => (Math.abs(j - jamU) < Math.abs(JM[b] - jamU) ? i : b), 0);
          n = 'awal' + i;
          l = ['awal' + Math.min(5, i + 1), 'tentang'];
        } else if (s == 'tentang') [n, l] = ['tentang', ['kluster']];
        else if (s == 'kluster') [n, l] = ['kluster', ['b0', 'b1']];
        else if (s == 'bongkar') {
          let i = 0;
          while (i < 5 && pb >= BT[i + 1]) i++;
          [n, l] = ['b' + i, ['b' + Math.min(5, i + 1), i > 3 ? 'dahan-utuh' : '']];
        } else if (s == 'fasad' || s == 'ruang') {
          n = rg && s == 'fasad' ? `${tpF}-${rg}` : `${tpF}-${lantai}`;
          l = [`${tpF}-${lantai == 'dua' ? 'satu' : 'dua'}`];
        } else if (s == 'lokasi') [n, l] = ['lokasi', ['malam']];
        M.kunci(n, l);
        tulis($('#dm'), 'transform', calm ? 'none' : `translate(${(-mx * 7).toFixed(1)}px,${(-my * 5).toFixed(1)}px) scale(1.03)`);
      },
      foto(bk, bK, i) {
        const e = $('#df');
        tulis(e, 'opacity', bk.toFixed(3));
        tulis(e, 'visibility', bk > 0.002 ? 'visible' : 'hidden');
        if (bk > 0.002) bK > 0 ? P.kunci('luar_senja') : P.kunci(FOTO[i].i, [FOTO[i + 1]?.i]);
      },
    };
  };
  const jadiDiam = async () => {
    if (diam) return;
    const d = gambarJadi();
    akar.remove('kaca');
    await d.siap();
    diam = d;
    akar.add('diam');
    $('#awal .k1 p').textContent = '23 rumah, satu taman di tengah, dan mobil hanya lewat di pinggir. Geser jamnya, lalu pilih rumahmu.';
    K?.buang();
    K = F = null;
    window.__k = null;
  };
  const jaga = penjaga(
    () => !diam && window.__siap,
    (t) => {
      if (akar.contains('kaca')) return akar.remove('kaca');
      const foto = Y > box.ruang[0] - H * 0.4 && Y < box.lokasi[0] - H * 0.5;
      if (t > 90 || !(foto ? F : K)?.pelan()) jadiDiam();
    },
  );
  const loop = (n) => {
    requestAnimationFrame(loop);
    jaga(n);
    len?.raf(n);
    frame(n);
  };
  let hk = null,
    tu = 0;
  addEventListener('resize', () => {
    // bilah alamat ponsel yang muncul dan hilang bukan perubahan ukuran
    if (sentuh && innerWidth === W) return;
    cancelAnimationFrame(tu);
    tu = requestAnimationFrame(() => {
      layout();
      F?.ukur();
      K?.ukur();
      hk?.bikin();
      pilT(secA);
    });
  });
  ['#gl', '#foto'].forEach((q) =>
    $(q).addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      jadiDiam();
    }),
  );

  /* ================= muat ================= */
  const mulai = async () => {
    const nk = Math.max(6, Math.round(W / 92));
    $('#mk').innerHTML = Array.from(
      { length: nk },
      (_, i) => `<i style="--i:${Math.round(Math.abs(i - (nk - 1) / 2))}"></i>`,
    ).join('');
    const daf = [...new Set([...FOTO.map((f) => f.i), ...FOTO.map((f) => f.z + '_z'), 'luar_senja', 'senja_z'])];
    let n = 0;
    const maju = () => {
      n++;
      $('#mt').textContent = n < daf.length * 0.4 ? 'Menanam pohon' : n < daf.length * 0.8 ? 'Memasang kisi' : 'Membuka jendela';
    };
    const muatG = (k) =>
      new Promise((ok) => {
        const im = new Image();
        im.onload = im.onerror = () => {
          if (im.naturalWidth) IMG[k] = im;
          maju();
          ok();
        };
        im.src = `img/${k}.webp`;
      });
    await Promise.all([
      Promise.race([document.fonts.load('800 100px Onest'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}),
      ...daf.map(muatG),
    ]);
    layout();
    const lemah = !window.__paksa && (await lemahGL());
    try {
      if (!lemah) F = Foto($('#foto'), KCL || sentuh);
    } catch (e) {
      console.warn(e);
    }
    const kc = (im) => {
      if (!KCL) return im;
      const k = document.createElement('canvas');
      k.width = 1920;
      k.height = 1200;
      k.getContext('2d').drawImage(im, 0, 0, 1920, 1200);
      return k;
    };
    for (const k in IMG) {
      if (F) {
        F.muat(k, kc(IMG[k]));
        await jeda();
      }
      if (k.endsWith('_z')) {
        const c = document.createElement('canvas'),
          x = c.getContext('2d', { willReadFrequently: true });
        c.width = 160;
        c.height = 100;
        x.drawImage(IMG[k], 0, 0, 160, 100);
        const d = x.getImageData(0, 0, 160, 100).data,
          a = new Uint8Array(16000);
        for (let i = 0; i < 16000; i++) a[i] = d[i * 4];
        DZ[k.slice(0, -2)] = a;
      }
    }
    $('#mt').textContent = 'Menata perabot';
    await jeda(30);
    try {
      if (!lemah) {
        K = Maket($('#gl'), KCL || sentuh);
        K.ukur();
      }
    } catch (e) {
      console.warn(e);
      K = null;
    }
    await jeda();
    hk = hurufKaca($('#merk'), 'teduh');
    if (rg) rg = null;
    tUnit();
    layout();
    pilT('awal');
    window.__f = frame;
    window.__k = K;
    const L = $('#muat');
    // rumah rinci dibangun dan digambar sekali di balik kisi pembuka, supaya gulirannya tidak tersendat nanti
    const contoh = {
      t: 0,
      lihat: { x: 0, y: 3, z: 0, ya: 0.5, pi: 0.4, j: 40, ox: 0, oy: 0 },
      unit: pil,
      tp: 'dahan',
      sunyi: 1,
      pelat: 0,
      lolos: LO,
      angkat,
      bongkar: 0,
      buka1: 0,
      buka2: 0,
      angin: 0,
      hujan: 0,
      masuk: 1,
      jam: 9,
      malam: 0,
      dekat: true,
    };
    if (K && !window.__still) {
      try {
        // semua tipe rumah, shader, dan sudut pandang disiapkan sekarang, lalu diukur berapa lama kartu grafis menggambar satu bingkai
        K.gambar({ ...contoh, kaku: true });
        await K.siapkan();
        for (const tp in TIPE) {
          K.gambar({ ...contoh, tp, kaku: true });
          await tuntas(K.gl);
        }
        const jauh = { ...contoh, unit: -1, sunyi: 0, dekat: false, kaku: true, lihat: { x: 0, y: 2, z: 0, ya: 0.42, pi: 0.3, j: hp() ? 215 : 168, ox: 0, oy: 0.1 } };
        let t = 0;
        for (;;) {
          t = await ukurGL(K.gl, () => K.gambar(jauh));
          if (window.__paksa || t < 15 || !K.pelan()) break;
        }
        if (t > 30 && !window.__paksa) await jadiDiam();
        else akar.toggle('kaca', !sentuh && t < 7);
      } catch (e) {
        console.warn(e);
        await jadiDiam();
      }
    } else if (!K) await jadiDiam();
    if (window.__still) L.remove();
    else {
      t0 = performance.now();
      frame(t0);
      L.classList.add('ok');
      setTimeout(() => L.remove(), 1700);
    }
    setTimeout(() => $$(HD).forEach((h) => io.observe(h)), calm || window.__still ? 0 : 500);
    if (!window.__still) requestAnimationFrame(loop);
    window.__siap = true;
  };
  mulai();
}

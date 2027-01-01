/* Alat kecil, kata dari kaca, angka bergulir, dan tombol pilihan. */
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  ss = (a, b, x) => {
    x = cl((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  },
  mix = (a, b, t) => a + (b - a) * t,
  PI = Math.PI;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// kata dari kaca: tinggi permukaan dihitung dari bentuk hurufnya
const hurufKaca = (wadah, teks) => {
  const e = document.createElement('div');
  e.className = 'hrf';
  e.innerHTML = '<div class="bay"></div><div class="kl"></div>'; // bayangan dan kaca, dua gambar yang sudah jadi
  wadah.append(e);
  const FN = (s) => `800 ${s}px Onest,system-ui,sans-serif`,
    bikin = () => {
      const w = Math.round(Math.min(innerWidth * 0.95, 1700, innerHeight * 1.75)),
        h = Math.round(w * 0.42);
      if (e._w === w) return;
      e._w = w;
      e.style.width = w + 'px';
      e.style.height = h + 'px';
      const k = document.createElement('canvas'),
        q = Math.min(1, 1000 / w),
        a = (k.width = (w * q) | 0),
        b = (k.height = (h * q) | 0),
        x = k.getContext('2d', { willReadFrequently: true });
      x.font = FN(100);
      x.letterSpacing = '-5px';
      const fs = (100 * a * 0.93) / x.measureText(teks).width;
      x.font = FN(fs);
      x.letterSpacing = -0.05 * fs + 'px';
      x.textAlign = 'center';
      x.textBaseline = 'alphabetic';
      const mt = x.measureText(teks),
        yy = b / 2 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2;
      x.lineJoin = 'round';
      x.lineWidth = fs * 0.018;
      x.fillText(teks, a / 2, yy);
      x.strokeText(teks, a / 2, yy);
      const id0 = x.getImageData(0, 0, a, b).data,
        al = new Float32Array(a * b);
      for (let i = 0; i < a * b; i++) al[i] = id0[i * 4 + 3] / 255;
      const kab = (s, r) => {
        let o = s;
        for (let p = 0; p < 2; p++) {
          const t = new Float32Array(a * b),
            z = new Float32Array(a * b);
          for (let j = 0; j < b; j++) {
            let c = 0;
            for (let i = -r; i < a; i++) {
              if (i + r < a) c += o[j * a + i + r];
              if (i - r - 1 >= 0) c -= o[j * a + i - r - 1];
              if (i >= 0) t[j * a + i] = c / (2 * r + 1);
            }
          }
          for (let i = 0; i < a; i++) {
            let c = 0;
            for (let j = -r; j < b; j++) {
              if (j + r < b) c += t[(j + r) * a + i];
              if (j - r - 1 >= 0) c -= t[(j - r - 1) * a + i];
              if (j >= 0) z[j * a + i] = c / (2 * r + 1);
            }
          }
          o = z;
        }
        return o;
      };
      const R = Math.max(3, (fs * 0.045) | 0),
        T = kab(al, R),
        T2 = kab(al, Math.max(2, (R / 3) | 0)),
        B = kab(al, Math.max(4, (14 * q) | 0)),
        m = x.createImageData(a, b),
        s = x.createImageData(a, b);
      for (let j = 1; j < b - 1; j++)
        for (let i = 1; i < a - 1; i++) {
          const o = j * a + i,
            hx1 = (T2[o + 1] - T2[o - 1]) * R * 0.5,
            hy1 = (T2[o + a] - T2[o - a]) * R * 0.5,
            p = o * 4;
          // bayangan lembut di belakang huruf
          m.data[p] = 21;
          m.data[p + 1] = 38;
          m.data[p + 2] = 30;
          m.data[p + 3] = 255 * B[o] * 0.22;
          const nx = -hx1 * 2.4,
            ny = -hy1 * 2.4,
            l = Math.hypot(nx, ny, 1),
            d = (nx * -0.5 + ny * -0.72 + 0.5) / l,
            d2 = (nx * 0.55 + ny * 0.7 + 0.35) / l,
            sp = Math.max(0, d - 0.52) ** 2 * 7 + Math.max(0, d2 - 0.6) ** 2 * 5 + 0.05 * (1 - T[o]) * 2,
            dk = cl((ny * 0.6) / l, 0, 1) * 0.12;
          s.data[p] = s.data[p + 1] = s.data[p + 2] = 255;
          // badan kacanya sedikit lebih terang di atas, kilaunya di tepi
          const bd = 0.44 + 0.16 * (1 - j / b);
          s.data[p + 3] = 255 * al[o] * cl(bd + (1 - bd) * cl(sp - dk + 0.05));
        }
      x.putImageData(m, 0, 0);
      const pasang = (n) => k.toBlob((bl) => bl && (e.children[n].style.backgroundImage = `url(${URL.createObjectURL(bl)})`));
      pasang(0);
      x.putImageData(s, 0, 0);
      pasang(1);
    };
  bikin();
  return { e, bikin };
};
const odo = (e, t) => {
  if (e._t === t) return;
  const same = e._t && e._t.length === t.length && [...t].every((c, i) => /\d/.test(c) === /\d/.test(e._t[i]));
  if (!same) {
    e.innerHTML = `<span class="odo" aria-hidden="true">${[...t].map((c) => (/\d/.test(c) ? `<i>${[...'0123456789'].map((n) => `<span>${n}</span>`).join('')}</i>` : `<span>${c}</span>`)).join('')}</span><span class="vh"></span>`;
    void e.offsetWidth;
  }
  e._t = t;
  e.lastElementChild.textContent = t;
  [...e.firstElementChild.children].forEach((k, i) => {
    if (k.tagName == 'I') k.style.transform = `translateY(${-t[i] * 10}%)`;
  });
};
const pecah = (h, t) => {
  let n = 0;
  h.setAttribute('aria-label', t);
  h.innerHTML =
    '<span aria-hidden="true">' +
    t
      .split(' ')
      .map((q) => `<span class="kt"><i style="--i:${(n += 4)}">${q}</i></span>`)
      .join(' ') +
    '</span>';
};
const ganti = (h, t) => {
  if (h._s === t) return;
  h._s = t;
  h.classList.remove('lihat');
  pecah(h, t);
  void h.offsetWidth;
  h.classList.add('lihat');
};
const isi = (e, t) => {
  if (e._s === t) return;
  e._s = t;
  e.textContent = t;
  if (!calm)
    e.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, easing: 'cubic-bezier(.2,.9,.2,1)' },
    );
};
const tbl = [];
const seg = (el, list, cur, fn) => {
  el.innerHTML =
    '<i class="th"></i>' +
    list.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('');
  const th = el.firstElementChild,
    pas = () => {
      const b = el.querySelector('[aria-pressed=true]');
      if (!b?.offsetWidth) return;
      th.style.width = b.offsetWidth + 'px';
      th.style.height = b.offsetHeight + 'px';
      th.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`;
    };
  tbl.push(pas);
  const set = (v) => {
    el.querySelectorAll('button').forEach((c) => c.setAttribute('aria-pressed', c.dataset.v === v));
    pas();
  };
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    set(b.dataset.v);
    if (!calm)
      th.animate([{ scale: '1 1' }, { scale: '1.2 .8', offset: 0.35 }, { scale: '.94 1.08', offset: 0.7 }, { scale: '1 1' }], {
        duration: 620,
        easing: 'ease-out',
      });
    fn(b.dataset.v);
  };
  return set;
};
const gs = (id, fn) => {
  const e = $(id),
    f = () => {
      e.style.setProperty('--v', ((e.value - e.min) / (e.max - e.min)) * 100 + '%');
      fn(+e.value);
    };
  e.oninput = f;
  f();
  return (v) => {
    e.value = v;
    f();
  };
};

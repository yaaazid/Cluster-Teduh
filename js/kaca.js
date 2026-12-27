/* Alat kecil dan kaca cair. Pembiasan tepi lewat peta perpindahan SVG (Chromium); peramban lain memakai blur biasa. */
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
const CHR = !!(
  navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand)) ||
  (/Chrome\//.test(navigator.userAgent) && !/CriOS/.test(navigator.userAgent))
);
let kcN = 0,
  hemat = false;
const KC = [];
const saring = (id, w, h, u, kuat, blur, pel) => {
  const dp = (s, n) => `<feDisplacementMap in="s" in2="m" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="${n}"/>`,
    cw = (n, k, q) =>
      `<feColorMatrix in="${n}" type="matrix" values="${[0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j && i === k ? 1 : 0)).join(' ') + ' 0 0').join(' ')} 0 0 0 1 0" result="${q}"/>`;
  return `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${u}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" edgeMode="duplicate" result="s"/>${pel ? dp(kuat * 2 * (1 + pel), 'a') + cw('a', 0, 'A') + dp(kuat * 2, 'b') + cw('b', 1, 'B') + dp(kuat * 2 * (1 - pel), 'c') + cw('c', 2, 'C') + '<feBlend in="A" in2="B" mode="screen" result="D"/><feBlend in="D" in2="C" mode="screen"/>' : dp(kuat * 2, 'a')}</filter>`;
};
const grup = () => {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  $('#fk').append(g);
  return g;
};
const peta = (w, h, r, b) => {
  const q = Math.max(w, h) > 420 ? 0.5 : 1,
    W2 = Math.max(4, (w * q) | 0),
    H2 = Math.max(4, (h * q) | 0),
    k = document.createElement('canvas');
  k.width = W2;
  k.height = H2;
  const x = k.getContext('2d'),
    d = x.createImageData(W2, H2),
    D = d.data,
    hw = w / 2,
    hh = h / 2;
  r = Math.min(r, hw, hh);
  b = Math.min(b, hw, hh);
  for (let j = 0; j < H2; j++)
    for (let i = 0; i < W2; i++) {
      const px = (i + 0.5) / q - hw,
        py = (j + 0.5) / q - hh,
        qx = Math.abs(px) - hw + r,
        qy = Math.abs(py) - hh + r;
      let dis,
        nx = 0,
        ny = 0;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        dis = r - l;
        nx = qx / l;
        ny = qy / l;
      } else if (qx > qy) {
        dis = r - qx;
        nx = 1;
      } else {
        dis = r - qy;
        ny = 1;
      }
      const t = cl(1 - dis / b),
        m = 1 - Math.sqrt(1 - t * t),
        o = (j * W2 + i) * 4;
      D[o] = 128 - 127 * m * nx * Math.sign(px);
      D[o + 1] = 128 - 127 * m * ny * Math.sign(py);
      D[o + 2] = 128;
      D[o + 3] = 255;
    }
  x.putImageData(d, 0, 0);
  return k.toDataURL();
};
const kaca = (el, { tepi = 40, kuat = 66, blur = 5, jen = 1.45, pelangi = 0.06 } = {}) => {
  if (!CHR || !el) return;
  const id = 'kc' + kcN++,
    g = grup();
  let pw = 0,
    ph = 0,
    tm;
  const pas = () => {
    const w = Math.round(el.offsetWidth),
      h = Math.round(el.offsetHeight);
    if (!w || !h || (w === pw && h === ph)) return;
    pw = w;
    ph = h;
    const R = getComputedStyle(el).borderTopLeftRadius,
      r = R.includes('%') ? w / 2 : parseFloat(R) || 0;
    g.innerHTML = saring(id, w, h, peta(w, h, r, tepi), kuat, blur, pelangi);
    if (!hemat) el.style.backdropFilter = `url(#${id}) saturate(${jen})`;
  };
  KC.push(el);
  new ResizeObserver(() => {
    clearTimeout(tm);
    tm = setTimeout(pas, pw ? 140 : 0);
  }).observe(el);
};
// kata dari kaca: tinggi permukaan dihitung dari bentuk hurufnya
const hurufKaca = (wadah, teks) => {
  const e = document.createElement('div');
  e.className = 'hrf';
  e.innerHTML = '<div class="bay"></div><div class="kc"><div class="kl"></div></div>';
  wadah.append(e);
  const id = 'hk' + kcN++,
    g = grup(),
    FN = (s) => `800 ${s}px Onest,system-ui,sans-serif`,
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
      const mask = k.toDataURL();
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
        m = x.createImageData(a, b),
        s = x.createImageData(a, b);
      for (let j = 1; j < b - 1; j++)
        for (let i = 1; i < a - 1; i++) {
          const o = j * a + i,
            gx = (T[o + 1] - T[o - 1]) * R,
            gy = (T[o + a] - T[o - a]) * R,
            hx1 = (T2[o + 1] - T2[o - 1]) * R * 0.5,
            hy1 = (T2[o + a] - T2[o - a]) * R * 0.5,
            p = o * 4;
          m.data[p] = 128 + cl(gx * 1.15, -1, 1) * 127;
          m.data[p + 1] = 128 + cl(gy * 1.15, -1, 1) * 127;
          m.data[p + 2] = 128;
          m.data[p + 3] = 255;
          const nx = -hx1 * 2.4,
            ny = -hy1 * 2.4,
            l = Math.hypot(nx, ny, 1),
            d = (nx * -0.5 + ny * -0.72 + 0.5) / l,
            d2 = (nx * 0.55 + ny * 0.7 + 0.35) / l,
            sp = Math.max(0, d - 0.52) ** 2 * 7 + Math.max(0, d2 - 0.6) ** 2 * 5 + 0.05 * (1 - T[o]) * 2,
            dk = cl((ny * 0.6) / l, 0, 1) * 0.12;
          s.data[p] = s.data[p + 1] = s.data[p + 2] = 255;
          s.data[p + 3] = 255 * cl(sp - dk + 0.05);
        }
      x.putImageData(m, 0, 0);
      const um = k.toDataURL();
      x.putImageData(s, 0, 0);
      const us = k.toDataURL(),
        [by, kc] = e.children;
      by.style.backgroundImage = `url(${mask})`;
      kc.style.webkitMaskImage = kc.style.maskImage = `url(${mask})`;
      kc.firstChild.style.backgroundImage = `url(${us})`;
      if (CHR && !hemat) {
        g.innerHTML = saring(id, w, h, um, Math.min(120, w * 0.07), 1.2, 0.09);
        kc.style.backdropFilter = `url(#${id}) saturate(1.4) brightness(1.22)`;
      }
    };
  KC.push(e.lastElementChild);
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
      .map((q) => `<span class="kt">${[...q].map((c) => `<i style="--i:${n++}">${c}</i>`).join('')}</span>`)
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
        { opacity: 0, filter: 'blur(8px)', transform: 'translateY(10px)' },
        { opacity: 1, filter: 'blur(0)', transform: 'none' },
      ],
      { duration: 520, easing: 'cubic-bezier(.2,.9,.2,1)' },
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

/* Isi rumah: semua perabot dibangun dari bentuk kecil di sini. Satuan meter, y = tinggi dari lantai.
   isiRumah(A, t, L) mengisi lantai satu dan dua, lalu mengembalikan daftar ruang untuk tombol di halaman. */
const isiRumah = (A, t, L) => {
  const { T, m4, rn, ra, gumpal, daunan } = A;
  const KY = '#b98a5a',
    KG = '#8a5c38',
    PT = '#f3efe6',
    HT = '#232425',
    LN = '#ddd3c0',
    TR = '#b85f3c',
    HJ = '#3f6b4c',
    KN = '#d3a03f',
    KW = '#b8924d',
    KR = '#efe8da';
  /* ---- bentuk dasar ---- */
  const bulat = (w, h, d, r) => {
    r = Math.min(r, w / 2, h / 2, d / 2) * 0.999;
    const n = r < 0.025 ? 3 : 5,
      g = new T.BoxGeometry(1, 1, 1, n, n, n),
      P = g.attributes.position,
      N = g.attributes.normal,
      H = [w / 2, h / 2, d / 2],
      v = [0, 0, 0],
      p = [0, 0, 0];
    const letak = (c, H) => {
      const s = Math.sign(c),
        q = Math.round((0.5 - Math.abs(c)) * n);
      return s * (q == 0 ? H : n == 3 || q == 2 ? H - r : H - r * 0.62);
    };
    for (let i = 0; i < P.count; i++) {
      const c = [P.getX(i), P.getY(i), P.getZ(i)];
      let l = 0;
      for (let k = 0; k < 3; k++) {
        v[k] = letak(c[k], H[k]);
        p[k] = cl(v[k], -(H[k] - r), H[k] - r);
        v[k] -= p[k];
        l += v[k] * v[k];
      }
      l = Math.sqrt(l) || 1;
      P.setXYZ(i, p[0] + (v[0] / l) * r, p[1] + (v[1] / l) * r, p[2] + (v[2] / l) * r);
      N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l);
    }
    return g;
  };
  // tempat kerja lokal: semua koordinat di dalamnya relatif ke perabotnya
  const G = (b, x, y, z, ry = 0) => {
    const M = m4(x, y, z, ry),
      buat = (B) => {
        const o = {
          // kotak berujung bulat: bahan, tengah x, dasar y, tengah z, lebar, tinggi, dalam, warna, jari-jari, putaran
          k(m, x, y, z, w, h, d, c, r = 0.008, rx = 0, ry = 0, rz = 0) {
            B.g(m, bulat(w, h, d, r), M.clone().multiply(m4(x, y + h / 2, z, ry, 1, rx, rz)), c, 0.012);
            return o;
          },
          c(m, x, y, z, r1, r2, h, c, n = 22, rx = 0, rz = 0, ry = 0) {
            B.g(m, new T.CylinderGeometry(r1, r2, h, n), M.clone().multiply(m4(x, y + h / 2, z, ry, 1, rx, rz)), c, 0.01);
            return o;
          },
          s(m, x, y, z, r, c, sy = 1) {
            B.g(m, new T.SphereGeometry(r, 18, 12), M.clone().multiply(m4(x, y, z, 0, [1, sy, 1])), c, 0);
            return o;
          },
          l(m, x, y, z, pr, c, n = 26) {
            B.g(
              m,
              new T.LatheGeometry(
                pr.map((q) => new T.Vector2(q[0], q[1])),
                n,
              ),
              M.clone().multiply(m4(x, y, z)),
              c,
              0,
            );
            return o;
          },
          t(m, x, y, z, R, r, c, rx = PI / 2, ry = 0) {
            B.g(m, new T.TorusGeometry(R, r, 7, 30), M.clone().multiply(m4(x, y, z, ry, 1, rx)), c, 0);
            return o;
          },
          b(m, a, e, r, c, r2 = r) {
            const u = new T.Vector3(...a),
              v = new T.Vector3(...e).sub(u),
              q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()),
              l = v.length();
            B.g(
              m,
              new T.CylinderGeometry(r2, r, l, 10),
              M.clone().multiply(new T.Matrix4().compose(u.addScaledVector(v, 0.5), q, new T.Vector3(1, 1, 1))),
              c,
              0,
            );
            return o;
          },
          // bayangan lembut di lantai
          f(x, z, w, d) {
            B.g(
              'tapak',
              new T.PlaneGeometry(1, 1).rotateX(-PI / 2),
              M.clone().multiply(m4(x, 0.012 + rn() * 0.006, z, 0, [w, 1, d])),
              '#000',
              0,
            );
            return o;
          },
          g(m, g, mt, c) {
            B.g(m, g, M.clone().multiply(mt), c, 0);
            return o;
          },
        };
        return o;
      },
      o = buat(b);
    o.at = buat(b.at || b);
    return o;
  };
  /* ---- benda kecil ---- */
  const WB = [TR, HJ, KN, KR, '#5a6a72', '#7a3f2c', '#cfc3ad', '#2f3a3f'],
    buku = (g, x, y, z, l, ry = 0) => {
      let q = 0;
      while (q < l) {
        const w = ra(0.022, 0.05),
          h = ra(0.17, 0.26);
        ry ? g.k('warna', x, y, z + q + w / 2, 0.17, h, w, WB, 0.003) : g.k('warna', x + q + w / 2, y, z, w, h, 0.17, WB, 0.003);
        q += w + 0.003;
      }
    },
    tumpuk = (g, x, y, z, n = 3) => {
      for (let i = 0; i < n; i++)
        g.k('warna', x, y + i * 0.032, z, 0.26 - i * 0.02, 0.03, 0.18, WB[(rn() * 8) | 0], 0.003, 0, ra(-0.3, 0.3));
    },
    vas = (g, x, y, z, s = 1, c = KR) =>
      g.l(
        'licin',
        x,
        y,
        z,
        [
          [0, 0],
          [0.05, 0],
          [0.085, 0.07],
          [0.07, 0.15],
          [0.032, 0.2],
          [0.04, 0.23],
        ].map((q) => q.map((v) => v * s)),
        c,
      ),
    daunH = (b, x, y, z, s, n = 12, w = 0.24, tegak = 1) => {
      // helai daun melengkung yang memancar dari satu titik
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + rn() * 0.5,
          e = ra(0.5, 1.25) * tegak,
          l = s * ra(0.7, 1.15),
          g = new T.PlaneGeometry(1, 1, 2, 7),
          P = g.attributes.position;
        for (let j = 0; j < P.count; j++) {
          const u = P.getX(j) * 2,
            v = P.getY(j) + 0.5,
            wd = w * s * Math.sin(PI * Math.min(1, v * 0.95 + 0.04)) ** 0.8 * (v < 0.3 ? 0.12 + v * 2.9 : 1),
            r = l * v;
          P.setXYZ(j, u * wd * 0.5, r * Math.sin(e) - 0.55 * l * v * v * Math.cos(e) - Math.abs(u) * wd * 0.12, r * Math.cos(e));
        }
        g.computeVertexNormals();
        b.g('daun', g, m4(x, y, z, a), ['#3f7d3a', '#4f8f42', '#356f37', '#5b9a49'][i % 4], 0.02);
      }
    },
    pot = (b, x, y, z, r = 0.2, h = 0.36, c = TR, s = 0.9, n = 13, w = 0.24, tg = 1) => {
      const g = G(b, x, y, z);
      g.l(
        'warna',
        0,
        0,
        0,
        [
          [0, 0],
          [r * 0.7, 0],
          [r * 0.98, h * 0.8],
          [r, h],
          [r * 0.9, h],
          [r * 0.85, h * 0.88],
          [0, h * 0.88],
        ],
        c,
      ).f(0, 0, r * 3.4, r * 3.4);
      daunH(b, x, y + h * 0.88, z, s, n, w, tg);
    },
    lampuL = (b, x, y, z) => {
      const g = G(b, x, y, z);
      g.f(0, 0, 0.6, 0.6)
        .c('logam', 0, 0, 0, 0.15, 0.16, 0.025, HT)
        .c('logam', 0, 0, 0, 0.012, 0.012, 1.45, HT, 8)
        .c('nyala', 0, 1.36, 0, 0.15, 0.21, 0.27, '#fff', 28);
    },
    lampuM = (g, x, y, z, c = KR) =>
      g
        .l(
          'licin',
          x,
          y,
          z,
          [
            [0, 0],
            [0.055, 0],
            [0.075, 0.06],
            [0.03, 0.15],
            [0.012, 0.2],
          ],
          c,
        )
        .c('nyala', x, y + 0.18, z, 0.075, 0.115, 0.15, '#fff', 24),
    tirai = (b, x0, x1, y0, y1, z, sb = 'x') => {
      const f = (B, a, e) => {
          const g = new T.PlaneGeometry(1, 1, 46, 1),
            P = g.attributes.position;
          for (let i = 0; i < P.count; i++) {
            const u = P.getX(i) + 0.5,
              q = Math.sin(u * 44) * 0.035,
              xx = mix(x0, x1, u);
            sb == 'x' ? P.setXYZ(i, xx, P.getY(i) > 0 ? e : a, z + q) : P.setXYZ(i, z + q, P.getY(i) > 0 ? e : a, xx);
          }
          g.computeVertexNormals();
          B.g('kain', g, null, '#f1ebdf', 0);
        },
        c = b.ptg ?? 99;
      if (c > y0 && c < y1 && b.at) {
        f(b, y0, c);
        f(b.at, c, y1);
      } else f(b, y0, y1);
    },
    lukisan = (g, x, y, z, w, h, k = 0) => {
      const p = [
          [KR, TR, HJ],
          ['#e8dcc6', KN, '#34444a'],
          ['#d9ccb4', HJ, TR],
        ][k % 3],
        a = g.at;
      a.k('kayu', x, y, z, w, h, 0.03, KG, 0.004)
        .k('warna', x, y + 0.03, z + 0.006, w - 0.06, h - 0.06, 0.028, p[0], 0.002)
        .c('warna', x - w * 0.1, y + h * 0.42, z + 0.021, w * 0.2, w * 0.2, 0.004, p[1], 30, PI / 2)
        .k('warna', x + w * 0.06, y + 0.06, z + 0.021, w * 0.55, h * 0.28, 0.006, p[2], 0.002);
    };
  /* ---- perabot ---- */
  const sofa = (b, x, y, z, ry, l = 2.4, c = LN) => {
      const g = G(b, x, y, z, ry),
        n = Math.round(l / 0.8),
        w = (l - 0.36) / n;
      g.f(0, 0, l + 0.5, 1.5).k('kain', 0, 0.13, 0, l, 0.2, 0.94, c, 0.05);
      [-1, 1].forEach((s) => {
        g.k('kain', s * (l / 2 - 0.09), 0.16, 0, 0.2, 0.46, 0.96, c, 0.07);
        [-0.38, 0.38].forEach((q) => g.c('kayu', s * (l / 2 - 0.12), 0, q, 0.028, 0.018, 0.14, KG, 10));
      });
      for (let i = 0; i < n; i++) {
        const q = -l / 2 + 0.18 + w * (i + 0.5);
        g.k('kain', q, 0.32, 0.06, w - 0.012, 0.17, 0.78, c, 0.06).k(
          'kain',
          q,
          0.46,
          -0.31,
          w - 0.02,
          0.42,
          0.22,
          c,
          0.09,
          -0.16,
        );
      }
      g.k('kain', 0, 0.2, -0.4, l - 0.1, 0.5, 0.14, c, 0.06);
      [
        [-l / 2 + 0.42, TR, 0.25],
        [-l / 2 + 0.66, KR, -0.1],
        [l / 2 - 0.44, KN, -0.28],
      ].forEach(([q, w, a]) => g.k('kain', q, 0.5, -0.12, 0.42, 0.4, 0.15, w, 0.07, -0.32, a));
      g.k('kain', l / 2 - 0.62, 0.475, 0.12, 0.46, 0.022, 0.72, HJ, 0.008).k(
        'kain',
        l / 2 - 0.62,
        0.17,
        0.475,
        0.46,
        0.32,
        0.02,
        HJ,
        0.008,
      );
      for (let i = 0; i < 12; i++) g.k('kain', l / 2 - 0.83 + i * 0.038, 0.11, 0.475, 0.008, 0.07, 0.008, KR, 0.002);
    },
    kursi = (b, x, y, z, ry, c = KY, bl = HJ) => {
      const g = G(b, x, y, z, ry);
      g.f(0, 0, 0.75, 0.75)
        .k('kain', 0, 0.44, 0.01, 0.44, 0.055, 0.43, bl, 0.025)
        .k('kayu', 0, 0.41, 0, 0.45, 0.03, 0.44, c, 0.01);
      [-1, 1].forEach((s) =>
        g
          .b('kayu', [s * 0.19, 0.42, 0.18], [s * 0.21, 0, 0.21], 0.019, c, 0.013)
          .b('kayu', [s * 0.21, 0, -0.23], [s * 0.19, 0.44, -0.19], 0.013, c, 0.019)
          .b('kayu', [s * 0.19, 0.42, -0.19], [s * 0.19, 0.82, -0.25], 0.019, c, 0.014),
      );
      g.k('kayu', 0, 0.72, -0.245, 0.42, 0.11, 0.025, c, 0.01, -0.14);
      for (let i = 0; i < 4; i++) g.b('kayu', [-0.12 + i * 0.08, 0.44, -0.195], [-0.12 + i * 0.08, 0.74, -0.24], 0.008, c);
    },
    saji = (g, x, y, z, a = 0) => {
      const s = Math.sin(a),
        c = Math.cos(a),
        p = (u, v) => [x + u * c + v * s, y, z - u * s + v * c];
      g.k('kain', x, y, z, 0.42, 0.004, 0.3, KR, 0.002, 0, a)
        .l(
          'licin',
          x,
          y + 0.004,
          z,
          [
            [0, 0],
            [0.08, 0],
            [0.125, 0.014],
            [0.12, 0.018],
            [0.07, 0.007],
            [0, 0.007],
          ],
          '#fdfbf6',
        )
        .l(
          'licin',
          x,
          y + 0.012,
          z,
          [
            [0, 0],
            [0.05, 0],
            [0.085, 0.012],
            [0.08, 0.014],
            [0, 0.006],
          ],
          TR,
        );
      g.c('kacaG', ...p(0.17, -0.16), 0.034, 0.028, 0.11, '#fff', 16);
      const q = p(-0.165, 0);
      g.k('logam', q[0], y + 0.005, z + 0.165 * s, 0.012, 0.004, 0.18, KW, 0.002, 0, a);
    },
    mejaM = (b, x, y, z, ry, l = 1.8, w = 0.88) => {
      const g = G(b, x, y, z, ry);
      g.f(0, 0, l + 0.7, w + 0.8).k('kayu', 0, 0.7, 0, l, 0.045, w, KY, 0.018);
      [-1, 1].forEach((s) => {
        g.k('kayu', s * (l / 2 - 0.28), 0.04, 0, 0.09, 0.66, 0.1, KG, 0.02).k(
          'kayu',
          s * (l / 2 - 0.28),
          0,
          0,
          0.1,
          0.05,
          w - 0.16,
          KG,
          0.02,
        );
      });
      g.k('kayu', 0, 0.3, 0, l - 0.56, 0.07, 0.04, KG, 0.01).k('kain', 0, 0.745, 0, l - 0.3, 0.003, 0.24, HJ, 0.001);
      const n = Math.round(l / 0.62);
      for (let i = 0; i < n; i++) {
        const q = -l / 2 + (l / n) * (i + 0.5);
        saji(g, q, 0.746, w / 2 - 0.17);
        saji(g, q, 0.746, -w / 2 + 0.17, PI);
        kursi(
          b,
          x + Math.cos(ry) * q + Math.sin(ry) * (w / 2 + 0.2),
          y,
          z - Math.sin(ry) * q + Math.cos(ry) * (w / 2 + 0.2),
          ry + PI,
        );
        kursi(b, x + Math.cos(ry) * q - Math.sin(ry) * (w / 2 + 0.2), y, z - Math.sin(ry) * q - Math.cos(ry) * (w / 2 + 0.2), ry);
      }
      vas(g, 0, 0.748, 0, 0.9, PT);
      g.l(
        'licin',
        0.34,
        0.748,
        0,
        [
          [0, 0],
          [0.05, 0],
          [0.13, 0.06],
          [0.12, 0.062],
          [0.04, 0.012],
          [0, 0.012],
        ],
        KN,
      );
      [
        [0.3, 0.03],
        [0.38, -0.02],
        [0.35, 0.06],
      ].forEach((q) => g.s('warna', q[0], 0.8, q[1], 0.038, '#d9742b'));
      g.c('warna', -0.3, 0.748, 0, 0.02, 0.02, 0.13, PT, 12).c('warna', -0.38, 0.748, 0.03, 0.02, 0.02, 0.09, PT, 12);
      daunH(b, x, y + 0.94, z, 0.3, 9, 0.2, 1.4);
      [-0.45, 0.45].forEach((q) =>
        g.at
          .l(
            'kayu',
            q,
            1.75,
            0,
            [
              [0.2, 0],
              [0.18, 0.05],
              [0.09, 0.16],
              [0.02, 0.2],
            ],
            '#c79a62',
          )
          .s('nyala', q, 1.8, 0, 0.05, '#fff')
          .c('logam', q, 1.95, 0, 0.005, 0.005, 1.0, HT, 6),
      );
    },
    // dapur lurus: panjang l sepanjang x, muka ke +z
    dapur = (b, x, y, z, ry, l) => {
      const g = G(b, x, y, z, ry),
        n = Math.round((l - 0.68) / 0.5),
        w = (l - 0.68) / n,
        x0 = -l / 2;
      g.f(0, 0.2, l + 0.3, 1.1);
      g.k('licin', x0 + 0.33, 0.02, 0.32, 0.66, 1.92, 0.66, '#d4d8d8', 0.02)
        .k('warna', x0 + 0.33, 0.71, 0.655, 0.655, 0.008, 0.01, HT, 0.002)
        .k('logam', x0 + 0.08, 0.85, 0.675, 0.02, 0.8, 0.025, '#e8e8e6', 0.008)
        .k('logam', x0 + 0.08, 0.3, 0.675, 0.02, 0.34, 0.025, '#e8e8e6', 0.008);
      g.k('warna', x0 + 0.68 + (l - 0.68) / 2, 0, 0.28, l - 0.68, 0.09, 0.5, HT, 0.004).k(
        'warna',
        x0 + 0.68 + (l - 0.68) / 2,
        0.09,
        0.29,
        l - 0.69,
        0.76,
        0.56,
        HJ,
        0.004,
      );
      for (let i = 0; i < n; i++) {
        const q = x0 + 0.68 + w * (i + 0.5);
        if (i == 1) {
          g.k('licin', q, 0.16, 0.578, w - 0.02, 0.6, 0.02, HT, 0.008).k('logam', q, 0.66, 0.6, w - 0.12, 0.016, 0.02, KW, 0.006);
          for (let j = 0; j < 4; j++) g.c('logam', q - 0.14 + j * 0.09, 0.79, 0.585, 0.016, 0.016, 0.02, KW, 12, PI / 2);
        } else {
          g.k('warna', q, 0.1, 0.577, w - 0.012, 0.5, 0.02, HJ, 0.006)
            .k('warna', q, 0.612, 0.577, w - 0.012, 0.23, 0.02, HJ, 0.006)
            .k('logam', q, 0.56, 0.595, 0.12, 0.012, 0.014, KW, 0.005)
            .k('logam', q, 0.78, 0.595, 0.12, 0.012, 0.014, KW, 0.005);
        }
      }
      const cx = x0 + 0.68 + (l - 0.68) / 2,
        hx = x0 + 0.68 + w * 1.5,
        sx = x0 + 0.68 + w * Math.min(n - 0.5, 2.7);
      g.k('teraso', cx, 0.85, 0.3, l - 0.68, 0.035, 0.64, '#fbf8f1', 0.006);
      g.k('licin', hx, 0.885, 0.3, 0.54, 0.008, 0.46, '#17181a', 0.01);
      [
        [-0.13, 0.2],
        [0.13, 0.2],
        [-0.13, 0.41],
        [0.13, 0.41],
      ].forEach((q) => g.t('logam', hx + q[0], 0.895, q[1], 0.075, 0.004, '#6c7073'));
      g.l(
        'licin',
        hx - 0.13,
        0.896,
        0.2,
        [
          [0, 0],
          [0.09, 0],
          [0.095, 0.11],
          [0.09, 0.112],
          [0.02, 0.125],
          [0.016, 0.145],
          [0, 0.15],
        ],
        TR,
      ).b('kayu', [hx - 0.04, 0.99, 0.2], [hx + 0.1, 1.0, 0.24], 0.01, KG);
      g.k('logam', sx, 0.884, 0.32, 0.46, 0.006, 0.38, '#9da2a4', 0.02)
        .k('warna', sx, 0.888, 0.32, 0.4, 0.004, 0.32, '#4d5254', 0.02)
        .b('logam', [sx, 0.88, 0.09], [sx, 1.16, 0.09], 0.012, KW)
        .b('logam', [sx, 1.16, 0.09], [sx, 1.16, 0.27], 0.012, KW)
        .b('logam', [sx, 1.16, 0.27], [sx, 1.1, 0.27], 0.011, KW);
      const ex = l / 2 - 0.2;
      for (let i = 0; i < 4; i++)
        g.c('licin', ex - i * 0.085, 0.885, 0.09, 0.034, 0.034, 0.09 + (i % 2) * 0.04, [TR, KR, KN, HJ][i], 16).c(
          'kayu',
          ex - i * 0.085,
          0.975 + (i % 2) * 0.04,
          0.09,
          0.03,
          0.03,
          0.015,
          KY,
          16,
        );
      g.k('kayu', ex - 0.12, 0.885, 0.4, 0.3, 0.02, 0.2, KY, 0.008)
        .s('warna', ex - 0.17, 0.94, 0.4, 0.036, '#c8432c')
        .s('warna', ex - 0.09, 0.94, 0.37, 0.034, '#c8432c')
        .s('warna', ex - 0.1, 0.935, 0.45, 0.03, '#6f9b3c');
      g.at
        .k('ubin', cx, 0.886, 0.012, l - 0.7, 0.66, 0.012, TR, 0.002)
        .k('kayu', cx, 1.56, 0.12, l - 0.74, 0.035, 0.22, KY, 0.006)
        .k('logam', hx, 1.66, 0.24, 0.5, 0.06, 0.44, '#c9cccd', 0.01)
        .k('logam', hx, 1.72, 0.12, 0.24, 0.95, 0.22, '#c9cccd', 0.01);
      for (let i = 0; i < 5; i++) vas(g.at, ex - i * 0.17, 1.596, 0.12, 0.55 + (i % 3) * 0.13, [KR, TR, HJ, PT, KN][i]);
      buku(g.at, x0 + 0.72, 1.596, 0.12, 0.2);
    },
    pulau = (b, x, y, z, ry, l) => {
      const g = G(b, x, y, z, ry);
      g.f(0, 0, l + 0.6, 1.5).k('kayu', 0, 0.06, -0.08, l - 0.16, 0.82, 0.6, KY, 0.01);
      for (let i = 0; i < l / 0.075 - 3; i++) g.k('kayu', -l / 2 + 0.13 + i * 0.075, 0.06, 0.235, 0.052, 0.82, 0.03, KY, 0.012);
      g.k('teraso', 0, 0.88, 0, l, 0.045, 0.86, '#fbf8f1', 0.012);
      const m = Math.max(2, Math.floor(l / 0.62));
      for (let i = 0; i < m; i++) {
        const q = -l / 2 + (l / m) * (i + 0.5);
        g.f(q, 0.68, 0.6, 0.6)
          .c('kain', q, 0.63, 0.68, 0.17, 0.165, 0.045, i % 2 ? TR : LN, 26)
          .c('kayu', q, 0.605, 0.68, 0.17, 0.17, 0.028, KY, 26)
          .t('logam', q, 0.24, 0.68, 0.145, 0.008, HT);
        for (let k = 0; k < 4; k++) {
          const a = PI / 4 + (k * PI) / 2;
          g.b(
            'logam',
            [q + Math.cos(a) * 0.18, 0, 0.68 + Math.sin(a) * 0.18],
            [q + Math.cos(a) * 0.11, 0.61, 0.68 + Math.sin(a) * 0.11],
            0.011,
            HT,
          );
        }
        g.at
          .l(
            'warna',
            q,
            1.65,
            0,
            [
              [0.15, 0],
              [0.14, 0.04],
              [0.07, 0.13],
              [0.015, 0.16],
            ],
            TR,
          )
          .s('nyala', q, 1.68, 0, 0.045, '#fff')
          .c('logam', q, 1.8, 0, 0.004, 0.004, 1.15, HT, 6);
      }
      g.l(
        'licin',
        -l * 0.22,
        0.925,
        0.02,
        [
          [0, 0],
          [0.07, 0],
          [0.17, 0.08],
          [0.16, 0.082],
          [0.06, 0.014],
          [0, 0.014],
        ],
        PT,
      );
      [
        [0, 0],
        [0.07, 0.03],
        [-0.06, 0.04],
        [0.01, -0.07],
        [0.02, 0.02, 1],
      ].forEach((q) =>
        g.s('warna', -l * 0.22 + q[0], 0.985 + (q[2] ? 0.05 : 0), 0.02 + q[1], 0.042, ['#d9742b', '#e0a031'][(rn() * 2) | 0]),
      );
      g.k('kayu', l * 0.2, 0.925, -0.12, 0.4, 0.022, 0.24, KG, 0.01)
        .k('warna', l * 0.2 - 0.05, 0.947, -0.12, 0.22, 0.085, 0.1, '#b87a3e', 0.04)
        .k('logam', l * 0.2 + 0.14, 0.947, -0.12, 0.018, 0.004, 0.2, '#d6d8d9', 0.002);
      saji(g, l * 0.28, 0.926, 0.24);
      vas(g, l / 2 - 0.13, 0.925, -0.24, 0.8, HJ);
    },
    ranjang = (b, x, y, z, ry, w, c = TR, malam = 2) => {
      // kepala di -z
      const g = G(b, x, y, z, ry);
      g.f(0, 0, w + 0.8, 2.7)
        .k('kayu', 0, 0.12, 0, w + 0.1, 0.16, 2.1, KY, 0.02)
        .k('kain', 0, 0.26, 0, w, 0.24, 2.02, PT, 0.07);
      [-1, 1].forEach((s) => [-0.9, 0.9].forEach((q) => g.c('kayu', s * (w / 2 - 0.06), 0, q, 0.03, 0.022, 0.13, KG, 10)));
      g.k('kain', 0, 0.3, 0.32, w + 0.07, 0.25, 1.42, '#e6ddcb', 0.06)
        .k('kain', 0, 0.5, -0.34, w + 0.075, 0.075, 0.26, '#faf7ef', 0.035)
        .k('kain', 0, 0.31, 0.62, w + 0.1, 0.265, 0.5, c, 0.05);
      for (let i = 0; i < (w + 0.06) / 0.05; i++)
        [0.355, 0.885].forEach((q) => g.k('kain', -w / 2 - 0.02 + i * 0.05, 0.569, q, 0.008, 0.007, 0.05, KR, 0.002));
      const n = w > 1.35 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const q = n == 1 ? 0 : (i ? 1 : -1) * w * 0.245;
        g.k('kain', q, 0.52, -0.72, w / n - 0.14, 0.4, 0.17, '#fffdf8', 0.08, -0.62).k(
          'kain',
          q * 0.92,
          0.52,
          -0.56,
          (w / n) * 0.55,
          0.3,
          0.13,
          i ? KN : c,
          0.06,
          -0.6,
          0.06,
        );
      }
      g.k('kain', 0, 0.2, -1.09, w + 0.16, 0.82, 0.09, LN, 0.04);
      for (let i = 1; i < 5; i++)
        g.k('warna', -w / 2 - 0.08 + ((w + 0.16) / 5) * i, 0.24, -1.043, 0.006, 0.74, 0.006, '#b7ab95', 0.002);
      for (let s = 0; s < malam; s++) {
        const q = (s ? -1 : 1) * (w / 2 + 0.32);
        g.f(q, -0.88, 0.75, 0.75)
          .k('kayu', q, 0.12, -0.88, 0.42, 0.34, 0.36, KY, 0.012)
          .k('kayu', q, 0.15, -0.69, 0.38, 0.13, 0.02, KG, 0.006)
          .k('kayu', q, 0.3, -0.69, 0.38, 0.13, 0.02, KG, 0.006)
          .s('logam', q, 0.215, -0.675, 0.012, KW)
          .s('logam', q, 0.365, -0.675, 0.012, KW)
          .c('kayu', q, 0, -0.88, 0.1, 0.1, 0.12, HT, 16);
        lampuM(g, q + 0.05, 0.46, -0.93, s ? KR : HJ);
        s ? tumpuk(g, q - 0.05, 0.46, -0.8, 2) : g.c('kacaG', q - 0.12, 0.46, -0.79, 0.032, 0.027, 0.1, '#fff', 14);
      }
    },
    lemari = (b, x, y, z, ry, w, h = 2.2) => {
      const g = G(b, x, y, z, ry),
        n = Math.round(w / 0.5),
        q = w / n;
      g.f(0, 0, w + 0.3, 0.95).k('kayu', 0, 0, 0, w, h, 0.56, KG, 0.008);
      for (let i = 0; i < n; i++)
        g.k('kayu', -w / 2 + q * (i + 0.5), 0.05, 0.287, q - 0.01, h - 0.08, 0.018, KY, 0.005).k(
          'logam',
          -w / 2 + q * (i + 0.5) + (i % 2 ? -1 : 1) * (q / 2 - 0.05),
          h * 0.42,
          0.305,
          0.012,
          0.3,
          0.016,
          KW,
          0.005,
        );
      g.k('kayu', -w * 0.25, h, 0, 0.4, 0.2, 0.34, '#c9a36c', 0.03);
    },
    permadani = (b, x, y, z, w, d, c = [LN, '#c9b997'], ry = 0) => {
      const g = G(b, x, y, z, ry),
        n = Math.round(w / 0.16);
      for (let i = 0; i < n; i++)
        g.k('kain', -w / 2 + (w / n) * (i + 0.5), 0.004, 0, w / n + 0.001, 0.016, d, c[i % c.length], 0.002);
      for (let i = 0; i < w / 0.05; i++)
        [-1, 1].forEach((s) => g.k('kain', -w / 2 + 0.02 + i * 0.05, 0.004, s * (d / 2 + 0.035), 0.012, 0.006, 0.07, KR, 0.002));
    },
    mejaK = (b, x, y, z, ry, l = 1.3) => {
      const g = G(b, x, y, z, ry);
      g.f(0, 0, l + 0.4, 1.1)
        .k('kayu', 0, 0.71, 0, l, 0.035, 0.62, KY, 0.012)
        .k('kayu', l / 2 - 0.22, 0.36, 0, 0.36, 0.34, 0.54, KG, 0.008);
      [0, 1].forEach((i) =>
        g
          .k('kayu', l / 2 - 0.22, 0.38 + i * 0.165, 0.28, 0.33, 0.145, 0.018, KY, 0.005)
          .k('logam', l / 2 - 0.22, 0.45 + i * 0.165, 0.295, 0.1, 0.01, 0.014, KW, 0.004),
      );
      [
        [-l / 2 + 0.05, -0.26],
        [-l / 2 + 0.05, 0.26],
        [l / 2 - 0.05, -0.26],
        [l / 2 - 0.05, 0.26],
      ].forEach((q) => g.b('logam', [q[0], 0, q[1]], [q[0], 0.71, q[1]], 0.014, HT));
      g.k('logam', -0.08, 0.745, 0.06, 0.34, 0.014, 0.23, '#b9bdbf', 0.006)
        .k('warna', -0.08, 0.76, 0.07, 0.3, 0.003, 0.13, HT, 0.001)
        .k('logam', -0.08, 0.75, -0.085, 0.34, 0.22, 0.01, '#b9bdbf', 0.005, -0.22)
        .k('layar', -0.08, 0.76, -0.076, 0.315, 0.2, 0.006, '#8fc0de', 0.002, -0.22);
      lampuM(g, -l / 2 + 0.2, 0.745, -0.14, TR);
      tumpuk(g, l / 2 - 0.22, 0.745, -0.08, 3);
      g.c('licin', 0.24, 0.745, 0.14, 0.036, 0.03, 0.085, PT, 18).t('licin', 0.28, 0.79, 0.14, 0.022, 0.006, PT, 0);
      g.c('warna', l / 2 - 0.09, 0.745, 0.17, 0.03, 0.03, 0.09, HJ, 14);
      for (let i = 0; i < 4; i++)
        g.b(
          'warna',
          [l / 2 - 0.09, 0.76, 0.17],
          [l / 2 - 0.11 + i * 0.014, 0.92, 0.15 + (i % 2) * 0.04],
          0.004,
          [TR, KN, HT, '#5a6a72'][i],
        );
    },
    kursiK = (b, x, y, z, ry) => {
      const g = G(b, x, y, z, ry);
      g.f(0, 0, 0.8, 0.8);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2;
        g.b('logam', [0, 0.1, 0], [Math.cos(a) * 0.26, 0.055, Math.sin(a) * 0.26], 0.018, HT, 0.012).s(
          'warna',
          Math.cos(a) * 0.26,
          0.03,
          Math.sin(a) * 0.26,
          0.03,
          HT,
        );
      }
      g.c('logam', 0, 0.08, 0, 0.025, 0.025, 0.36, HT, 12)
        .k('kain', 0, 0.43, 0, 0.48, 0.08, 0.46, HJ, 0.035)
        .k('kain', 0, 0.58, -0.23, 0.44, 0.46, 0.07, HJ, 0.033, -0.12)
        .b('logam', [0, 0.45, -0.18], [0, 0.72, -0.26], 0.018, HT);
    },
    rakB = (b, x, y, z, ry, w = 1.1, n = 4) => {
      const g = G(b, x, y, z, ry),
        h = n * 0.36 + 0.06;
      g.f(0, 0, w + 0.2, 0.6);
      [-1, 1].forEach((s) => g.k('kayu', s * (w / 2 - 0.015), 0, 0, 0.03, h, 0.28, KY, 0.005));
      for (let i = 0; i <= n; i++) g.k('kayu', 0, 0.04 + i * 0.36, 0, w - 0.02, 0.028, 0.28, KY, 0.004);
      g.k('kayu', 0, 0.04, -0.13, w - 0.02, h - 0.06, 0.012, KG, 0.002);
      for (let i = 0; i < n; i++) {
        const y0 = 0.07 + i * 0.36,
          e = i % 2;
        buku(g, e ? -w / 2 + 0.05 : -0.05, y0, 0, w * 0.46);
        const q = e ? w * 0.26 : -w * 0.28;
        i == 2
          ? tumpuk(g, q, y0, 0, 4)
          : i == 1
            ? g.k('kain', q, y0, 0, 0.32, 0.22, 0.24, '#c9a36c', 0.04)
            : vas(g, q, y0, 0, 0.95, [KR, TR, HJ, KN][i]);
      }
    },
    kamarMandi = (b, x0, x1, y, z0, z1, bak) => {
      // dinding ubin setinggi pinggang ikut dipotong bersama temboknya
      b.k('ubin', x0, x1, y - 0.012, y + 0.004, z0, z1, '#d5ddd6', 0.01);
      b.k('ubin', x0, x0 + 0.015, y, y + 2.1, z0, z1, '#9fb5a6', 0.01).k(
        'ubin',
        x0,
        x1,
        y,
        y + 2.1,
        z0,
        z0 + 0.015,
        '#9fb5a6',
        0.01,
      );
      const w = x1 - x0,
        d = z1 - z0;
      if (bak) {
        const g = G(b, x0 + 0.48, y, z0 + 1.0);
        g.f(0, 0, 1.2, 2.1)
          .k('licin', 0, 0, 0, 0.78, 0.55, 1.62, '#ffffff', 0.16)
          .k('licin', 0, 0.542, 0, 0.62, 0.012, 1.44, '#e9eeec', 0.006)
          .k('air', 0, 0.551, 0, 0.58, 0.006, 1.4, '#bfe3ea', 0.003)
          .b('logam', [0, 0.5, -0.86], [0, 0.82, -0.86], 0.016, KW)
          .b('logam', [0, 0.82, -0.86], [0, 0.8, -0.66], 0.014, KW)
          .k('kayu', 0, 0.56, 0.22, 0.86, 0.022, 0.15, KY, 0.006)
          .c('warna', -0.15, 0.582, 0.22, 0.03, 0.03, 0.07, KR, 14)
          .c('licin', 0.12, 0.582, 0.22, 0.03, 0.026, 0.08, TR, 14);
      }
      // wastafel di sisi z1, muka ke -z
      const wx = bak ? x0 + 0.72 : x0 + w - 0.55,
        g = G(b, wx, y, z1 - 0.26, PI);
      g.f(0, 0, 1.3, 0.8)
        .k('kayu', 0, 0.28, 0, 0.92, 0.46, 0.44, KY, 0.01)
        .k('kayu', -0.23, 0.31, 0.224, 0.44, 0.4, 0.016, KG, 0.005)
        .k('kayu', 0.23, 0.31, 0.224, 0.44, 0.4, 0.016, KG, 0.005)
        .k('teraso', 0, 0.74, 0, 0.96, 0.03, 0.47, '#fff', 0.006)
        .l(
          'licin',
          0,
          0.77,
          0.02,
          [
            [0, 0],
            [0.1, 0],
            [0.19, 0.1],
            [0.18, 0.102],
            [0.09, 0.016],
            [0, 0.016],
          ],
          '#fff',
        )
        .b('logam', [0, 0.77, -0.17], [0, 1.0, -0.17], 0.012, KW)
        .b('logam', [0, 1.0, -0.17], [0, 0.98, -0.05], 0.011, KW)
        .c('licin', 0.33, 0.77, 0.03, 0.03, 0.03, 0.12, HJ, 14)
        .c('licin', -0.33, 0.77, 0.03, 0.028, 0.026, 0.09, KR, 14);
      g.b('kain', [-0.36, 0.81, 0.03], [-0.34, 0.92, 0.02], 0.004, TR)
        .at.c('logam', 0, 1.55, -0.225, 0.34, 0.34, 0.02, KW, 40, PI / 2)
        .c('cermin', 0, 1.55, -0.212, 0.32, 0.32, 0.012, '#dfe9ec', 40, PI / 2);
      // kloset
      const h = G(b, bak ? x1 - 0.36 : x0 + w * 0.45, y, bak ? z0 + 0.42 : z0 + 0.36);
      h.f(0, 0.05, 0.7, 0.95)
        .k('licin', 0, 0, 0.05, 0.27, 0.36, 0.46, '#fff', 0.09)
        .k('licin', 0, 0.35, 0.08, 0.37, 0.05, 0.47, '#fff', 0.024)
        .k('licin', 0, 0.36, -0.22, 0.38, 0.4, 0.17, '#fff', 0.04)
        .c('logam', 0, 0.76, -0.22, 0.03, 0.03, 0.01, KW, 16);
      // pancuran berdinding kaca
      const s = bak ? [x1 - 0.95, x1, z1 - 0.95, z1] : [x0 + 0.02, x0 + 0.92, z0 + 0.02, z1 - 0.02];
      b.k('ubin', s[0], s[1], y + 0.004, y + 0.03, s[2], s[3], '#8fa698', 0.01);
      bak
        ? b
            .k('kaca', s[0], s[0] + 0.012, y + 0.03, y + 2.0, s[2], s[3])
            .k('kaca', s[0], s[1], y + 0.03, y + 2.0, s[2], s[2] + 0.012)
        : b.k('kaca', s[1], s[1] + 0.012, y + 0.03, y + 2.0, s[2], s[3]);
      G(b, (s[0] + s[1]) / 2, y, (s[2] + s[3]) / 2)
        .c('logam', 0, 0.031, 0, 0.05, 0.05, 0.004, KW, 18)
        .at.c('logam', 0, 2.0, 0, 0.12, 0.12, 0.015, KW, 28)
        .c('logam', 0, 2.01, 0, 0.012, 0.012, 0.5, KW, 8);
      const e = G(b, bak ? x0 + 1.15 : x0 + w - 1.35, y, bak ? z0 + 1.7 : (z0 + z1) / 2 + 0.05);
      e.k('kain', 0, 0.002, 0, 0.7, 0.025, 0.45, KR, 0.01);
      if (bak) {
        const q = G(b, x0 + 1.12, y, z0 + 0.3);
        q.f(0, 0, 0.6, 0.6)
          .l(
            'kayu',
            0,
            0,
            0,
            [
              [0, 0],
              [0.14, 0],
              [0.18, 0.18],
              [0.16, 0.36],
              [0.15, 0.36],
              [0.16, 0.18],
            ],
            '#c9a36c',
          )
          .k('kain', 0, 0.3, 0, 0.24, 0.1, 0.2, PT, 0.04);
      }
    },
    dindingD = (b, x0, x1, y0, y1, z0, z1) => b.k('cat', x0, x1, y0, y1, z0, z1),
    pintu = (b, x0, x1, y, z0, z1) => {
      const s = x1 - x0 < z1 - z0;
      b.k('kusen', x0 - (s ? 0 : 0.05), x1 + (s ? 0 : 0.05), y, y + 2.2, z0 - (s ? 0.05 : 0), z1 + (s ? 0.05 : 0));
      s ? b.k('kisi', x0 - 0.012, x1 + 0.012, y, y + 2.14, z0, z1) : b.k('kisi', x0, x1, y, y + 2.14, z0 - 0.012, z1 + 0.012);
      G(b, s ? (x0 + x1) / 2 : x1 - 0.08, y, s ? z1 - 0.08 : (z0 + z1) / 2).k(
        'logam',
        0,
        0.98,
        0,
        s ? x1 - x0 + 0.13 : 0.1,
        0.02,
        s ? 0.1 : z1 - z0 + 0.13,
        KW,
        0.008,
      );
    };

  /* ---- ukuran ---- */
  const w = t.w,
    x0 = -w / 2,
    x1 = w / 2,
    d = t.lt > 1,
    xg = x0 + (t.mobil > 1 ? 4.6 : 2.9),
    zb = -4.4,
    zf = 3.4,
    HL = 3.2,
    F = 0.17,
    xd = x1 - 0.18,
    RG = [];
  const ruang = (k, n, lt, a, b, c, e, ya = 0.45, pi = 0.86, kj = 1) =>
    RG.push({
      k,
      n,
      lt,
      u: `${(b - a).toFixed(1).replace('.', ',')} x ${(e - c).toFixed(1).replace('.', ',')} m`,
      x: (a + b) / 2,
      z: (c + e) / 2,
      y: (lt > 1 ? HL + 0.26 : F) + 0.45,
      j: Math.max(b - a, (e - c) * 1.1) * 1.55 * kj + 3.1,
      ya,
      pi,
    });
  /* ================= lantai satu ================= */
  let b = L.l1;
  b.k('teraso', xg, x1 - 0.1, 0.15, F, zb, zf, '#ffffff', 0).k('lantai', x0 + 0.1, xg, 0.15, F, zb, -1.5, '#d8b58a', 0);
  // kamar bawah dan kamar mandinya
  dindingD(b, xg - 0.05, xg + 0.05, 0.15, HL, zb, -0.3);
  dindingD(b, x0, xg, 0.15, HL, -1.52, -1.42);
  pintu(b, xg - 0.06, xg + 0.06, F, -2.2, -1.6);
  pintu(b, xg - 0.06, xg + 0.06, F, -1.22, -0.56);
  kamarMandi(b, x0 + 0.16, xg - 0.05, F, -1.42, -0.37, false);
  const lb = xg - x0,
    bz = (zb + 0.14 - 1.52) / 2;
  if (lb > 4) {
    ranjang(b, x0 + 1.36, F, bz + 0.02, PI / 2, 1.5, HJ, 0);
    lemari(b, xg - 1.25, F, zb + 0.46, 0, 1.6);
    mejaK(b, xg - 1.2, F, -1.86, PI, 1.2);
    kursiK(b, xg - 1.2, F, -2.5, 0.2);
  } else {
    ranjang(b, x0 + 1.32, F, bz + 0.3, PI / 2, 1.2, HJ, 0);
    const g = G(b, x0 + 0.42, F, zb + 0.4);
    g.f(0, 0, 0.7, 0.7).k('kayu', 0, 0, 0, 0.4, 0.42, 0.36, KY, 0.012);
    lampuM(g, 0, 0.42, 0, TR);
    lemari(b, xg - 0.78, F, zb + 0.46, 0, 1.0, 1.9);
  }
  tirai(b, x0 + 0.2, x0 + 0.75, 0.75, 2.6, zb + 0.24);
  tirai(b, xg - 0.85, xg - 0.35, 0.75, 2.6, zb + 0.24);
  lukisan(G(b, x0 + 0.16, F, bz + 0.2, PI / 2), 0, 1.45, 0.02, 0.9, 0.6, 1);
  ruang('tamu', d ? 'Kamar tamu' : 'Kamar utama', 1, x0, xg, zb, -1.5, 0.25);
  // ruang keluarga
  const cz = d ? 1.55 : 1.75,
    sx = xd - 0.56;
  permadani(b, sx - 1.15, F, cz, Math.min(2.6, xd - xg - 1.9), 2.7);
  sofa(b, sx, F, cz, -PI / 2, 2.5);
  {
    const g = G(b, sx - 1.32, F, cz);
    g.f(0, 0, 1.4, 1.4).c('kayu', 0, 0.33, 0, 0.5, 0.49, 0.045, KY, 40).c('kayu', 0, 0, 0, 0.18, 0.27, 0.33, KY, 28);
    tumpuk(g, -0.12, 0.375, 0.1, 3);
    g.k('kayu', 0.14, 0.375, -0.16, 0.3, 0.014, 0.2, KG, 0.006)
      .c('licin', 0.08, 0.389, -0.16, 0.035, 0.03, 0.07, PT, 18)
      .c('licin', 0.2, 0.389, -0.16, 0.035, 0.03, 0.07, PT, 18);
    vas(g, 0.18, 0.375, 0.17, 0.6, TR);
    daunH(b, sx - 1.14, F + 0.5, cz + 0.17, 0.2, 7, 0.22, 1.4);
    g.f(0.42, 0.62, 0.8, 0.8)
      .c('teraso', 0.42, 0.24, 0.62, 0.27, 0.27, 0.035, '#fff', 32)
      .c('licin', 0.42, 0, 0.62, 0.07, 0.12, 0.24, PT, 24);
  }
  // kursi malas dari anyaman
  {
    const g = G(b, sx - 1.55, F, cz - 1.42, 0.35);
    g.f(0, 0, 1.0, 1.0)
      .k('kain', 0, 0.3, 0.02, 0.56, 0.12, 0.54, KR, 0.05)
      .k('kain', 0, 0.44, -0.23, 0.5, 0.36, 0.11, TR, 0.05, -0.25);
    [-1, 1].forEach((s) =>
      g
        .b('kayu', [s * 0.3, 0, 0.27], [s * 0.3, 0.56, 0.24], 0.018, KY)
        .b('kayu', [s * 0.3, 0, -0.32], [s * 0.3, 0.84, -0.3], 0.018, KY)
        .b('kayu', [s * 0.3, 0.56, 0.28], [s * 0.3, 0.58, -0.32], 0.02, KY)
        .b('kayu', [s * 0.3, 0.28, 0.27], [s * 0.3, 0.28, -0.3], 0.014, KY),
    );
    for (let i = 0; i < 9; i++) g.b('kayu', [-0.28 + i * 0.07, 0.3, -0.29], [-0.28 + i * 0.07, 0.84, -0.32], 0.007, '#c9a36c');
    g.b('kayu', [-0.32, 0.84, -0.31], [0.32, 0.84, -0.31], 0.018, KY);
  }
  lampuL(b, xd - 0.3, F, cz - 1.55);
  {
    const g = G(b, xd - 0.3, F, cz + 1.52);
    g.f(0, 0, 0.7, 0.7).c('kayu', 0, 0.46, 0, 0.22, 0.22, 0.03, KG, 30).c('logam', 0, 0, 0, 0.016, 0.1, 0.46, HT, 16);
    lampuM(g, 0, 0.49, 0, HJ);
  }
  // dinding tv: kisi kayu yang menutup tangga
  {
    const tx = d ? xg + 1.16 : xg + 0.06,
      z0 = cz - 1.15,
      z1 = cz + 0.95;
    if (d) for (let z = z0; z < z1; z += 0.085) b.k('kisi', tx - 0.05, tx, F, 2.75, z, z + 0.045);
    const g = G(b, tx + 0.2, F, cz - 0.1, PI / 2);
    g.f(0, 0, 2.1, 0.8).k('kayu', 0, 0.1, 0, 1.8, 0.34, 0.38, KY, 0.012);
    for (let i = 0; i < 4; i++)
      g.k('kayu', -0.675 + i * 0.45, 0.12, 0.195, 0.43, 0.3, 0.016, KG, 0.005).s(
        'logam',
        -0.675 + i * 0.45 + (i % 2 ? -0.17 : 0.17),
        0.3,
        0.21,
        0.012,
        KW,
      );
    [-0.7, 0.7].forEach((q) => g.k('kayu', q, 0, 0, 0.05, 0.1, 0.3, HT, 0.01));
    g.k('warna', 0, 0.44, -0.02, 0.44, 0.02, 0.2, HT, 0.006)
      .k('warna', 0, 0.45, -0.03, 0.05, 0.1, 0.03, HT, 0.004)
      .k('warna', 0, 0.53, -0.03, 1.25, 0.72, 0.035, HT, 0.01)
      .k('layar', 0, 0.545, -0.011, 1.21, 0.68, 0.006, '#3d5d6e', 0.002)
      .k('warna', 0, 0.44, 0.1, 0.75, 0.05, 0.07, HT, 0.02);
    vas(g, 0.77, 0.44, 0.02, 0.9, KR);
    tumpuk(g, -0.76, 0.44, 0.04, 3);
  }
  [0.75, 2.15].forEach((z, i) => lukisan(G(b, xd, F, z, -PI / 2), 0, 1.4, 0.02, 0.62, 0.84, i));
  tirai(b, xd - 0.62, xd - 0.05, F, 2.68, zf - 0.28);
  tirai(b, xg + 1.62, xg + 2.0, F, 2.68, zf - 0.28);
  pot(b, xd - 0.42, F, zf - 0.55, 0.19, 0.38, TR, 0.85, 13, 0.26, 1.15);
  ruang('keluarga', 'Ruang keluarga', 1, xg + (d ? 1.1 : 0), xd, cz - 1.5, zf, -0.5);
  if (d) {
    // tangga: mulai dekat pintu, sampai di lorong atas
    for (let i = 0; i < 13; i++) {
      b.k(
        'lantai',
        xg + 0.08,
        xg + 1.06,
        F + i * 0.233 + 0.18,
        F + i * 0.233 + 0.225,
        2.5 - i * 0.225 - 0.25,
        2.5 - i * 0.225,
        '#c39a68',
        0.02,
      );
      if (i % 3 == 0) G(b, xg + 1.02, F + i * 0.233 + 0.2, 2.38 - i * 0.225).c('logam', 0, 0, 0, 0.01, 0.01, 0.85, HT, 8);
    }
    G(b, xg + 0.98, F, 1.0).g('kusen', new T.BoxGeometry(0.05, 0.16, 3.9), m4(0, 1.5, 0, 0, 1, Math.atan(0.233 / 0.225)), '#fff');
    dapur(b, xg + 0.06, F, zb + 0.2 + 1.0, PI / 2, 2.0);
    pulau(b, xg + 1.62, F, zb + 1.32, PI / 2, 1.75);
    ruang('dapur', 'Dapur', 1, xg, xg + 2.8, zb, -2.1, 0.6);
    mejaM(b, xd - 1.12, F, -1.45, PI / 2, t.w > 9 ? 2.2 : 1.75);
    ruang('makan', 'Ruang makan', 1, xg + 1.3, xd, -2.7, -0.1, -0.35);
    pot(b, xd - 0.35, F, zb + 0.5, 0.2, 0.4, KR, 0.95, 14, 0.22, 1.3);
  } else {
    dindingD(b, xg, xd, 0.15, HL, -2.32, -2.22);
    pintu(b, xg + 0.25, xg + 0.95, F, -2.34, -2.2);
    b.k('lantai', xg + 0.05, xd, F, F + 0.004, zb + 0.14, -2.32, '#d8b58a', 0);
    ranjang(b, xd - 1.2, F, (zb - 2.3) / 2 + 0.05, -PI / 2, 1.2, KN, 0);
    mejaK(b, xg + 0.85, F, zb + 0.5, 0, 1.15);
    kursiK(b, xg + 0.8, F, zb + 1.12, PI - 0.3);
    lukisan(G(b, xd, F, -3.3, -PI / 2), 0, 1.45, 0.02, 0.8, 0.55, 2);
    ruang('anak', 'Kamar anak', 1, xg, xd, zb, -2.3, 0.3);
    dapur(b, (xg + 1.15 + xd) / 2, F, -2.2, 0, xd - xg - 1.2);
    ruang('dapur', 'Dapur dan ruang makan', 1, xg, xd, -2.2, 0.35, 0.35);
    {
      const g = G(b, xd - 1.1, F, -0.62);
      g.f(0, 0, 1.5, 1.5).c('kayu', 0, 0.7, 0, 0.5, 0.49, 0.04, KY, 40).c('kayu', 0, 0, 0, 0.06, 0.24, 0.7, KG, 24);
      [0, 2.1, 4.2].forEach((a) => {
        saji(g, Math.sin(a) * 0.3, 0.741, Math.cos(a) * 0.3, a);
        kursi(b, xd - 1.1 + Math.sin(a) * 0.68, F, -0.62 + Math.cos(a) * 0.68, a + PI);
      });
      vas(g, 0, 0.741, 0, 0.8, HJ);
      daunH(b, xd - 1.1, F + 0.92, -0.62, 0.24, 8, 0.2, 1.4);
    }
  }
  // garasi
  {
    const mobil = (x, c) => {
      const g = G(b, x, 0.15, 2.15);
      g.f(0, 0, 2.5, 5.0)
        .k('licin', 0, 0.24, 0, 1.76, 0.5, 4.1, c, 0.17)
        .k('licin', 0, 0.62, -0.18, 1.62, 0.2, 2.9, c, 0.09)
        .k('gelap', 0, 0.76, -0.28, 1.46, 0.5, 2.25, '#1a2024', 0.2)
        .k('licin', 0, 1.23, -0.3, 1.3, 0.05, 1.6, c, 0.025)
        .k('warna', 0, 0.3, 2.02, 1.2, 0.18, 0.06, HT, 0.03)
        .k('warna', 0, 0.5, 2.052, 0.4, 0.09, 0.02, '#f6f6f2', 0.005);
      [-1, 1].forEach((s) => {
        g.k('nyala', s * 0.66, 0.55, 1.98, 0.34, 0.1, 0.12, '#fff', 0.04)
          .k('warna', s * 0.66, 0.58, -2.0, 0.32, 0.1, 0.1, '#a3261d', 0.04)
          .k('licin', s * 0.95, 0.84, 0.62, 0.17, 0.12, 0.09, c, 0.04)
          .k('logam', s * 0.885, 0.63, 0.1, 0.012, 0.022, 0.16, '#d6d8d9', 0.006)
          .k('logam', s * 0.885, 0.63, -0.8, 0.012, 0.022, 0.16, '#d6d8d9', 0.006)
          .k('warna', s * 0.882, 0.3, -0.35, 0.006, 0.44, 0.008, '#8f9596', 0.001);
        [-1.25, 1.28].forEach((z) =>
          g
            .c('warna', s * 0.79, 0, z, 0.33, 0.33, 0.21, '#1b1c1e', 30, 0, PI / 2)
            .c('logam', s * 0.86, 0.12, z, 0.2, 0.2, 0.1, '#c9cccd', 24, 0, PI / 2)
            .c('warna', s * 0.915, 0.27, z, 0.05, 0.05, 0.012, HT, 12, 0, PI / 2),
        );
      });
    };
    mobil(x0 + (t.mobil > 1 ? 1.3 : 1.42), '#e9ebea');
    if (t.mobil > 1) mobil(x0 + 3.3, '#2f5d4b');
    // rak perkakas dan sepeda
    const g = G(b, xg - 0.24, 0.15, 0.35, -PI / 2);
    g.k('logam', 0, 0, 0, 0.9, 1.1, 0.3, '#6a7074', 0.01);
    [0.28, 0.62, 0.96].forEach((y, i) =>
      g
        .k('kayu', 0, y, 0.02, 0.94, 0.03, 0.34, KY, 0.004)
        .k('warna', -0.25, y + 0.03, 0.02, 0.3, 0.2, 0.24, [TR, KN, HJ][i], 0.02)
        .k('warna', 0.2, y + 0.03, 0.02, 0.26, 0.15, 0.24, KR, 0.02),
    );
    if (t.mobil < 2) {
      const s = G(b, x0 + 0.3, 0.15, 1.0, 0);
      [-0.5, 0.5].forEach((z) =>
        s.t('warna', 0, 0.33, z, 0.31, 0.018, HT, 0, PI / 2).t('logam', 0, 0.33, z, 0.27, 0.006, '#c9cccd', 0, PI / 2),
      );
      [
        [
          [0, 0.33, -0.5],
          [0, 0.8, -0.24],
        ],
        [
          [0, 0.8, -0.24],
          [0, 0.84, 0.34],
        ],
        [
          [0, 0.36, 0],
          [0, 0.88, -0.27],
        ],
        [
          [0, 0.36, 0],
          [0, 0.8, 0.34],
        ],
        [
          [0, 0.33, 0.5],
          [0, 0.98, 0.31],
        ],
        [
          [0, 0.33, -0.5],
          [0, 0.36, 0],
        ],
      ].forEach((q) => s.b('warna', q[0], q[1], 0.016, TR));
      s.k('warna', 0, 0.88, -0.29, 0.13, 0.05, 0.25, HT, 0.02).b('warna', [-0.24, 0.98, 0.33], [0.24, 0.98, 0.33], 0.012, HT);
    }
  }
  ruang('garasi', 'Garasi', 1, x0, xg, -0.3, 4.4, 0.35, 0.8, 0.82);
  // teras belakang
  {
    const cx = xg + (x1 - xg) * 0.55;
    [-0.62, 0.62].forEach((q) => {
      const g = G(b, cx + q, 0.14, -5.1, PI + q * 0.3);
      g.f(0, 0, 0.9, 0.9)
        .k('kain', 0, 0.32, 0.02, 0.54, 0.1, 0.52, KR, 0.04)
        .k('kain', 0, 0.42, -0.24, 0.52, 0.4, 0.1, KR, 0.045, -0.2);
      [-1, 1].forEach((s) =>
        g
          .b('kayu', [s * 0.29, 0, 0.26], [s * 0.29, 0.55, 0.26], 0.018, KG)
          .b('kayu', [s * 0.29, 0, -0.28], [s * 0.29, 0.8, -0.32], 0.018, KG)
          .b('kayu', [s * 0.29, 0.55, 0.28], [s * 0.29, 0.55, -0.3], 0.02, KG),
      );
    });
    const g = G(b, cx, 0.14, -5.12);
    g.f(0, 0, 0.8, 0.8)
      .c('kayu', 0, 0.42, 0, 0.24, 0.24, 0.03, KY, 28)
      .c('logam', 0, 0, 0, 0.015, 0.12, 0.42, HT, 16)
      .c('kacaG', 0.07, 0.45, 0.05, 0.032, 0.027, 0.11, '#fff', 14);
    vas(g, -0.06, 0.45, -0.04, 0.6, TR);
    pot(b, xg + 0.35, 0.14, -5.35, 0.18, 0.34, TR, 0.8, 12, 0.24);
    pot(b, x1 - 0.55, 0.14, -5.3, 0.21, 0.3, KR, 0.7, 16, 0.13, 1.4);
  }
  ruang('teras', 'Teras belakang', 1, xg, x1, -7.2, zb, 2.7, 0.62, 0.9);

  /* ================= lantai dua ================= */
  if (d) {
    b = L.l2;
    const y = HL + 0.26,
      xs = xg + (t.mobil > 1 ? 0.2 : 1.35),
      xk = xg + 1.22,
      H = HL * 2,
      zd = 4.75,
      sel = -0.2;
    // dinding dalam
    dindingD(b, x0, xg, y - 0.02, H - 0.1, -0.25, -0.15);
    dindingD(b, xg - 0.05, xg + 0.05, y - 0.02, H - 0.1, sel, zd - 0.98);
    dindingD(b, xk - 0.05, xk + 0.05, y - 0.02, H - 0.1, zb + 0.14, -1.1);
    dindingD(b, xk - 0.05, xd, y - 0.02, H - 0.1, -0.25, -0.15);
    pintu(b, xk - 0.06, xk + 0.06, y, -1.95, -1.2);
    // pagar tangga
    b.k('kaca', xk - 0.012, xk + 0.004, y, y + 0.95, -0.15, 3.1).k('kusen', xk - 0.03, xk + 0.02, y + 0.95, y + 1.0, -0.15, 3.1);
    // kamar depan kiri: satu kamar, atau dua di tipe yang lebar
    const kamarA = (a, e, c, k, n) => {
      ranjang(b, a + (e - a) * 0.42, y, 1.0, 0, e - a > 2.6 ? 1.4 : 1.1, c, 1);
      permadani(b, a + (e - a) * 0.5, y, 2.65, Math.min(1.7, e - a - 0.5), 1.1, [c, KR]);
      rakB(b, a + 0.2, y, 2.9, PI / 2, 0.95, 3);
      lukisan(G(b, (a + e) / 2 - 0.2, y, -0.15), 0, 1.45, 0.02, 0.85, 0.55, k == 'anak' ? 1 : 2);
      const g = G(b, e - 0.5, y, 3.1);
      g.f(0, 0, 0.8, 0.8).k('kain', 0, 0, 0, 0.56, 0.36, 0.56, c == KN ? HJ : KN, 0.16);
      pintu(b, e - 0.95, e - 0.2, y, -0.27, -0.13);
      tirai(b, a + 0.22, a + 0.7, y, H - 0.1, zd - 1.15);
      tirai(b, e - 0.6, e - 0.12, y, H - 0.1, zd - 1.15);
      ruang(k, n, 2, a, e, sel, zd - 0.95, 0.4);
    };
    if (lb > 4) {
      const m = (x0 + xg) / 2 + 0.05;
      dindingD(b, m - 0.05, m + 0.05, y - 0.02, H - 0.1, -0.15, zd - 0.98);
      kamarA(x0 + 0.16, m - 0.05, KN, 'anak', 'Kamar anak');
      kamarA(m + 0.05, xg - 0.05, HJ, 'anak2', 'Kamar kedua');
    } else kamarA(x0 + 0.16, xg - 0.05, KN, 'anak', 'Kamar anak');
    // kamar utama
    const mw = xd - xk;
    b.k('lantai', xk, xd, y - 0.004, y + 0.003, zb + 0.14, -0.25, '#caa274', 0);
    permadani(b, xd - 1.35, y, -2.35, 2.2, 2.5, [KR, '#e2d8c4']);
    ranjang(b, xd - 1.18, y, -2.35, -PI / 2, 1.65, TR, 2);
    lemari(b, xk + 0.36, y, -3.2, PI / 2, 1.5);
    lukisan(G(b, xd, y, -2.35, -PI / 2), 0, 1.5, 0.02, 1.1, 0.7, 0);
    if (mw > 3.8) {
      mejaK(b, xk + 1.7, y, -0.6, PI, 1.2);
    }
    tirai(b, xk + 0.15, xk + 0.6, y, H - 0.45, zb + 0.28);
    tirai(b, xd - 0.6, xd - 0.05, y, H - 0.45, zb + 0.28);
    pot(b, xd - 0.35, y, -0.62, 0.18, 0.34, KR, 0.8, 13, 0.24, 1.2);
    ruang('utama', 'Kamar utama', 2, xk, xd, zb, -0.25, 0.4);
    // kamar mandi
    kamarMandi(b, x0 + 0.16, x0 + 2.05, y, zb + 0.14, -0.27, true);
    dindingD(b, x0 + 2.05, x0 + 2.15, y - 0.02, H - 0.1, zb + 0.14, -0.25);
    pintu(b, x0 + 2.04, x0 + 2.16, y, -2.9, -2.2);
    ruang('mandi', 'Kamar mandi', 2, x0, x0 + 2.1, zb, -0.25, 0.7, 0.92);
    if (lb > 4) {
      kamarMandi(b, x0 + 2.15, x0 + 4.1, y, zb + 0.14, -0.27, true);
      dindingD(b, x0 + 4.1, x0 + 4.2, y - 0.02, H - 0.1, zb + 0.14, -0.25);
      pintu(b, x0 + 4.09, x0 + 4.21, y, -2.9, -2.2);
    } else {
      const g = G(b, xk - 0.3, y, -3.1, -PI / 2);
      g.f(0, 0, 1.4, 0.8).k('kayu', 0, 0, 0, 1.3, 0.82, 0.42, KY, 0.012);
      for (let i = 0; i < 3; i++) g.k('kayu', -0.43 + i * 0.43, 0.06, 0.215, 0.41, 0.72, 0.016, KG, 0.005);
      vas(g, -0.4, 0.82, 0, 1, HJ);
      tumpuk(g, 0.1, 0.82, 0, 3);
      lampuM(g, 0.45, 0.82, 0, KR);
    }
    // ruang kerja di balkon
    const kx = (xk + xd) / 2 + 0.05;
    permadani(b, kx, y, 1.5, Math.min(2.4, xd - xk - 0.4), 1.7, [HJ, '#527a5d']);
    mejaK(b, kx - 0.1, y, 0.35, 0, 1.4);
    kursiK(b, kx - 0.15, y, 1.05, PI + 0.3);
    rakB(b, xd - 0.18, y, 1.35, -PI / 2, 1.2, 4);
    {
      const g = G(b, xk + 0.62, y, 2.35, 2.2);
      g.f(0, 0, 1.0, 1.0)
        .k('kain', 0, 0.2, 0.03, 0.66, 0.2, 0.62, LN, 0.08)
        .k('kain', 0, 0.34, -0.25, 0.64, 0.46, 0.18, LN, 0.08, -0.18);
      [-1, 1].forEach((s) => {
        g.k('kain', s * 0.35, 0.22, 0, 0.13, 0.34, 0.6, LN, 0.06);
        [-0.24, 0.24].forEach((z) => g.c('kayu', s * 0.28, 0, z, 0.02, 0.014, 0.21, KG, 10));
      });
      g.k('kain', 0, 0.42, -0.08, 0.36, 0.32, 0.12, KN, 0.055, -0.3);
    }
    lampuL(b, xk + 0.35, y, 2.95);
    lukisan(G(b, kx - 0.1, y, -0.15), 0, 1.4, 0.02, 0.95, 0.6, 1);
    pot(b, xd - 0.4, y, 2.75, 0.19, 0.36, TR, 0.85, 14, 0.22, 1.2);
    ruang('kerja', 'Ruang kerja', 2, xk, xd, sel, 3.2, -0.45);
    // balkon
    {
      const g = G(b, xs + 0.75, y, 3.95, 0.2);
      g.f(0, 0, 0.8, 0.8)
        .k('kain', 0, 0.36, 0, 0.48, 0.08, 0.46, KR, 0.035)
        .k('kain', 0, 0.46, -0.21, 0.46, 0.34, 0.08, KR, 0.035, -0.18);
      [-1, 1].forEach((s) =>
        g
          .b('logam', [s * 0.23, 0, 0.21], [s * 0.23, 0.55, 0.19], 0.012, HT)
          .b('logam', [s * 0.23, 0, -0.24], [s * 0.23, 0.78, -0.28], 0.012, HT),
      );
      const h = G(b, xs + 1.35, y, 3.85);
      h.c('kayu', 0, 0.44, 0, 0.2, 0.2, 0.025, KY, 26)
        .c('logam', 0, 0, 0, 0.012, 0.1, 0.44, HT, 14)
        .c('licin', 0.04, 0.465, 0.03, 0.034, 0.03, 0.075, PT, 16);
    }
  }
  return RG;
};

/* Maket cluster: 23 rumah, taman, pohon, dan satu rumah rinci yang bisa dibongkar dan dibuka per lantai.
   Satuan meter. Timur = +x, utara = -z. Muka rumah menghadap +z di koordinat lokalnya. */
const Maket = (cv, kecil) => {
  const T = THREE,
    r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }),
    sc = new T.Scene(),
    c = new T.PerspectiveCamera(30, 1, 2, 1600),
    uT = { value: 0 };
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  bayanganRingan(T);
  r.toneMapping = T.ACESFilmicToneMapping;
  let sd = 11;
  const rn = () => ((sd = (sd * 16807) % 2147483647), sd / 2147483647),
    ra = (a, b) => a + (b - a) * rn();

  /* ---- bahan ---- */
  const S = (o) => new T.MeshStandardMaterial({ roughness: 0.82, ...o }),
    BH = () => ({
      cat: S({ color: '#f1efe9' }),
      bata: S({ color: '#a8603f', roughness: 0.92 }),
      kisi: S({ color: '#a8683a', roughness: 0.6 }),
      atap: S({ color: '#3a3d42', roughness: 0.7 }),
      kusen: S({ color: '#1d1f22', roughness: 0.5 }),
      warna: S({ vertexColors: true }),
      kaca: new T.MeshPhysicalMaterial({
        color: '#bcd6dc',
        roughness: 0.05,
        metalness: 0.1,
        transparent: true,
        opacity: 0.34,
        envMapIntensity: 1.6,
        side: T.DoubleSide,
        depthWrite: false,
      }),
      nyala: new T.MeshStandardMaterial({ color: '#fff2d8', emissive: '#ffb765', emissiveIntensity: 0, roughness: 1 }),
      daun: S({ vertexColors: true, roughness: 0.95 }),
    }),
    M = BH(),
    MD = BH(); // MD khusus rumah rinci supaya warna fasadnya bisa diganti
  const goyang = (m) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = uT;
      s.vertexShader =
        'uniform float uT;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
      vec3 ip=vec3(0.);
      #ifdef USE_INSTANCING
      ip=instanceMatrix[3].xyz;
      #endif
      float ay=max(0.,position.y-1.)*.022;transformed.x+=sin(uT*1.3+ip.x*.3+position.y*.8)*ay;transformed.z+=cos(uT*1.1+ip.z*.4+position.x)*ay;`,
        );
    };
  };
  goyang(M.daun);
  goyang(MD.daun);
  M.daun.side = T.DoubleSide;
  MD.daun.side = T.DoubleSide;
  /* tekstur digambar di sini, semuanya nyaris putih supaya warnanya tetap dari titik warna */
  const kv = (n, f, rep = 1, srgb = 1) => {
      const k = document.createElement('canvas');
      k.width = k.height = n;
      f(k.getContext('2d'), n);
      const t = new T.CanvasTexture(k);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.setScalar(rep);
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = r.capabilities.getMaxAnisotropy();
      return t;
    },
    abu = (v, a = 1) => `rgba(${v},${v},${v},${a})`,
    serat = (x, X, Y, w, h, n, tegak) => {
      for (let i = 0; i < n; i++) {
        const q = rn();
        x.fillStyle = q > 0.5 ? abu(255, rn() * 0.16) : `rgba(60,30,10,${rn() * 0.13})`;
        tegak
          ? x.fillRect(X + rn() * w, Y + rn() * h * 0.7, 0.6 + rn() * 1.6, h * (0.15 + rn() * 0.6))
          : x.fillRect(X + rn() * w * 0.7, Y + rn() * h, w * (0.15 + rn() * 0.6), 0.6 + rn() * 1.6);
      }
    };
  const TX = {
    lantai: kv(
      1024,
      (x, n) => {
        const b = n / 8;
        for (let i = 0; i < 8; i++) {
          const g = (i * 397) % n;
          for (let j = 0; j < 2; j++)
            for (const o of [0, -n]) {
              const Y = g + (j * n) / 2 + o,
                v = 205 + ((i * 53 + j * 31) % 9) * 5.5;
              x.fillStyle = abu(v | 0);
              x.fillRect(i * b, Y, b, n / 2);
              x.save();
              x.beginPath();
              x.rect(i * b, Y, b, n / 2);
              x.clip();
              serat(x, i * b, Y, b, n / 2, 90, 1);
              x.restore();
              x.fillStyle = 'rgba(50,28,12,.55)';
              x.fillRect(i * b, Y, 2, n / 2);
              x.fillRect(i * b, Y, b, 2);
            }
        }
      },
      0.55,
    ),
    kayu: kv(
      512,
      (x, n) => {
        x.fillStyle = abu(232);
        x.fillRect(0, 0, n, n);
        serat(x, -n * 0.2, 0, n * 1.6, n, 420, 0);
      },
      0.9,
    ),
    teraso: kv(
      1024,
      (x, n) => {
        x.fillStyle = '#e9e4d9';
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 3000; i++) {
          const s = 1.5 + rn() ** 2.4 * 9,
            X = rn() * n,
            Y = rn() * n;
          x.fillStyle = ['#d3a48c', '#c6c1b5', '#a7ac9f', '#dccfb3', '#bf7f64', '#f7f4ec', '#9b988f'][(rn() * 7) | 0];
          x.beginPath();
          const a0 = rn() * 6;
          for (let k = 0; k < 6; k++) {
            const a = a0 + k * 1.05,
              q = s * (0.6 + rn() * 0.5);
            x[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q);
          }
          x.fill();
        }
        x.strokeStyle = 'rgba(120,110,95,.5)';
        x.lineWidth = 2;
        x.strokeRect(0, 0, n, n);
      },
      0.72,
    ),
    ubin: kv(
      256,
      (x, n) => {
        x.fillStyle = abu(150);
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 8; j++) {
            const g = x.createLinearGradient(0, j * 32, 0, j * 32 + 32),
              v = 225 + rn() * 28;
            g.addColorStop(0, abu(255));
            g.addColorStop(0.3, abu(v | 0));
            g.addColorStop(1, abu((v - 14) | 0));
            x.fillStyle = g;
            x.fillRect(i * 32 + 1.2, j * 32 + 1.2, 29.6, 29.6);
          }
      },
      1.1,
    ),
    kain: kv(
      128,
      (x, n) => {
        x.fillStyle = abu(236);
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 32; i++)
          for (let j = 0; j < 32; j++) {
            x.fillStyle = (i + j) % 2 ? abu(255, 0.5) : `rgba(70,50,30,${0.1 + rn() * 0.1})`;
            x.fillRect(i * 4, j * 4, 4, 4);
          }
      },
      5,
    ),
    rumput: kv(
      512,
      (x, n) => {
        x.fillStyle = abu(216);
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 9000; i++) {
          x.fillStyle = rn() > 0.5 ? abu(255, rn() * 0.4) : `rgba(30,60,10,${rn() * 0.3})`;
          x.fillRect(rn() * n, rn() * n, 1.4, 2 + rn() * 6);
        }
      },
      0.5,
    ),
    aspal: kv(
      512,
      (x, n) => {
        x.fillStyle = abu(226);
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 14000; i++) {
          x.fillStyle = rn() > 0.5 ? abu(255, rn() * 0.4) : abu(40, rn() * 0.24);
          x.fillRect(rn() * n, rn() * n, 1.5, 1.5);
        }
      },
      0.45,
    ),
    cahaya: kv(128, (x, n) => {
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.35, '#ffffff80');
      g.addColorStop(1, '#fff0');
      x.fillStyle = g;
      x.fillRect(0, 0, n, n);
    }),
    tapak: kv(128, (x, n) => {
      const d = x.createImageData(n, n);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const a = Math.max(0, Math.abs(i / 63.5 - 1) - 0.35) / 0.65,
            b = Math.max(0, Math.abs(j / 63.5 - 1) - 0.35) / 0.65,
            q = Math.max(0, 1 - Math.hypot(a, b));
          d.data[(j * n + i) * 4 + 3] = 255 * q * q * (3 - 2 * q);
        }
      x.putImageData(d, 0, 0);
    }),
  };
  [M, MD].forEach((m) => {
    const V = (k, o) => (m[k] = S({ vertexColors: true, ...(TX[k] && { map: TX[k] }), ...o }));
    V('lantai', { roughness: 0.55 });
    V('kayu', { roughness: 0.55 });
    V('teraso', { roughness: 0.32 });
    V('ubin', { roughness: 0.22 });
    V('kain', { roughness: 0.98, side: T.DoubleSide });
    V('rumput', { roughness: 1 });
    V('aspal', { roughness: 0.95 });
    V('licin', { roughness: 0.16 });
    V('logam', { roughness: 0.3, metalness: 0.85 });
    V('cermin', { roughness: 0.04, metalness: 1 });
    V('gelap', { roughness: 0.08, metalness: 0.2 });
    V('air', { roughness: 0.05, transparent: true, opacity: 0.75 });
    m.layar = new T.MeshBasicMaterial({ vertexColors: true });
    m.kacaG = new T.MeshPhysicalMaterial({
      color: '#eaf6f8',
      roughness: 0.03,
      transparent: true,
      opacity: 0.42,
      envMapIntensity: 2,
      depthWrite: false,
    });
    m.tapak = new T.MeshBasicMaterial({
      map: TX.tapak,
      color: '#1c130a',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    m.kisi.map = m.cat.bumpMap = null;
    m.kisi.map = TX.kayu;
  });
  const batas = document.createElement('canvas'); // garis bata halus
  batas.width = batas.height = 512;
  {
    const x = batas.getContext('2d');
    x.scale(2, 2);
    x.fillStyle = '#d9d2c6';
    x.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 5; i++) {
        x.fillStyle = `hsl(0 0% ${74 + rn() * 26}%)`;
        x.fillRect(i * 64 + (j % 2) * 32 + 1.5, j * 16 + 1.5, 61, 13);
      }
  }
  const tb = new T.CanvasTexture(batas);
  tb.wrapS = tb.wrapT = T.RepeatWrapping;
  tb.colorSpace = T.SRGBColorSpace;
  tb.anisotropy = 8;
  M.bata.map = MD.bata.map = tb;

  /* ---- pengumpul geometri per bahan ---- */
  const col = new T.Color(),
    m4 = (x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) =>
      new T.Matrix4().compose(
        new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
        Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s),
      ),
    kotak = new T.BoxGeometry(1, 1, 1).toNonIndexed();
  const Kumpul = () => {
    const D = {},
      dp = (m) => (D[m] ??= { p: [], n: [], c: [], u: [] });
    const o = {
      D,
      g(m, g, mt, w = '#ffffff', v = 0.03) {
        g = g.index ? g.toNonIndexed() : g.clone();
        if (mt) g.applyMatrix4(mt);
        const d = dp(m),
          P = g.attributes.position.array,
          N = g.attributes.normal.array,
          arr = Array.isArray(w),
          U = g.attributes.uv?.array;
        for (let i = 0; i < P.length; i += 9) {
          col.set(arr ? w[(rn() * w.length) | 0] : w);
          const q = 1 + (rn() - 0.5) * v * 2;
          for (let j = 0; j < 9; j += 3) {
            const x = P[i + j],
              y = P[i + j + 1],
              z = P[i + j + 2],
              nx = Math.abs(N[i + j]),
              ny = Math.abs(N[i + j + 1]);
            d.p.push(x, y, z);
            d.n.push(N[i + j], N[i + j + 1], N[i + j + 2]);
            d.c.push(col.r * q, col.g * q, col.b * q);
            m == 'tapak'
              ? d.u.push(U[((i + j) / 3) * 2], U[((i + j) / 3) * 2 + 1])
              : d.u.push((nx > 0.6 ? z : x) / 1.1, (ny > 0.6 ? z : y) / 1.1);
          }
        }
        return o;
      },
      k(m, x0, x1, y0, y1, z0, z1, w, v) {
        // dinding yang melewati garis potong dibelah: bagian atasnya bisa disusutkan
        if (o.at && m != 'tapak') {
          if (y0 >= o.ptg) return (o.at.k(m, x0, x1, y0, y1, z0, z1, w, v), o);
          if (y1 > o.ptg + 0.02) {
            o.at.k(m, x0, x1, o.ptg, y1, z0, z1, w, v);
            y1 = o.ptg;
          }
        }
        return o.g(m, kotak, m4((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, [x1 - x0, y1 - y0, z1 - z0]), w, v);
      },
    };
    return o;
  };
  const geoD = (d) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(d.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(d.c, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(d.u, 2));
      return g;
    },
    jadikan = (k, bh) => {
      const g = new T.Group();
      for (const m in k.D) {
        const e = new T.Mesh(geoD(k.D[m]), bh[m]);
        e.castShadow = !['kaca', 'nyala', 'tapak', 'kacaG', 'air'].includes(m);
        e.receiveShadow = m != 'tapak';
        if (m == 'tapak') e.renderOrder = 1;
        g.add(e);
      }
      return g;
    };

  /* ---- tanaman ---- */
  const DN = ['#3f7d3a', '#4f8f42', '#356f37', '#62a04c'],
    gumpal = (b, x, y, z, s, w = DN) => {
      const g = new T.IcosahedronGeometry(1, 2),
        P = g.attributes.position,
        N = g.attributes.normal,
        n0 = new T.Vector3();
      for (let i = 0; i < P.count; i++) {
        const X = P.getX(i),
          Y = P.getY(i),
          Z = P.getZ(i),
          q = 1 + 0.12 * Math.sin(X * 7 + x * 3) * Math.cos(Y * 6 + z) + 0.09 * Math.sin(Z * 9 + y);
        // normal halus dengan lekuk kecil, supaya tajuknya bulat dan tidak bersegi
        n0.set(X + 0.38 * Math.sin(Y * 11 + z), Y + 0.38 * Math.sin(Z * 12 + x), Z + 0.38 * Math.sin(X * 10 + y)).normalize();
        N.setXYZ(i, n0.x, n0.y, n0.z);
        P.setXYZ(i, X * q, Y * q, Z * q);
      }
      b.g('daun', g, m4(x, y, z, rn() * 6, [s, s * 0.8, s]), w[(rn() * w.length) | 0], 0.05);
    },
    // helai kecil di permukaan tajuk: siluetnya jadi berdaun, bukan bola
    daunan = (b, x, y, z, s, n, u = 0.17, w = DN) => {
      const d = (b.D.daun ??= { p: [], n: [], c: [], u: [] }),
        q = new T.Vector3(),
        a = new T.Vector3(),
        e = new T.Vector3();
      for (let i = 0; i < n; i++) {
        q.set(rn() * 2 - 1, rn() * 2 - 0.85, rn() * 2 - 1).normalize();
        a.set(rn() - 0.5, rn() - 0.75, rn() - 0.5)
          .addScaledVector(q, 0.45)
          .normalize();
        e.crossVectors(q, a).normalize();
        const R = s * (0.9 + rn() * 0.24),
          l = u * (0.7 + rn() * 0.7),
          X = x + q.x * R,
          Y = y + q.y * R * 0.82,
          Z = z + q.z * R,
          L = l * 0.32;
        col.set(w[(rn() * w.length) | 0]).multiplyScalar(0.8 + rn() * 0.5);
        const P = [
          [X, Y, Z],
          [X + a.x * l * 0.5 + e.x * L, Y + a.y * l * 0.5 + e.y * L, Z + a.z * l * 0.5 + e.z * L],
          [X + a.x * l, Y + a.y * l, Z + a.z * l],
          [X + a.x * l * 0.5 - e.x * L, Y + a.y * l * 0.5 - e.y * L, Z + a.z * l * 0.5 - e.z * L],
        ];
        [0, 1, 2, 0, 2, 3].forEach((k) => {
          d.p.push(...P[k]);
          d.n.push(q.x, q.y, q.z);
          d.c.push(col.r, col.g, col.b);
          d.u.push(0, 0);
        });
      }
    },
    pohonG = (b, h, s, rapat = kecil ? 40 : 90) => {
      b.g('daun', new T.CylinderGeometry(0.07 * s, 0.13 * s, h, 7), m4(0, h / 2, 0), '#7a5d43', 0.05);
      [
        [0, h + 0.4, 0, 1.25],
        [0.85, h - 0.05, 0.3, 0.88],
        [-0.8, h + 0.1, -0.35, 0.92],
        [0.1, h - 0.1, -0.85, 0.85],
        [-0.15, h + 0.05, 0.9, 0.8],
      ].forEach((q) => {
        gumpal(b, q[0] * s, q[1], q[2] * s, q[3] * s * 0.95);
        daunan(b, q[0] * s, q[1], q[2] * s, q[3] * s, rapat, rapat > 200 ? 0.17 : 0.3);
      });
    },
    palemG = (b, h) => {
      b.g('daun', new T.CylinderGeometry(0.07, 0.12, h, 7), m4(0, h / 2, 0), '#8d7355', 0.05);
      for (let i = 0; i < 9; i++) {
        const g = new T.PlaneGeometry(0.5, 2.4, 2, 5),
          P = g.attributes.position;
        for (let j = 0; j < P.count; j++) {
          const t = (P.getY(j) + 1.2) / 2.4,
            w = Math.sin(PI * Math.min(1, t * 0.92 + 0.08));
          P.setXYZ(j, P.getX(j) * w, 0.55 * t - 1.15 * t * t - Math.abs(P.getX(j)) * 0.5, t * 2.2);
        }
        g.computeVertexNormals();
        b.g('daun', g, m4(0, h, 0, (i / 9) * PI * 2 + rn() * 0.3), DN, 0.08);
        b.g('daun', g.clone().scale(-1, 1, 1), m4(0, h, 0, (i / 9) * PI * 2 + rn() * 0.3), DN, 0.08);
      }
    },
    semakG = (b, x, y, z, s) => {
      const w = ['#4c8a45', '#5d9b4d', '#3b7440'];
      gumpal(b, x, y + s * 0.45, z, s * 0.56, w);
      if (b.lebat) daunan(b, x, y + s * 0.45, z, s * 0.6, Math.round(130 * s + 50), 0.13, w);
    };

  /* ---- satu rumah ---- */
  const HL = 3.2,
    kusen = (b, x0, x1, y0, y1, z, n) => {
      const t = 0.07;
      b.k('kusen', x0, x1, y0, y0 + t, z - 0.04, z + 0.04).k('kusen', x0, x1, y1 - t, y1, z - 0.04, z + 0.04);
      for (let i = 0; i <= n; i++) {
        const x = Math.min(x1 - t, x0 + ((x1 - x0) * i) / n);
        b.k('kusen', x, x + t, y0, y1, z - 0.04, z + 0.04);
      }
      b.k('kaca', x0, x1, y0, y1, z - 0.01, z + 0.01);
    },
    rumah = (t, rinci) => {
      const L = { lot: Kumpul(), l1: Kumpul(), l2: Kumpul(), atap: Kumpul(), pohon: Kumpul(), l1a: Kumpul(), l2a: Kumpul() },
        w = t.w,
        x0 = -w / 2,
        x1 = w / 2,
        lb = w + 0.6,
        a0 = -lb / 2,
        a1 = lb / 2,
        d = t.lt > 1,
        xg = x0 + (t.mobil > 1 ? 4.6 : 2.9),
        zb = -4.4,
        zf = 3.4;
      if (rinci) {
        L.l1.at = L.l1a;
        L.l1.ptg = 1.42;
        L.l2.at = L.l2a;
        L.l2.ptg = HL + 1.42;
        L.lot.lebat = L.l2.lebat = !kecil;
      }
      let b = L.lot;
      // kavling
      b.k(rinci ? 'rumput' : 'warna', a0, a1, -0.12, 0.02, -7.4, 7.4, rinci ? '#83b660' : ['#7fb35e', '#76aa57'], 0.0);
      b.k(rinci ? 'aspal' : 'warna', x0 + 0.1, xg - 0.1, 0.02, 0.06, zf - 0.2, 7.4, '#d3cec4', 0.005);
      if (rinci) for (let z = 4.6; z < 7.3; z += 0.95) b.k('warna', x0 + 0.1, xg - 0.1, 0.055, 0.0615, z, z + 0.02, '#8f8a80', 0);
      for (let i = 0; i < 5; i++) b.k('warna', xg + 0.35, xg + 1.35, 0.02, 0.07, 3.95 + i * 0.7, 4.45 + i * 0.7, '#ddd8cc');
      b.k('bata', xg + 1.9, a1, 0, 0.55, 7.1, 7.28);
      b.k('cat', a0, a0 + 0.1, 0, 1.5, -7.4, 4)
        .k('cat', a1 - 0.1, a1, 0, 1.5, -7.4, 4)
        .k('bata', a0, a1, 0, 1.7, -7.4, -7.28);
      b.k('warna', xg, x1, 0.02, 0.14, -5.7, zb, '#b98a5a', 0.05);
      for (let i = 0; i < 6; i++) semakG(b, xg + 2.2 + (i * (a1 - xg - 2.5)) / 5, 0, 6.65, ra(0.55, 0.8));
      for (let i = 0; i < 7; i++) semakG(b, a0 + 0.6 + (i * (lb - 1.2)) / 6, 0, -6.8, ra(0.6, 1.0));
      if (rinci) {
        const q = Kumpul(),
          z = (L.pohon.D.daun = { p: [], n: [], c: [], u: [] });
        pohonG(q, 3.1, 1.05, kecil ? 260 : 620);
        const s = q.D.daun;
        for (let i = 0; i < s.p.length; i++) (z.p.push(s.p[i] + [a1 - 1.5, 0, 5.3][i % 3]), z.n.push(s.n[i]), z.c.push(s.c[i]));
        z.u = s.u;
        for (let i = 0; i < 26; i++) semakG(b, ra(xg + 1.75, xg + 2.0), 0, 3.9 + i * 0.12, ra(0.12, 0.2));
        for (let i = 0; i < 60; i++)
          b.g(
            'warna',
            new T.IcosahedronGeometry(ra(0.04, 0.085), 1),
            m4(xg + 1.62 + ra(-0.12, 0.12), 0.03, ra(3.95, 7.0), rn() * 6, [1, 0.6, 1]),
            ['#d8d3c7', '#bdb7aa', '#e9e4d8'],
            0.02,
          );
        b.k('kusen', xg + 1.95, xg + 2.25, 0.55, 1.0, 7.08, 7.3).k('warna', xg + 2.0, xg + 2.2, 0.86, 0.88, 7.3, 7.31, '#d3a03f');
        [
          [xg + 1.75, 6.4],
          [xg + 0.2, 5.2],
          [xg + 1.75, 4.2],
        ].forEach(([x, z]) =>
          b
            .k('kusen', x - 0.03, x + 0.03, 0, 0.42, z - 0.03, z + 0.03)
            .k('nyala', x - 0.04, x + 0.04, 0.42, 0.5, z - 0.04, z + 0.04),
        );
        L.l1.k('kusen', x0 - 0.07, x0, 0.1, HL, 4.2, 4.27);
        if (t.lt > 1) L.l2.k('kusen', x0 - 0.09, x0 - 0.02, HL, HL * 2, 4.2, 4.27);
        // sumur resapan
        b.g('warna', new T.CylinderGeometry(0.75, 0.75, 1.9, 24), m4(a1 - 2.1, -1.1, 4.6), '#6d7b83').g(
          'warna',
          new T.CylinderGeometry(0.62, 0.62, 0.05, 24),
          m4(a1 - 2.1, 0.03, 4.6),
          '#8b979c',
        );
      }
      // ===== lantai satu
      b = L.l1;
      b.k('warna', x0, x1, 0, 0.15, zb, zf + 0.7, '#cfcabf');
      if (!rinci)
        b.k('warna', xg, x1 - 0.1, 0.15, 0.17, zb, zf, '#e7dfd2').k('warna', x0 + 0.1, xg, 0.15, 0.17, zb, -0.3, '#c39a68');
      b.k('cat', x0, x0 + 0.16, 0.15, HL, zb, 4.4).k('bata', x1 - 0.18, x1, 0.15, HL, zb - 0.3, 4.9);
      if (d) L.l2.k('bata', x1 - 0.18, x1, HL, HL * 2, zb - 0.3, 4.9);
      b.k('cat', xg - 0.07, xg + 0.07, 0.15, HL, -0.3, zf).k('cat', x0, xg, 0.15, HL, -0.37, -0.23);
      b.k('cat', x0, xg - 0.3, 0.15, 1.0, zb, zb + 0.14)
        .k('cat', x0, xg - 0.3, 2.5, HL, zb, zb + 0.14)
        .k('cat', xg - 0.3, xg, 0.15, HL, zb, zb + 0.14);
      kusen(b, x0 + 0.16, xg - 0.3, 1.0, 2.5, zb + 0.07, 2);
      b.k('cat', xg, x1 - 0.18, 2.72, HL, zb, zb + 0.14).k('cat', xg, x1 - 0.18, 2.72, HL, zf - 0.14, zf);
      kusen(b, xg + 0.07, x1 - 0.18, 0.17, 2.72, zb + 0.07, 3);
      b.k('cat', xg + 0.07, xg + 0.3, 0.15, 2.72, zf - 0.14, zf)
        .k('kisi', xg + 0.3, xg + 1.35, 0.17, 2.72, zf - 0.1, zf - 0.03)
        .k('cat', xg + 1.35, xg + 1.55, 0.15, 2.72, zf - 0.14, zf);
      kusen(b, xg + 1.55, x1 - 0.18, 0.17, 2.72, zf - 0.07, 3);
      b.k('nyala', xg + 1.42, xg + 1.5, 1.9, 2.2, zf, zf + 0.1);
      if (rinci) {
        L.kamar = isiRumah({ T, m4, rn, ra, gumpal, daunan }, t, L);
      } else b.k('nyala', xg + 1.7, x1 - 0.4, 2.0, 2.6, 0.5, 0.6).k('warna', xg + 0.3, x1 - 0.3, 0.2, 2.6, -1.2, -1.1, '#e6dccb');
      // ===== lantai dua
      const H = HL * t.lt;
      if (d) {
        b = L.l2;
        const y = HL,
          xs = xg + (t.mobil > 1 ? 0.2 : 1.35),
          zd = 4.75;
        if (rinci) {
          // pelat lantai dengan lubang tangga
          [
            [x0 - 0.02, xg + 0.06, zb, zd],
            [xg + 1.16, x1 - 0.18, zb, zd],
            [xg + 0.06, xg + 1.16, zb, -0.3],
            [xg + 0.06, xg + 1.16, 2.55, zd],
          ].forEach((q) =>
            b
              .k('cat', q[0], q[1], y - 0.02, y + 0.24, q[2], q[3])
              .k('lantai', Math.max(q[0], x0 + 0.14), q[1], y + 0.24, y + 0.256, q[2], Math.min(q[3], zd - 0.9), '#c9a274', 0),
          );
        } else
          b.k('cat', x0 - 0.02, x1 - 0.18, y - 0.02, y + 0.24, zb, zd).k(
            'warna',
            x0 + 0.14,
            x1 - 0.2,
            y + 0.24,
            y + 0.26,
            zb,
            zd - 0.9,
            '#c39a68',
            0.03,
          );
        b.k('cat', x0 - 0.02, x0 + 0.16, y + 0.2, H, zb, zd)
          .k('cat', xs - 0.08, xs + 0.08, y + 0.2, H, rinci ? 3.15 : 0.2, zd)
          .k('cat', x0, x1 - 0.18, H - 0.22, H, 3.6, zd);
        for (let x = x0 + 0.2; x < xs - 0.1; x += 0.155) b.k('kisi', x, x + 0.055, y + 0.24, H - 0.22, zd - 0.2, zd - 0.05);
        kusen(b, x0 + 0.16, xs - 0.08, y + 0.24, H - 0.05, zd - 0.95, 3);
        kusen(b, xs + 0.08, x1 - 0.18, y + 0.26, H - 0.05, 3.2, 3);
        b.k('kaca', xs + 0.08, x1 - 0.18, y + 0.24, y + 1.15, zd - 0.06, zd - 0.04).k(
          'kusen',
          xs + 0.08,
          x1 - 0.18,
          y + 1.15,
          y + 1.2,
          zd - 0.09,
          zd - 0.02,
        );
        for (let i = 0; i < 4; i++) semakG(b, xs + 0.6 + (i * (x1 - xs - 1.3)) / 3, y + 0.25, zd - 0.35, 0.42);
        b.k('cat', x0, xs - 0.4, y + 0.2, y + 1.1, zb, zb + 0.14)
          .k('cat', x0, xs - 0.4, H - 0.6, H, zb, zb + 0.14)
          .k('cat', xs - 0.4, xs, y + 0.2, H, zb, zb + 0.14)
          .k('cat', xs, x1 - 0.18, H - 0.4, H, zb, zb + 0.14);
        kusen(b, x0 + 0.16, xs - 0.4, y + 1.1, H - 0.6, zb + 0.07, 2);
        kusen(b, xs, x1 - 0.18, y + 0.24, H - 0.4, zb + 0.07, 3);
        if (!rinci)
          b.k('cat', x0, xs + 0.9, y + 0.2, H - 0.1, -0.25, -0.12).k('cat', xs + 2.0, x1 - 0.18, y + 0.2, H - 0.1, -0.25, -0.12);
        b.k('nyala', x0 + 0.4, xs - 0.4, H - 0.75, H - 0.68, 3.0, 3.06);
        if (!rinci)
          b.k('warna', x0 + 0.3, xs - 0.2, y + 0.3, H - 0.1, 2.4, 2.5, '#eadfcd').k(
            'warna',
            xs + 0.2,
            x1 - 0.4,
            y + 0.3,
            H - 0.1,
            1.6,
            1.7,
            '#eadfcd',
          );
      }
      // ===== atap pelana, dua lapis
      b = L.atap;
      const zd = d ? 4.75 : 4.4,
        zt = 0.15,
        oh = 0.85,
        sd2 = d ? 0.36 : 0.46;
      [
        [1, zd + oh],
        [-1, zb - oh],
      ].forEach(([s, ze]) => {
        const l = Math.abs(ze - zt),
          pj = l / Math.cos(sd2),
          tg = l * Math.tan(sd2);
        [
          ['atap', 0.18, 0.09, 0.35],
          ['cat', 0.02, 0.05, 0.28],
        ].forEach(([m, y, tb2, o]) =>
          b.g(
            m,
            kotak,
            m4(
              0,
              H + tg / 2 - oh * Math.tan(sd2) + y,
              (ze + zt) / 2,
              0,
              [w + o * 2, tb2, pj + (m == 'atap' ? 0.05 : -0.1)],
              s * sd2,
            ),
          ),
        );
        for (let x = -w / 2 - 0.3; x < w / 2 + 0.35; x += 0.62)
          b.g('atap', kotak, m4(x, H + tg / 2 - oh * Math.tan(sd2) + 0.25, (ze + zt) / 2, 0, [0.035, 0.05, pj], s * sd2));
        b.k(
          'kusen',
          -w / 2 - 0.35,
          w / 2 + 0.35,
          H - oh * Math.tan(sd2) * 1 - 0.02,
          H - oh * Math.tan(sd2) + 0.2,
          ze - 0.05,
          ze + 0.05,
        );
      });
      const lp = (zd + oh - zt) * Math.tan(sd2) - oh * Math.tan(sd2);
      b.k('atap', -w / 2 - 0.36, w / 2 + 0.36, H + lp + 0.2, H + lp + 0.34, zt - 0.22, zt + 0.22);
      [x0, x1 - 0.16].forEach((x, i) => {
        const s = new T.Shape();
        s.moveTo(-zd, 0);
        s.lineTo(-zb, 0);
        s.lineTo(-zt, lp);
        const g = new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false });
        b.g(i ? 'bata' : 'cat', g, m4(x, H, 0, PI / 2));
      });
      b.k('cat', x0, x1, H - 0.06, H + 0.02, zb, zd - (d ? 0 : 1.0));
      if (t.mobil > 1)
        for (let i = 0; i < 4; i++)
          b.g('kusen', kotak, m4(-1.9 + i * 1.25, H + lp * 0.52 + 0.33, (zd + zt) / 2 - 0.1, 0, [1.12, 0.05, 1.9], sd2));
      return L;
    };

  /* ---- tata letak ---- */
  const UNIT = [];
  const taruh = (k, arr, f) =>
    arr.forEach((s, i) => {
      const [tp, st] = s.split(' ');
      UNIT.push({ k: k + (i + 1), b: k, tp, st, ...f(i, arr.length) });
    });
  taruh('U', BLOK.U, (i, n) => ({ x: (i - (n - 1) / 2) * 11.1, z: -24.5, a: 0 }));
  taruh('S', BLOK.S, (i, n) => ({ x: (i - (n - 1) / 2) * 11.1, z: 24.5, a: PI }));
  taruh('T', BLOK.T, (i) => ({ x: 62.5, z: (i - 1) * 11.6, a: -PI / 2 }));
  taruh('B', BLOK.B, (i) => ({ x: -62.5, z: (i ? 1 : -1) * 11.6, a: PI / 2 }));
  const klaster = new T.Group();
  sc.add(klaster);
  const IM = [];
  for (const tp in TIPE) {
    const L = rumah(TIPE[tp], false),
      us = UNIT.map((u, i) => i).filter((i) => UNIT[i].tp == tp),
      gb = {};
    for (const l in L)
      for (const m in L[l].D) {
        const s = L[l].D[m],
          g = (gb[m] ??= { p: [], n: [], c: [], u: [] });
        for (const q in s) for (let i = 0; i < s[q].length; i++) g[q].push(s[q][i]);
      }
    for (const m in gb) {
      const e = new T.InstancedMesh(geoD(gb[m]), M[m], us.length);
      e.castShadow = m != 'kaca' && m != 'nyala';
      e.receiveShadow = true;
      e.frustumCulled = false;
      klaster.add(e);
      IM.push([e, us]);
    }
  }
  // tanah, jalan, taman
  {
    const b = Kumpul();
    b.k('rumput', -82, 82, -0.5, -0.14, -44, 44, '#96c072', 0);
    const jl = (x0, x1, z0, z1) => b.k('aspal', x0, x1, -0.14, -0.05, z0, z1, '#85888c', 0);
    jl(-54.5, 54.5, -16.4, -11.2);
    jl(-54.5, 54.5, 11.2, 16.4);
    jl(-54.5, -48.5, -11.2, 11.2);
    jl(48.5, 54.5, -11.2, 11.2);
    jl(-82, -54.5, -3.2, 3.2);
    [
      [-54.5, 54.5, -17.1, -16.4],
      [-54.5, 54.5, 16.4, 17.1],
      [-48.5, 48.5, -11.2, -10.5],
      [-48.5, 48.5, 10.5, 11.2],
    ].forEach((q) => b.k('warna', q[0], q[1], -0.14, 0.03, q[2], q[3], '#d9d5cb', 0.01));
    [
      [-49.2, -48.5],
      [48.5, 49.2],
    ].forEach((q) => b.k('warna', q[0], q[1], -0.14, 0.03, -11.2, 11.2, '#d9d5cb', 0.01));
    for (let x = -50; x < 50; x += 4)
      [-13.8, 13.8].forEach((z) => b.k('warna', x, x + 1.7, -0.05, -0.04, z - 0.06, z + 0.06, '#f4f1e8'));
    b.k('rumput', -48.5, 48.5, -0.14, 0.0, -10.5, 10.5, '#86ba64', 0);
    // jalan setapak melengkung, kolam, paviliun, tempat main
    for (let i = 0; i < 110; i++) {
      const x = -47 + (i / 109) * 94,
        z = Math.sin(x * 0.11) * 5;
      b.g('warna', kotak, m4(x, 0.01, z, -Math.atan(Math.cos(x * 0.11) * 0.55), [1.0, 0.06, 1.5]), '#e4dfd2', 0.02);
    }
    const kl = new T.Shape();
    kl.absellipse(0, 0, 8.5, 3.6, 0, PI * 2);
    b.g('warna', new T.ShapeGeometry(kl, 40).rotateX(-PI / 2), m4(14, 0.03, -3.8), '#dcd6c8')
      .g('air', new T.ShapeGeometry(kl, 40).rotateX(-PI / 2), m4(14, 0.08, -3.8, 0, 0.92), '#a9dbe4', 0)
      .g('warna', new T.ShapeGeometry(kl, 40).rotateX(-PI / 2), m4(14, 0.05, -3.8, 0, 0.93), '#5fa9b8', 0.02);
    b.k('warna', -21, -13, 0, 0.25, 1.6, 8.2, '#b98a5a', 0.05);
    [-20.6, -13.4].forEach((x) => [2, 7.8].forEach((z) => b.k('kusen', x - 0.09, x + 0.09, 0.2, 3.2, z - 0.09, z + 0.09)));
    for (let i = 0; i < 40; i++) b.k('kisi', -21.4 + i * 0.22, -21.32 + i * 0.22, 3.2, 3.36, 1.2, 8.6);
    b.k('warna', -19, -15, 0.25, 0.7, 4.4, 5.4, '#a9794b');
    b.g('warna', new T.CylinderGeometry(4, 4, 0.06, 40), m4(34, 0.02, 3), '#e6d3a6')
      .k('bata', 32, 32.2, 0, 2.2, 1.4, 1.6)
      .k('bata', 32, 32.2, 0, 2.2, 4.4, 4.6)
      .k('warna', 32, 32.2, 2.1, 2.25, 1.2, 4.8, '#d9a441')
      .k('warna', 34.4, 35.4, 0.8, 0.9, 2, 5, '#c4643c');
    // gerbang
    b.k('cat', -80.5, -79.7, 0, 5.2, -7, -3.6).k('cat', -80.5, -79.7, 0, 5.2, 3.6, 7).k('cat', -80.7, -79.5, 5.2, 5.6, -7.3, 7.3);
    for (let i = 0; i < 46; i++) b.k('kisi', -80.35, -79.85, 3.7, 5.2, -3.5 + i * 0.154, -3.44 + i * 0.154);
    const g = jadikan(b, M);
    klaster.add(g);
  }
  // pohon taman dan pinggir
  const POH = [];
  {
    const b1 = Kumpul(),
      b2 = Kumpul();
    pohonG(b1, 3.4, 1.35);
    palemG(b2, 5.2);
    for (let i = 0; i < 46; i++) {
      const x = ra(-46, 46),
        z = ra(-9.4, 9.4);
      if (
        Math.abs(z - Math.sin(x * 0.11) * 5) < 2 ||
        Math.hypot((x - 14) / 10, (z + 3.8) / 5) < 1 ||
        (x > -23 && x < -11 && z > 0) ||
        Math.hypot(x - 34, z - 3) < 5.5
      )
        continue;
      POH.push([x, z, ra(0.8, 1.35), i % 6 == 0 ? 1 : 0]);
    }
    for (let i = 0; i < 18; i++)
      [-17.0, 17.0].forEach((z) => POH.push([-49.5 + i * 5.55 * 1.05, z + Math.sign(z) * 0.55, 0.62, 0]));
    for (let i = 0; i < 30; i++)
      [-36, 36].forEach((z) =>
        POH.push([-78 + i * 5.3 + ra(-1, 1), z + ra(-2, 4) * Math.sign(z), ra(1.1, 1.8), i % 7 == 0 ? 1 : 0]),
      );
    for (let i = 0; i < 9; i++)
      POH.push(
        [75 + ra(-1.5, 4), -30 + i * 7.4, ra(1.1, 1.7), 0],
        [-74 + ra(-3, 2), (i < 4 ? -1 : 1) * (12 + (i % 5) * 5), ra(1, 1.6), 0],
      );
    [b1, b2].forEach((b, k) => {
      const us = POH.map((_, i) => i).filter((i) => POH[i][3] == k),
        e = new T.InstancedMesh(geoD(b.D.daun), k ? M.daun : M.daun, us.length);
      e.castShadow = e.receiveShadow = true;
      e.frustumCulled = false;
      klaster.add(e);
      IM.push([e, us, 1]);
    });
  }
  // lampu jalan dengan genangan cahaya, mobil yang berkeliling, dan orang di taman
  const HID = [],
    gen = new T.MeshBasicMaterial({
      map: TX.cahaya,
      color: '#ffb765',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    });
  {
    const b = Kumpul(),
      LP = [];
    for (let i = 0; i < 10; i++) LP.push([-45 + i * 10, -10.8, 0], [-45 + i * 10, 10.8, PI]);
    [-48.9, 48.9].forEach((x) => [-5, 5].forEach((z) => LP.push([x, z, x < 0 ? -PI / 2 : PI / 2])));
    const pg2 = new T.InstancedMesh(new T.PlaneGeometry(15, 15).rotateX(-PI / 2), gen, LP.length);
    LP.forEach(([x, z, a], i) => {
      const m = m4(x, 0, z, a),
        K = (mt, X, Y, Z, w, h, d, c) => b.g(mt, kotak, m.clone().multiply(m4(X, Y, Z, 0, [w, h, d])), c, 0);
      K('kusen', 0, 2.1, 0, 0.1, 4.2, 0.1);
      K('kusen', 0, 4.2, -0.55, 0.09, 0.08, 1.2);
      K('nyala', 0, 4.13, -0.95, 0.24, 0.06, 0.42);
      pg2.setMatrixAt(i, m4(x - Math.sin(a) * 1.4, 0.06, z - Math.cos(a) * 1.4));
    });
    pg2.frustumCulled = false;
    pg2.renderOrder = 2;
    klaster.add(jadikan(b, M), pg2);
    const mobil = (c) => {
        const q = Kumpul(),
          K = (m, x, y, z, w, h, d, c) => q.k(m, x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, c, 0);
        K('licin', 0, 0.3, 0, 1.76, 0.5, 4.1, c);
        K('licin', 0, 0.78, 0, 1.6, 0.1, 2.7, c);
        K('gelap', 0, 0.86, -0.1, 1.48, 0.44, 2.2, '#1a2024');
        K('licin', 0, 1.3, -0.1, 1.36, 0.06, 1.8, c);
        [-0.8, 0.8].forEach((x) => {
          [-1.28, 1.28].forEach((z) =>
            q.g('warna', new T.CylinderGeometry(0.33, 0.33, 0.22, 20), m4(x, 0.33, z, 0, 1, 0, PI / 2), '#1b1c1e', 0),
          );
          K('nyala', x * 0.8, 0.56, 2.04, 0.34, 0.13, 0.06);
          K('warna', x * 0.8, 0.58, -2.05, 0.34, 0.12, 0.04, '#b3271d');
        });
        return jadikan(q, M);
      },
      orang = (c, r2) => {
        const q = Kumpul();
        q.g('warna', new T.CylinderGeometry(0.17, 0.2, 0.62, 12), m4(0, 1.1, 0), c, 0)
          .g('warna', new T.SphereGeometry(0.13, 14, 10), m4(0, 1.6, 0), '#c48f68', 0)
          .g('warna', new T.SphereGeometry(0.138, 14, 10), m4(0, 1.635, -0.02), r2, 0)
          .k('warna', -0.15, -0.02, 0, 0.82, -0.08, 0.08, '#33404a')
          .k('warna', 0.02, 0.15, 0, 0.82, -0.08, 0.08, '#33404a');
        return jadikan(q, M);
      };
    [
      ['#e9ebea', 0],
      ['#b85f3c', 0.36],
      ['#2f5d4b', 0.7],
    ].forEach(([c, f]) => {
      const g = mobil(c);
      klaster.add(g);
      HID.push({ g, f, m: 1 });
    });
    [
      ['#d3a03f', 0.1, 1],
      ['#f3efe6', 0.13, 1],
      ['#3f6b4c', 0.45, -1],
      ['#b85f3c', 0.62, 1],
      ['#5a6a72', 0.82, -1],
      ['#e2b7a0', 0.33, -1],
    ].forEach(([c, f, a], i) => {
      const g = orang(c, ['#1d1713', '#4a2c1c'][i % 2]);
      klaster.add(g);
      HID.push({ g, f, a });
    });
  }
  const lingkar = 2 * (103 + 27.6),
    hidupkan = (t) =>
      HID.forEach((h) => {
        if (h.m) {
          // putaran kiri mengikuti jalan persegi di luar taman
          let d = ((h.f + t * 0.0165) % 1) * lingkar,
            x,
            z,
            a;
          if (d < 103) {
            x = -51.5 + d;
            z = 12.7;
            a = PI / 2;
          } else if ((d -= 103) < 27.6) {
            x = 52.6;
            z = 13.8 - d;
            a = PI;
          } else if ((d -= 27.6) < 103) {
            x = 51.5 - d;
            z = -12.7;
            a = -PI / 2;
          } else {
            d -= 103;
            x = -52.6;
            z = -13.8 + d;
            a = 0;
          }
          h.g.position.x = h.x === undefined ? x : mix(h.x, x, 0.08);
          h.g.position.z = h.x === undefined ? z : mix(h.z, z, 0.08);
          h.x = h.g.position.x;
          h.z = h.g.position.z;
          h.g.rotation.y = h.r === undefined ? a : h.r + (((((a - h.r + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI) * 0.06;
          h.r = h.g.rotation.y;
          h.g.position.y = -0.05;
        } else {
          const q = (h.f + t * 0.011 * 1.0) % 2,
            u = q < 1 ? q : 2 - q,
            x = -45 + (h.a > 0 ? u : 1 - u) * 90,
            arah = (q < 1 ? 1 : -1) * h.a;
          h.g.position.set(
            x,
            0.04 + Math.abs(Math.sin(t * 5 + h.f * 40)) * 0.05,
            Math.sin(x * 0.11) * 5 + (h.f > 0.5 ? 0.35 : -0.35),
          );
          h.g.rotation.y = Math.atan2(arah, Math.cos(x * 0.11) * 0.55 * arah);
          h.g.rotation.z = Math.sin(t * 5 + h.f * 40) * 0.035;
        }
      });
  // pelat status di bawah tiap kavling
  const pel = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    UNIT.length,
  );
  pel.frustumCulled = false;
  klaster.add(pel);
  const ST = { t: '#ffd35c', p: '#ff8f5a', x: '#7d8790' };

  /* ---- rumah rinci ---- */
  const RD = {},
    rinci = new T.Group();
  sc.add(rinci);
  const ambilRinci = (tp) => {
    if (!RD[tp]) {
      sd = 23;
      const L = rumah(TIPE[tp], true),
        g = new T.Group(),
        o = { g };
      for (const l in L)
        if (l != 'kamar') {
          o[l] = jadikan(L[l], MD);
          g.add(o[l]);
        }
      o.kamar = L.kamar;
      rinci.add(g);
      RD[tp] = o;
    }
    return RD[tp];
  };

  /* ---- angin dan hujan: titik yang mengalir ---- */
  const NP = kecil ? 260 : 460,
    pg = new T.BufferGeometry(),
    pp = new Float32Array(NP * 3),
    ps = Array.from({ length: NP }, () => [rn(), rn(), rn(), rn()]);
  pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const gt = document.createElement('canvas');
  gt.width = gt.height = 32;
  {
    const x = gt.getContext('2d'),
      g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.5, '#ffffffc0');
    g.addColorStop(1, '#fff0');
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 32);
  }
  const pm = new T.PointsMaterial({
      size: 0.16,
      map: new T.CanvasTexture(gt),
      transparent: true,
      depthWrite: false,
      opacity: 0,
      color: '#fff',
    }),
    pts = new T.Points(pg, pm);
  pts.frustumCulled = false;
  rinci.add(pts);

  /* ---- cahaya ---- */
  const sun = new T.DirectionalLight('#fff', 3),
    hemi = new T.HemisphereLight('#cfe6ff', '#8a9a6a', 1),
    lpu = new T.PointLight('#ffb765', 0, 14, 1.6),
    lpu2 = lpu.clone();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  r.shadowMap.autoUpdate = false;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  sc.add(sun, sun.target, hemi);
  rinci.add(lpu, lpu2);
  {
    const p = new T.PMREMGenerator(r),
      s = new T.Scene(),
      g = new T.SphereGeometry(20, 32, 16),
      C = [];
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i) / 20;
      col.set(y > 0 ? '#eaf4ff' : '#9aa77f').lerp(new T.Color(y > 0 ? '#5f9fdc' : '#6d7a55'), Math.abs(y) ** 0.6);
      C.push(col.r, col.g, col.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    sc.environment = p.fromScene(s, 0.02).texture;
  }

  /* ---- gerak ---- */
  let W = 1,
    H = 1,
    q = 1.5,
    dp = 1,
    kSun = '',
    shw = 0,
    nb = 0;
  const v = new T.Vector3(),
    v2 = new T.Vector3(),
    e1 = new T.Euler(),
    q1 = new T.Quaternion(),
    ax = new T.Vector3(),
    M1 = new T.Matrix4(),
    ray = new T.Raycaster(),
    nd = new T.Vector2(),
    nol = new T.Matrix4().makeScale(0, 0, 0),
    bid = new T.Plane(new T.Vector3(0, 1, 0), 0);
  let kMat = '';
  // Tiap rumah dan pohon punya ukuran sendiri. Saat satu rumah dilihat dari dekat, tetangga terdekat dan
  // semua yang menghalangi garis pandang kamera menyusut halus, sisanya tetap jadi lingkungan.
  const skU = new Float32Array(UNIT.length).fill(1),
    skP = new Float32Array(POH.length).fill(1);
  let tLalu = 0;
  const susun = (o) => {
    const U = UNIT[o.unit],
      w = o.lihat,
      dt = Math.min(0.05, Math.max(0, o.t - tLalu)),
      kx = w.x + Math.sin(w.ya) * Math.cos(w.pi) * w.j,
      kz = w.z + Math.cos(w.ya) * Math.cos(w.pi) * w.j,
      L2 = (kx - w.x) ** 2 + (kz - w.z) ** 2 || 1,
      laju = o.kaku ? 1 : 1 - Math.exp(-dt * 7);
    tLalu = o.t;
    let gerak = 0;
    const kecilkan = (A, i, x, z, lebar, dekat) => {
      let mau = 1;
      if (U && o.sunyi > 0.12) {
        const d = Math.hypot(x - U.x, z - U.z),
          q = ((x - w.x) * (kx - w.x) + (z - w.z) * (kz - w.z)) / L2,
          sm = Math.abs((x - w.x) * (kz - w.z) - (z - w.z) * (kx - w.x)) / Math.sqrt(L2);
        if (d < dekat || (q > 0 && q < 1.25 && sm < lebar + q * w.j * 0.2) || Math.hypot(x - kx, z - kz) < 13) mau = 0;
      }
      const v0 = A[i];
      A[i] = Math.abs(mau - v0) < 0.004 ? mau : mix(v0, mau, laju);
      if (A[i] !== v0) gerak = 1;
    };
    UNIT.forEach((u, i) => kecilkan(skU, i, u.x, u.z, 9, 13));
    POH.forEach((p, i) => kecilkan(skP, i, p[0], p[1], 6, 9.5));
    const k = [o.unit, o.masuk.toFixed(3), (o.angkat || []).map((x) => x.toFixed(2)).join()].join('|');
    if (k === kMat && !gerak) return;
    kMat = k;
    IM.forEach(([e, us, ph]) => {
      us.forEach((i, n) => {
        let x,
          z,
          a,
          s = 1,
          y = 0;
        if (ph) {
          [x, z, s] = POH[i];
          a = i * 1.7;
        } else {
          const u = UNIT[i];
          x = u.x;
          z = u.z;
          a = u.a;
          y = (o.angkat?.[i] || 0) * 1.6;
        }
        if (!ph && i === o.unit) {
          e.setMatrixAt(n, nol);
          return;
        }
        const m = cl(o.masuk * 2.1 - Math.hypot(x, z) / 75),
          el = m >= 1 ? 1 : 1 + 2.2 * (m - 1) ** 3 + 1.2 * (m - 1) ** 2,
          q = ph ? skP[i] : skU[i],
          sy = Math.max(0.0001, q * Math.max(0, el)),
          sx = q < 0.01 ? 0 : ph ? Math.min(1, sy * 1.5) : 1;
        e.setMatrixAt(
          n,
          M1.compose(v.set(x, y - (1 - sy) * 0.4, z), q1.setFromEuler(e1.set(0, a, 0)), v2.set(s * sx, s * sy, s * sx)),
        );
      });
      e.instanceMatrix.needsUpdate = true;
    });
  };
  const layarT = (p) => {
    p.project(c);
    return [((p.x + 1) * W) / 2, ((1 - p.y) * H) / 2, p.z];
  };
  return {
    UNIT,
    MD,
    rinci,
    info: r.info,
    ukur() {
      [W, , H] = layar();
      // paling tajam 1,5 kali, dan tidak pernah lebih dari 2,2 juta titik
      dp = Math.min(devicePixelRatio || 1, q, Math.sqrt(2.2e6 / (W * H)));
      r.setPixelRatio(dp);
      r.setSize(W, H, false);
      c.aspect = W / H;
    },
    gl: r.getContext(),
    /** Satu tingkat lebih ringan; false kalau sudah yang paling ringan. */
    pelan() {
      if (dp < 0.75) return false;
      q = Math.max(0.7, dp * 0.76);
      this.ukur();
      return true;
    },
    siapkan: () => Promise.race([r.compileAsync(sc, c), jeda(2500)]),
    buang() {
      r.dispose();
      r.forceContextLoss();
    },
    kamar(tp) {
      return ambilRinci(tp).kamar;
    },
    pilih(x, y) {
      nd.set((x / W) * 2 - 1, 1 - (y / H) * 2);
      ray.setFromCamera(nd, c);
      let b = -1,
        bt = 1e9;
      UNIT.forEach((u, i) => {
        const t = TIPE[u.tp],
          h = 3.2 * t.lt + 1.6,
          s = Math.abs(Math.sin(u.a)) > 0.5,
          hw = (t.w + 0.6) / 2,
          bx = new T.Box3(
            new T.Vector3(u.x - (s ? 7.4 : hw), 0, u.z - (s ? hw : 7.4)),
            new T.Vector3(u.x + (s ? 7.4 : hw), h, u.z + (s ? hw : 7.4)),
          );
        if (ray.ray.intersectBox(bx, v)) {
          const d = v.distanceTo(ray.ray.origin);
          if (d < bt) {
            bt = d;
            b = i;
          }
        }
      });
      return b;
    },
    posU(i, h = 9) {
      const u = UNIT[i];
      return layarT(v.set(u.x, h, u.z));
    },
    titik(p) {
      rinci.updateMatrixWorld();
      return layarT(rinci.localToWorld(v.set(...p)));
    },
    gambar(o) {
      uT.value = o.t;
      const U = UNIT[o.unit],
        D = o.unit >= 0 ? ambilRinci(o.tp || U.tp) : null;
      hidupkan(o.t);
      HID.forEach((h) => (h.g.visible = o.masuk > 0.9));
      gen.opacity = o.malam * 0.55;
      susun(o);
      // pelat status
      pel.material.opacity = o.pelat * 0.8;
      pel.visible = o.pelat > 0.01;
      if (pel.visible) {
        UNIT.forEach((u, i) => {
          const t = TIPE[u.tp],
            s = Math.abs(Math.sin(u.a)) > 0.5,
            ok = o.lolos?.[i] ?? true,
            w = t.w + 0.9,
            d = 15.4;
          pel.setMatrixAt(i, M1.compose(v.set(u.x, 0.05, u.z), q1.identity(), v2.set(s ? d : w, 1, s ? w : d)));
          pel.setColorAt(i, col.set(ST[u.st]).lerp(new T.Color('#5f7d4c'), ok ? 0 : 0.85));
        });
        pel.instanceMatrix.needsUpdate = true;
        pel.instanceColor.needsUpdate = true;
      }
      rinci.visible = !!D;
      if (D) {
        rinci.position.set(U.x, (o.angkat?.[o.unit] || 0) * 1.6, U.z);
        rinci.rotation.y = U.a;
        for (const k in RD) RD[k].g.visible = RD[k] === D;
        const b = o.bongkar,
          t2 = TIPE[o.tp || U.tp].lt > 1;
        D.l1.position.y = b * 1.3;
        D.l2.position.y = b * 5.4 + o.buka2 * 11;
        D.atap.position.y = b * (t2 ? 10 : 6) + o.buka1 * 13;
        D.atap.rotation.z = o.buka1 * 0.12;
        // dinding atas menyusut saat dilihat dari atas, pohon depan menyingkir
        const p1 = 1 - ss(0, 0.8, t2 ? o.buka2 : o.buka1),
          p2 = 1 - ss(0, 0.8, o.buka1),
          ph = 1 - ss(0, 0.7, o.buka1);
        D.l1a.position.y = D.l1.position.y + 1.42 * (1 - p1);
        D.l1a.scale.y = Math.max(0.001, p1);
        D.l1a.visible = p1 > 0.01;
        D.l2a.position.y = D.l2.position.y + 4.62 * (1 - p2);
        D.l2a.scale.y = Math.max(0.001, p2);
        D.l2a.visible = p2 > 0.01 && o.buka2 < 0.985;
        D.pohon.scale.setScalar(Math.max(0.001, ph));
        D.pohon.position.set((1 - ph) * 3, 0, (1 - ph) * 5.3);
        D.pohon.visible = ph > 0.01;
        D.l2.visible = o.buka2 < 0.985;
        D.atap.visible = o.buka1 < 0.985;
        // titik angin (1) atau hujan (2)
        pm.opacity = Math.min(1, o.angin * 0.85 + o.hujan * 0.9);
        pts.visible = pm.opacity > 0.02;
        if (pts.visible) {
          const w = TIPE[o.tp || U.tp].w,
            xg = -w / 2 + 3;
          pm.color.set(o.hujan > o.angin ? '#2f8fd6' : '#ffffff');
          pm.size = o.hujan > o.angin ? 0.3 : 0.42;
          pm.depthTest = o.hujan > o.angin;
          ps.forEach((q, i) => {
            const k = (q[0] + o.t * (o.hujan > o.angin ? 0.42 : 0.085) * (0.7 + q[3] * 0.6)) % 1;
            if (o.hujan > o.angin) {
              // jatuh ke atap, mengalir ke talang, turun ke sumur
              const yA = 5.3 * (b * 0 + 1) + D.atap.position.y + 2.6,
                sx = w / 2 - 1.8,
                gz = 5.7;
              if (k < 0.45) {
                const f = k / 0.45;
                pp[i * 3] = (q[1] - 0.5) * w;
                pp[i * 3 + 1] = yA + (1 - f) * 7;
                pp[i * 3 + 2] = (q[2] - 0.5) * 9;
              } else if (k < 0.62) {
                const f = (k - 0.45) / 0.17;
                pp[i * 3] = mix((q[1] - 0.5) * w, sx, f);
                pp[i * 3 + 1] = yA - f * 2.4;
                pp[i * 3 + 2] = mix((q[2] - 0.5) * 9, gz, f);
              } else {
                const f = (k - 0.62) / 0.38;
                pp[i * 3] = sx + (q[1] - 0.5) * 0.16;
                pp[i * 3 + 1] = mix(yA - 2.4, -1.4, f * f);
                pp[i * 3 + 2] = mix(gz, 4.6, ss(0.6, 1, f)) + (q[2] - 0.5) * 0.16;
              }
            } else {
              const z = 9.5 - k * 19,
                dl = Math.exp(-((z / 6) ** 2));
              pp[i * 3] =
                mix(q[1] * (w + 3) - w / 2 - 1.5, xg + 1.7 + q[1] * (w / 2 - xg - 2.1), dl) + Math.sin(k * 14 + q[3] * 9) * 0.12;
              pp[i * 3 + 1] = mix(0.6 + q[2] * 4.5, 0.6 + q[2] * 1.9, dl) + D.l1.position.y + Math.sin(k * 11 + q[3] * 6) * 0.14;
              pp[i * 3 + 2] = z;
            }
          });
          pg.attributes.position.needsUpdate = true;
        }
      }
      // kamera
      const w = o.lihat;
      c.fov = w.fov || 30;
      v.set(w.x, w.y, w.z);
      c.position.set(
        w.x + Math.sin(w.ya) * Math.cos(w.pi) * w.j,
        w.y + Math.sin(w.pi) * w.j,
        w.z + Math.cos(w.ya) * Math.cos(w.pi) * w.j,
      );
      c.lookAt(v);
      c.setViewOffset(W, H, -w.ox * W, -w.oy * H, W, H);
      c.updateMatrixWorld();
      // matahari: terbit di timur, sedikit condong ke utara
      const h = o.jam,
        t = (h - 6) / 12,
        sg = t > -0.06 && t < 1.06,
        el = Math.max(0.09, Math.sin(cl(t, 0.01, 0.99) * PI) * 1.3),
        az = mix(PI / 2, -PI / 2, cl(t)),
        mlm = o.malam;
      const jr = o.dekat ? 40 : 130,
        cx = o.dekat ? w.x : 0,
        cz = o.dekat ? w.z : 0;
      if (mlm < 0.5)
        sun.position.set(
          cx + Math.sin(az) * Math.cos(el) * jr,
          Math.sin(el) * jr,
          cz - Math.cos(az) * Math.cos(el) * jr * 0.45 + Math.cos(el) * jr * 0.28,
        );
      else sun.position.set(cx - 0.5 * jr, 0.8 * jr, cz + 0.45 * jr);
      // rumah tunggal: matahari melintas di depan mukanya supaya kerja kisinya kelihatan
      if (o.dekat && D && mlm < 0.5) {
        const e2 = mix(Math.max(0.42, el * 0.72), 1.02, o.buka1),
          a2 = U.a + mix(1.15, -1.15, cl(t));
        sun.position.set(cx + Math.sin(a2) * Math.cos(e2) * jr, Math.sin(e2) * jr, cz + Math.cos(a2) * Math.cos(e2) * jr);
      }
      sun.target.position.set(cx, 0, cz);
      const lw = o.dekat ? (o.dalam > 0.5 ? 8 : 13 + Math.ceil(o.bongkar * 4) * 1.25) : 84;
      if (lw !== shw) {
        shw = lw;
        Object.assign(sun.shadow.camera, {
          left: -lw,
          right: lw,
          top: lw * (o.dekat ? 1.1 : 0.66),
          bottom: -lw * (o.dekat ? 0.8 : 0.66),
          near: 1,
          far: jr * 2.4,
        });
        sun.shadow.camera.updateProjectionMatrix();
      }
      const rd = 1 - Math.sin(cl(t, 0, 1) * PI) ** 0.7;
      sun.color
        .set('#fff4e2')
        .lerp(col.set('#ff9a52'), rd * 0.8)
        .lerp(col.set('#8fa8e8'), mlm);
      sun.intensity = mix(sg ? mix(3.4, 1.9, rd) : 0.4, 1.0, mlm);
      hemi.color
        .set('#dcecff')
        .lerp(col.set('#ffd9b8'), rd * 0.6)
        .lerp(col.set('#5f78bd'), mlm);
      hemi.groundColor.set('#a8b483').lerp(col.set('#3a3f5e'), mlm);
      hemi.intensity = mix(0.75, 0.95, mlm);
      // di dalam rumah cahayanya lebih hangat dan rata, supaya sudut ruangnya tetap terbaca
      if (o.dekat && mlm < 0.5) {
        hemi.color.lerp(col.set('#fff3e2'), 0.55 + o.buka1 * 0.3);
        hemi.groundColor.lerp(col.set('#cdb99a'), 0.7);
        hemi.intensity += 0.3 + o.buka1 * 0.35;
      }
      [M, MD].forEach((m) => {
        m.nyala.emissiveIntensity = mlm * 3.2;
        for (const k in m) m[k].envMapIntensity = (k == 'kaca' ? 1.6 : 0.55) * mix(1, 0.3, mlm);
        m.kaca.opacity = mix(0.34, m == M ? 0.86 : 0.24, mlm);
        m.kaca.emissive.set('#ffab52');
        m.kaca.emissiveIntensity = mlm * (m == M ? 1.7 : 0.45);
      });
      lpu.intensity = lpu2.intensity = mlm * 26;
      lpu.position.set(1.4, 2.3 + (D ? D.l1.position.y : 0), 0.8);
      lpu2.position.set(0.6, 5.4 + (D ? D.l2.position.y : 0), 1.6);
      r.toneMappingExposure = mix(0.98, 1.2, mlm);
      // bayangan hanya digambar ulang kalau ada yang bergerak, supaya tenaganya dipakai untuk ketajaman
      const ks =
        [sun.position.x, sun.position.y, sun.position.z, lw, o.bongkar, o.buka1, o.buka2, o.unit]
          .map((q) => q.toFixed(2))
          .join() +
        (o.tp || '') +
        kMat;
      if (ks !== kSun || (!kecil && ++nb % 6 == 0 && !o.dekat)) {
        kSun = ks;
        r.shadowMap.needsUpdate = true;
      }
      r.render(sc, c);
    },
  };
};

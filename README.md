# Cluster Teduh

Web penjualan cluster rumah: 23 rumah mengelilingi satu taman. HTML, CSS, dan JavaScript biasa, tanpa proses build.

## Menjalankan

Buka lewat server lokal (berkas gambar tidak bisa dimuat dari `file://`):

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`. Untuk GitHub Pages, unggah semua isi folder ini ke repo dan pilih branch `main`, folder `/ (root)`.

## Yang perlu diganti

Semua isi ada di `js/data.js`:

- `WA`: nomor WhatsApp marketing, format `628xxxx`. Selama kosong, tombol kunjungan menyalin pesannya.
- `KONTAK`: alamat, telepon, surel, jam buka.
- `TIPE`: nama, ukuran, jumlah kamar, dan harga tiap tipe.
- `BLOK`: tipe dan status tiap rumah (`t` tersedia, `p` dipesan, `x` terjual). Maket ikut berubah.
- `LOKASI`: waktu tempuh saat lancar dan saat jam pulang.
- `FASAD`: pilihan warna.

Nama, harga, ukuran, dan kontak yang ada sekarang hanya ilustrasi.

## Isi folder

| Berkas | Isi |
| --- | --- |
| `js/rumah3d.js` | Maket 3D: rumah, taman, pohon, cahaya, angin, dan air hujan |
| `js/isi3d.js` | Isi rumah: denah, perabot, dan daftar ruang |
| `js/foto.js` | Foto berdimensi, fokus yang bisa dipindah, dan transisi kisi kayu |
| `js/kaca.js` | Kaca cair, huruf kaca, dan alat kecil |
| `js/app.js` | Gulir, kamera, dan semua tombol |
| `blender/` | Skrip Blender pembuat fotonya |
| `lib/` | three.js 0.159 dan Lenis |

Huruf Onest memakai lisensi SIL OFL (lihat `font/`).

## Kelancaran di berbagai perangkat

Di balik layar pembuka, `js/lancar.js` menguji kartu grafis perangkatnya. Yang kuat mendapat maket 3D penuh, yang lebih lemah mendapat ketajaman yang diturunkan, dan perangkat tanpa kartu grafis yang memadai mendapat gambar yang sudah jadi dari `img/diam` (maket di tiap bagian). Kalau di tengah jalan halaman melambat, `penjaga` menurunkan bebannya sendiri.

Kalau bentuk 3D-nya diubah, gambar jadinya perlu dibuat ulang. Angka `?v=` di `index.html` perlu diganti setiap kali file CSS atau JS berubah, supaya pengunjung lama tidak memakai campuran versi.

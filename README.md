# Mancing Mania — Strike Nusantara

Prototipe fase 1–6 untuk satu layar besar dan satu HP. Satu lokasi Rawa Pening, nila, mujair dan gabus. Berat 300–1.500 g dipakai sebagai angka simulasi.

## Docker Compose

Untuk jaringan lokal, jalankan dari mesin dengan Docker Compose v2.

```sh
git clone https://github.com/arifsetwn/mancing-mania.git
cd mancing-mania
docker compose up -d --build --wait
docker compose ps
```

Buka TV melalui alamat LAN mesin Docker, misalnya `http://192.168.1.50:5173`. QR mengikuti alamat peramban TV. Jika TV memakai localhost, tetapkan BASE_URL ke alamat LAN yang bisa dijangkau HP. Port bawaan 5173 dipublikasikan di semua antarmuka. Untuk mengganti port, gunakan `HTTP_PORT=8080 docker compose up -d --build --wait`.

### Server dengan HTTPS

1. Salin `.env.example` ke `.env`. Ganti BASE_URL menjadi alamat publik lengkap seperti `https://mancing.example.com` tanpa path. Gunakan BIND_IP=127.0.0.1 bila reverse proxy berjalan di host yang sama.
2. Jalankan perintah Compose di atas. Arahkan reverse proxy ke `http://127.0.0.1:5173` dengan Host asli, dukungan WebSocket di path / dan sertifikat tepercaya. Jika memakai platform berbasis Dockerfile, gunakan port internal 5173 dan set BASE_URL pada platform. Terminasi TLS di proxy.
3. Periksa `/healthz` untuk respons `ok`. Buka situs dari TV lalu pindai QR dengan HP. Untuk pengujian tambahan dari checkout yang sudah menjalankan npm ci, gunakan `TEST_URL=https://mancing.example.com node tests/docker.js`.
4. Jalankan satu replika. Sesi disimpan di memori dan hilang saat restart. Untuk akses internet, batasi akses dan laju permintaan di proxy. Prototipe belum diuji untuk layanan publik berskala besar.

Lihat log dengan `docker compose logs -f game`. Perbarui dengan `git pull --ff-only` dan `docker compose up -d --build --wait`. Hentikan dengan `docker compose down`.

## Mulai tanpa Docker

Gunakan Node.js 22 dan Wi-Fi privat yang sama di laptop dan HP. Jalankan dari folder proyek.

```sh
npm ci
npm run dev
```

1. Buka alamat TV yang dicetak terminal di laptop, tampilkan ke TV melalui HDMI. Biarkan halaman TV di depan dan tekan ⛶ untuk layar penuh. Suara bisa diaktifkan per layar.
2. Pindai QR lewat kamera HP atau buka alamat berakhiran /hp dan ketik kode enam digit. Jika QR mengarah ke adaptor jaringan lain, jalankan ulang dengan BASE_URL yang sesuai, misalnya `BASE_URL=http://192.168.1.50:5173 npm run dev`. Gunakan alamat IP laptop saat ini.
3. Ketuk **Uji pelampung**. Pelampung melompat di TV dan HP menampilkan waktu bolak-balik sampai TV menggambar respons. Angka di pojok atas hanya waktu bolak-balik ke server.
4. Pilih **Pakai sentuhan** untuk langsung bermain lewat HTTP. Tekan **Lempar**, tunggu **Angkat!**, lalu tekan **Kaitkan** dalam tiga detik.
5. Putar gulungan ke arah mana pun atau tahan tombol kuning. Lepas saat muncul **Kendurkan**. Mulai lagi saat ikan tenang. Senar putus jika tegangan bertahan di 100% selama 1,5 detik.
6. Pilih **Lempar lagi** di HP atau **Akhiri sesi** di TV. Kode yang belum dipakai diperbarui setelah lima menit. Jika koneksi WebSocket terputus, halaman HP mencoba menyambung ulang dengan sesi yang sama selama ruang masih tersedia (60 detik).

Untuk mencoba sendiri, buka TV dan /hp di dua jendela Chrome yang terlihat berdampingan. Hindari tab TV di latar belakang karena simulasi mengikuti frame TV. Hentikan server dengan Ctrl+C.

## Mode gerakan

Gunakan HTTPS dengan sertifikat yang dipercaya kedua perangkat dan mencakup nama host atau IP yang digunakan. Server menerima jalur sertifikat PEM lewat variabel lingkungan berikut. Ganti alamat dan jalur sesuai lingkungan. Jangan bagikan kunci privat.

```sh
KEY=certs/key.pem CERT=certs/cert.pem BASE_URL=https://192.168.1.50:5173 npm run dev
```

Pegang HP tegak dalam orientasi potret dengan ujung atas sedikit terangkat, beri ruang di sekitar pemain, lalu pilih **Pakai gerakan** dan izinkan sensor. Tahan posisi nyaman sebentar untuk kalibrasi. Turunkan ujung sekitar 15–20° untuk melempar, kembali ke posisi awal, lalu angkat sekitar 15–20° saat sambaran. Gunakan **Jeda** untuk kalibrasi ulang atau beralih ke sentuhan. Tidak perlu mengayun keras. Jika sensor tidak tersedia, aplikasi kembali ke sentuhan. Getaran bergantung pada dukungan perangkat. Petunjuk visual tetap aktif.

## Verifikasi

- `npm test` menjalankan simulasi Node tanpa server.
- `npm run test:browser` memerlukan Google Chrome dan server aktif pada localhost port 5173. Atur TEST_URL jika berbeda. Uji membuka halaman TV dan dua klien, memakai input orientasi sintetis, serta menulis tangkapan layar ke /tmp.
- Uji fisik yang masih diperlukan meliputi pemindaian QR dari TV, kenyamanan kalibrasi duduk dan berdiri, getaran, suara, serta respons melalui Wi-Fi pada Android dan iPhone. Catat model, versi peramban, mode, dan waktu respons. Hasil Chrome desktop tidak mewakili sensor perangkat tersebut.

Lihat [PRD](PRD.md) dan [rencana fase](fase/01.md). Prototipe menggunakan sesi dalam memori untuk jaringan lokal, tanpa akun atau penyimpanan permanen.

## Bermain bersama

Pilih Latihan atau Satu Keluarga, Satu Ember sebelum memilih gerakan atau sentuhan. Tanpa pilihan tambahan, game memakai mode Santai. Latihan bisa dilewati dan diulang dari hasil. Gunakan Ganti pemain untuk menonaktifkan lemparan sampai pemain baru menekan Siap.

Pada mode ember, kumpulkan tiga jenis ikan dalam enam lemparan. Duplikat pertama memberi satu bonus. Ikuti arah Raja Rawa dengan benar minimal dua dari tiga kali. Dalam mode Santai, setelah tangkapan pertama ada peluang 10% mendapat benda. Jepret menyimpan kartu pose sementara selama sesi. Lihat [status validasi](docs/validasi.md) sebelum uji lapangan.

## Latar Rawa Pening

Gunakan pilihan suasana di bagian atas TV. Siang adalah bawaan. Otomatis berganti dari pagi ke siang, senja, malam dan kembali ke pagi selama empat menit. Hujan dipilih terpisah. Pilihan tersimpan di peramban TV. Kurangi gerak atau preferensi pengurangan gerak sistem membekukan latar. Kontroler HP tetap memakai ilustrasi statis. Jalankan `node tests/lake.js` saat server aktif untuk memeriksa perubahan frame dan pengurangan gerak.

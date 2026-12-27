# Rencana dua pemain — Duel Rawa Pening

**Status usulan.** Satu TV menampilkan satu danau. Dua pemain memakai HP masing-masing dan memancing bersamaan di sisi kiri dan kanan. Target awal adalah pertandingan lokal yang selesai dalam sekitar tiga menit. [Derbi Si Mungil](08.md) tetap menjadi pilihan bergiliran dengan satu HP.

## 1. Alur bermain

1. Di TV, pilih **2 Pemain** sebelum menyambungkan HP. Mode awal tetap **1 Pemain**.
2. Kedua pemain memindai QR yang sama atau memasukkan kode enam digit. HP pertama mendapat **P1 · Kiri** dengan simbol lingkaran biru, HP kedua mendapat **P2 · Kanan** dengan simbol segitiga jingga. Label, bentuk, dan warna juga muncul di TV.
3. Setiap pemain memilih sentuhan atau gerakan, mengatur posisi nyaman, lalu mengetuk **Siap**. Tampilkan pengingat untuk memberi jarak antarpemain. TV menghitung mundur tiga detik setelah keduanya siap.
4. Pemain melempar, mengaitkan ikan, dan menggulung secara mandiri. Pemain yang selesai lebih dulu melihat hasil di sisinya sambil menunggu lawan. TV tetap memperlihatkan aksi lawan.
5. Setelah tiga ronde, TV menampilkan poin per ronde, pemenang, dan pilihan **Main lagi** atau **Kembali ke menu**. Main lagi memerlukan persetujuan keduanya dan tidak memerlukan pemindaian ulang.

## 2. Aturan duel yang diusulkan

- Satu lemparan per pemain per ronde, maksimal 45 detik sejak aba-aba mulai. Tampilkan peringatan pada lima detik terakhir. Jika waktu habis, tangkapan yang belum didaratkan tidak menghasilkan poin.
- TV mengundi satu urutan nila, mujair dan gabus untuk satu pertandingan. Kedua pemain mendapat spesies, pola perlawanan, dan jeda sambaran yang sama, dihitung dari pelampung masing-masing jatuh. Jarak dikunci 10 m. HP menjelaskan alasan penguncian. Pengaturan 5–15 m tetap tersedia di mode santai.
- Tangkapan berhasil bernilai **1 poin**. Keduanya bisa mendapat poin dalam ronde yang sama. Jika skor akhir sama dan keduanya punya tangkapan, pemenang ditentukan dari jumlah waktu pada ronde yang sama-sama berhasil, dihitung dari aba-aba mulai hingga ikan didaratkan. Jika tidak ada ronde pembanding atau selisih total di bawah 0,5 detik, hasil seri. Skor 0–0 menawarkan ulang pertandingan.
- Contoh hasil 2–2 dengan keberhasilan bersama hanya di ronde kedua. P1 selesai dalam 22 detik dan P2 dalam 25 detik pada ronde itu. P1 menang. Setiap ronde memiliki peluang 50% mendapat benda kocak yang sama untuk kedua pemain. Benda yang berhasil diangkat bernilai satu poin tanpa lemparan tambahan. Berat dan gelar tidak memengaruhi skor.

## 3. Tampilan dan suara

```text
  ● P1 · 1 poin           Ronde 2/3 · 0:28          ▲ P2 · 0 poin
  GULUNG                                             KENDURKAN
  6,2 m   ███░░ 54%                            4,1 m   ████░ 82%

           joran kiri        satu danau         joran kanan
                 pelampung              pelampung
```

- Pertahankan satu latar dan satu kanvas permainan. Batasi gambar setiap joran, senar, ikan, dan panel sambaran pada separuh layar masing-masing. Gunakan satu kelompok bayangan ikan per sisi dengan jumlah total dibatasi pada mode Ringan.
- HP hanya menampilkan status sendiri. Getaran mengikuti sambaran dan tegangan pemain tersebut. Putar satu musik bersama di TV dan efek lokal di HP. Jika TV belum bisa memutar audio, tawarkan musik di satu HP. Pertahankan perilaku audio pemain tunggal.
- Saat keduanya mendapat sambaran bersamaan, kedua instruksi **Angkat!** tetap terlihat. Perayaan layar penuh hanya muncul setelah pertandingan selesai.

## 4. Tahapan implementasi

| Tahap | Pekerjaan dan berkas utama | Bukti selesai |
|---|---|---|
| A · Koneksi | Ubah satu hp, token dan timer di server.js menjadi dua slot khusus duel. Server menetapkan identitas pengirim. Tambahkan lobi di public/index.html, app.js dan style.css. | Dua HP terhubung melalui satu kode, HP ketiga ditolak. Mode tunggal tetap menolak HP kedua. |
| B · Aturan | Buat public/duel.js sebagai pengatur ronde di TV dengan dua instans Game. Pisahkan hasil acak di game.js dan family.js dari aturan duel. Gunakan satu jam simulasi dan versi ronde. | Uji waktu habis, dua sambaran bersamaan, 0–0, seri, penentuan pemenang dan main ulang secara deterministik. |
| C · Kontrol | Pisahkan mode sensor, arah joran, kecepatan gulungan, versi aksi dan kalibrasi per slot. Server meneruskan aksi hanya ke TV dan status pribadi hanya ke pemilik slot. | P1 memakai gyro saat P2 memakai sentuhan. Menggulung atau menggerakkan satu HP tidak mengubah joran lawan. |
| D · Visual | Pisahkan pembersihan kanvas dari penggambaran pemain di scene.js. Simpan perataan gerak dan waktu frame per joran. Sesuaikan anime.js, lake.js, menu.js dan audio.js untuk dua sisi. | Dua pemain bisa berada pada tahap berbeda tanpa gambar, suara atau instruksi saling menimpa. |
| E · Pemulihan | Bekukan kedua permainan, timer dan skor saat satu HP terputus atau masuk latar belakang. Hentikan gulungan. Simpan slot selama 60 detik dengan token masing-masing. | Pemain kembali ke sisi semula. Kedua pemain menekan Siap, lalu hitung mundur tiga detik. Aksi lama dibuang. Jika waktu habis, batalkan duel tanpa memberi kemenangan dan kembali ke lobi. |
| F · Performa dan rilis | Tambahkan tests/duel.test.js, tes Chrome satu TV dengan dua HP dan satu klien tambahan, serta skenario duel di tests/performance.js. | Semua kriteria bagian 5 terpenuhi sebelum mode serentak dirilis. |

**Urutan kerja** A → B → C → D → E → F. Setelah C, lakukan uji dua kontroler dengan tampilan sederhana sebelum mengerjakan animasi. Ukur performa sejak D. Server tetap satu replika dan TV tetap menghitung hasil. Saat TV ditutup, akhiri sesi kedua HP.

## 5. Kriteria penerimaan

- [ ] Uji QR dan kode manual, dua HP masuk hampir bersamaan, slot penuh, dan pengakhiran sesi.
- [ ] Mainkan tiga ronde lengkap, termasuk satu pemain gagal, keduanya berhasil, senar putus, waktu habis dan seri. Pastikan poin diberikan sekali per ronde.
- [ ] Putuskan salah satu HP saat sambaran dan saat tegangan kritis. Uji kedua HP terputus, pemulihan sebelum 60 detik, serta kedaluwarsa. Tidak ada waktu permainan yang hilang saat jeda.
- [ ] Uji tiga pertandingan berturut-turut pada TV 2 GB dengan Android dan iPhone. Catat FPS per detik, waktu respons p95 per HP dan putus koneksi. Target mode Ringan minimal 30 fps rata-rata selama tarik ulur dan p95 maksimal 150 ms per HP. Periksa keterbacaan dari jarak tiga meter.
- [ ] Jika target meleset, kurangi partikel dan pembaruan latar sebelum mengurangi frekuensi input. Uji ulang dua ikan meronta bersamaan.
- [ ] Jalankan regresi satu pemain termasuk slider, gyro, musik, pemulihan koneksi, mode ember dan album. Simulasi Chrome melengkapi pengujian perangkat fisik.

## 6. Pengembangan berikutnya

Setelah duel stabil, uji **Keroyok Raja Rawa**. Kedua pemain menarik satu ikan besar, bergantian menggulung saat senar rekannya tegang. Gunakan kembali lobi, identitas slot, dan pemulihan koneksi. Mode ini di luar rilis duel pertama.

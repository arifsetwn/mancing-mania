# Validasi keluarga · fase 4–6

**Status rilis masih ditahan.** Belum ada hasil dari keluarga atau perangkat fisik. Fase 6 tersedia untuk eksperimen internal. Uji mode ember terlebih dahulu, lalu benda kejutan dan pose pada sesi terpisah.

## Bukti otomatis

- npm test menguji waktu simulasi, tiga pola ikan, gelar bertumpuk, latihan, bonus ember, Raja Rawa, sandal, album dan jeda.
- npm run test:browser menguji tautan sesi dan kode manual, penolakan HP kedua, izin ditolak, orientasi sintetis, dua arah gulungan, tiga hasil, album, serah terima, akhir sesi dan kode lama.
- Chrome headless pada satu komputer, TV 1366 × 768 dan kontroler 390 × 844. Satu sesi menghasilkan p95 20 ms dari aksi HP hingga konfirmasi frame TV kembali ke HP dan minimum 60 fps pada interval satu detik saat tarik ulur. Angka ini mencakup perjalanan balik pesan dan tidak mengukur waktu piksel muncul pada panel TV. Belum mewakili jaringan Wi-Fi antargawai.
- Jalankan node tests/recovery.js untuk A07 dan node tests/expiry.js untuk batas 60 detik. Server harus aktif.

## Uji lapangan

Gunakan [lembar anonim](keluarga.csv) bersama bagian 9–10 [PRD](../PRD.md). Satu baris per keluarga. Jangan isi kolom yang belum diamati. Mulai dari QR, lalu Latihan dan tiga lemparan mandiri. Posisikan penonton sekitar tiga meter dari TV. Amati tebakan spontan dan keputusan bermain ulang sebelum memberi arahan. Catat masalah sensor, gerakan yang terlalu besar, kegagalan sambungan dan penyebab kegagalan tangkapan.

Periksa A01–A12 pada kombinasi Android dan iPhone yang diuji. Ukur p95 dan fps per kombinasi. Ulangi skenario dengan suara mati, sensor ditolak dan perpindahan aplikasi. Rilis hanya jika seluruh kriteria bagian 10 terpenuhi.

## Spesies

[Mujair dan gabus pada penelitian UGM](https://etd.repository.ugm.ac.id/penelitian/detail/180741) dan [nila pada penelitian Undip](https://eprints2.undip.ac.id/id/eprint/44633/) mendukung pemilihan spesies. Rentang 300–1.500 gram adalah parameter permainan sementara. Verifikasi bobot per spesies masih diperlukan sebelum publikasi.

Uji sambungan ulang Chrome berhasil saat sambaran dan tegangan kritis dengan tombol dilepas saat terputus. Uji kedaluwarsa menolak kode lama setelah 60.012 ms.

# Mancing Mania — Strike Nusantara

**Dokumen kebutuhan produk (PRD) · Draf 0.4 · Usulan untuk prototipe dan MVP**

## 1. Pengalaman yang ingin dicapai

Di TV, pelampung bergoyang di antara rumpun eceng gondok Rawa Pening. HP bergetar dua kali. Pemain mengangkat ujung HP sedikit dan joran di TV melengkung. Saat ikan meronta, anak yang menonton berseru, “Lepas dulu!” Pemain berhenti menggulung, menunggu senar mengendur, lalu menggulung lagi. Begitu ikan terangkat, seluruh keluarga bisa melihat jenis ikan dan beratnya di TV.

**Janji produk** adalah menghadirkan sensasi memancing bersama di ruang keluarga. Pemain menggunakan HP sebagai joran sekaligus gulungan. Orang yang menonton bisa membaca situasi dan ikut memberi arahan tanpa melihat layar HP.

### Sasaran pengguna

- **Pemain kasual dan keluarga** ingin langsung bermain dalam sesi 5–10 menit tanpa membeli kontroler khusus.
- **Pemain pemula** perlu memahami kapan harus mengangkat joran dan berhenti menggulung melalui contoh singkat.
- **Penonton** perlu melihat tanda sambaran, kondisi senar, dan hasil tangkapan dari sofa.

Keberhasilan pertama yang dicari adalah satu keluarga bisa menyambungkan HP, menangkap ikan, lalu menyerahkan giliran tanpa bantuan fasilitator.

## 2. Keputusan lingkup

Konsep utama mencakup kontrol gerak, getaran, gulungan sentuh, tegangan senar, visual anime, dan lima lokasi Nusantara. Pembagian rilis, platform, angka permainan, serta target uji di bawah merupakan usulan awal yang perlu divalidasi.

| Tahap | Cakupan | Syarat untuk lanjut |
|---|---|---|
| Prototipe | Satu adegan Rawa Pening, satu ikan, satu HP dan satu layar besar, seluruh siklus memancing | Pemain bisa memahami sambaran dan mengendalikan tegangan dengan perhatian utama di TV |
| MVP keluarga | Rawa Pening, enam jenis ikan, tutorial, mode sentuh penuh, pemulihan koneksi, pergantian giliran, Tebak Ikan, dan gelar tangkapan | Memenuhi kriteria penerimaan dan target uji keluarga pada bagian 9–10 |
| Ekspansi | Empat lokasi tambahan, buku koleksi, ikan legendaris, peningkatan joran, kompetisi | Prioritas ditentukan dari hasil uji dan alasan pemain kembali bermain |

MVP memakai satu HP aktif. Keluarga bermain bergantian dengan menyerahkan HP. Akun, penyimpanan lintas perangkat, transaksi, papan peringkat daring, dan permainan serentak berada di luar MVP.

### 2.1. Urutan development

Setiap tautan membuka daftar pekerjaan dan kriteria selesai. Fase 1–5 berjalan berurutan. **Prototipe siap dimainkan pada akhir fase 3** dan **MVP siap rilis terbatas setelah fase 5 lulus uji**.

| Fase | Hasil yang bisa didemonstrasikan |
|---|---|
| [Fase 1 · Koneksi HP dan TV](fase/01.md) | Satu HP bisa mengendalikan layar TV. |
| [Fase 2 · Memancing dengan sentuhan](fase/02.md) | Satu ikan nila bisa ditangkap dari awal sampai akhir di Rawa Pening. |
| [Fase 3 · HP sebagai joran](fase/03.md) | Prototipe lengkap bisa dimainkan sambil duduk atau berdiri. |
| [Fase 4 · Pengalaman keluarga](fase/04.md) | Keluarga bisa belajar, menebak ikan dan berganti pemain dalam satu sesi. |
| [Fase 5 · Validasi dan rilis MVP](fase/05.md) | Versi keluarga siap diuji secara terbatas setelah memenuhi sasaran PRD. |
| [Fase 6 · Mode keluarga dan tangkapan kocak](fase/06.md) | Keluarga punya tujuan bersama dan bisa mendapat kejutan di kail. |
| [Fase 7 · Lokasi Nusantara dan progres](fase/07.md) | Pemain bisa menjelajah lima lokasi dan melengkapi koleksi. |
| [Fase 8 · Kompetisi keluarga](fase/08.md) | Keluarga bisa bertanding dengan aturan yang sama. |

Fase 6–8 adalah pilihan ekspansi setelah MVP. Dahulukan uji mode Satu Keluarga, Satu Ember. Lokasi baru dan kompetisi bergiliran dapat dikembangkan terpisah sesuai hasil uji. Tangkapan kocak tetap di fase 6 sesuai lingkup sebelumnya.

Gunakan bagian 3–10 sebagai acuan aturan permainan dan pengujian. Tandai pekerjaan selesai setelah demonstrasi berhasil dan catat perangkat, hasil uji, serta masalah yang masih terbuka pada dokumen fase terkait.

## 3. Memulai permainan

Usulan platform awal adalah aplikasi web pada laptop yang tersambung ke TV melalui HDMI dan halaman kontroler di peramban HP. Dukungan peramban bawaan Smart TV perlu diuji terpisah.

1. Pemilik sesi membuka halaman permainan di layar besar. TV menampilkan kode QR, alamat pendek, dan kode enam digit.
2. Pemain memindai QR atau memasukkan kode. Kedua layar menampilkan **Terhubung**. HP lain yang mencoba masuk mendapat pesan **Joran sedang dipakai**.
3. HP menawarkan **Pakai gerakan** dan **Pakai sentuhan**. Permintaan izin sensor hanya muncul setelah pemain memilih gerakan. Jika izin ditolak atau sensor tidak tersedia, tampilkan pilihan sentuh tanpa mengulang penyambungan.
4. TV mengingatkan pemain untuk menggenggam HP dengan mantap, memberi jarak dari orang lain, dan memakai gerakan kecil. Pemain boleh duduk atau berdiri.
5. Untuk mode gerak, pemain memegang HP pada posisi nyaman lalu mengetuk **Siap** untuk menetapkan posisi awal. Tersedia **Atur ulang posisi** saat jeda.
6. TV mencontohkan satu tindakan pada satu waktu. Lemparan pertama memulai tutorial yang langsung menghasilkan tangkapan jika pemain mengikuti petunjuk. Pemain dapat melewati atau mengulang tutorial.

## 4. Siklus memancing

| Tahap | Tindakan di HP | Respons di TV | Aturan perpindahan |
|---|---|---|---|
| Siap | Ayunkan HP perlahan ke depan atau ketuk **Lempar** | Ujung joran mengikuti gerakan, kail meluncur dan air beriak | Terima satu lemparan, abaikan gerakan lanjutan sampai pelampung stabil |
| Menunggu | Pegang HP dengan santai | Pelampung mengapung, riak kecil memberi petunjuk | Setelah 3–8 detik, ikan menyambar. Gerakan dini tidak membatalkan lemparan |
| Sambaran | Rasakan dua getaran pendek, lalu angkat ujung HP atau ketuk **Kaitkan** | Pelampung tenggelam, terdengar cipratan dan muncul **Angkat!** | Beri waktu 3 detik. Jika terlambat, ikan lepas dan pemain bisa langsung melempar lagi |
| Tarik ulur | Putar gulungan dengan ibu jari, berhenti saat ikan meronta | Joran melengkung, jarak ikan dan tegangan berubah, muncul **Gulung** atau **Kendurkan** | Ikan tertangkap saat jarak mencapai nol. Tegangan berlebih yang bertahan membuat senar putus |
| Hasil | Pilih **Lempar lagi** atau **Ganti pemain** | Tampilkan ikan, nama, berat, dan rekor sesi. Jika gagal, tampilkan penyebab dan satu saran | Kembali ke posisi siap tanpa memindai ulang QR |

**Ganti pemain** menampilkan layar serah terima dan menonaktifkan gerakan sampai pemain berikutnya menekan **Siap**. Rekor sesi tetap ada. **Akhiri sesi** menghapus rekor sementara, memutus kontroler, dan membatalkan kode lama.

### Aturan tarik ulur

Nilai berikut menjadi titik awal untuk uji rasa bermain. Simulasi dihitung berdasarkan waktu agar laju permainan konsisten pada perangkat dengan kecepatan tampilan berbeda.

- Ikan mulai pada jarak 10 meter dengan tegangan 25 dari 100. Satu putaran penuh per detik menghasilkan laju gulung maksimum. Putaran lebih cepat tidak memberi keuntungan.
- Saat ikan tenang, gulungan penuh mendekatkan ikan 1 meter per detik dan menambah 8 poin tegangan per detik. Berhenti menggulung mengurangi 24 poin per detik.
- Saat ikan meronta, gulungan penuh hanya mendekatkan ikan 0,25 meter per detik dan menambah 32 poin per detik. Berhenti menggulung mengurangi 12 poin per detik. Ikan tidak menjauh pada MVP.
- Untuk kecepatan di antara diam dan maksimum, hitung perubahan secara linear. Batasi tegangan pada 0–100. Senar kendur tidak menggagalkan tangkapan pada MVP.
- Pada 0–69 tampilkan **Gulung** saat tenang. Mulai 70 atau ketika ikan meronta, tampilkan **Kendurkan — berhenti menggulung**. Mulai 90, tambahkan ikon bahaya dan bunyi peringatan.
- Senar putus setelah 1,5 detik berturut-turut pada 100. Timer kembali ke nol begitu tegangan turun. Jika jarak mencapai nol bersamaan dengan batas putus, berikan tangkapan kepada pemain.
- Tutorial memakai jendela sambaran 6 detik dan menahan tegangan maksimum di 95. Pada peringatan pertama, tunggu pemain berhenti menggulung sebelum melanjutkan latihan.

**Contoh keputusan pemain.** Saat tegangan 60 dan ikan mulai meronta, terus menggulung selama satu detik menaikkan tegangan menjadi 92. Berhenti selama dua detik menurunkannya menjadi 68. Begitu ikan tenang, TV kembali memberi aba-aba menggulung.

## 5. Desain dua layar

### TV sebagai pusat perhatian

- Gunakan komposisi lanskap 16:9 bergaya anime dengan joran di bagian bawah, pelampung dekat pusat layar, serta latar berlapis yang bergerak pelan. Sisakan area air yang bersih di sekitar pelampung.
- Selama tarik ulur, tempatkan indikator tegangan dan jarak dekat titik aksi. Tampilkan satu instruksi besar pada satu waktu. Ikon, teks, dan suara mendampingi perubahan warna.
- Bedakan riak biasa dari sambaran melalui pelampung yang tenggelam penuh. Turunkan volume suasana saat aba-aba berbunyi. Sediakan pengaturan suara dan pengurangan guncangan kamera.
- Pada hasil, tampilkan ilustrasi ikan dengan skala yang mudah dilihat dari sofa. Contoh pesan gagal ialah “Senar putus. Berhenti menggulung saat ikan meronta.”

### HP sebagai joran

- Gunakan orientasi potret. Letakkan gulungan besar di separuh bawah layar dengan penanda yang mengikuti jari. Terima putaran searah maupun berlawanan jarum jam. Sentuhan diam dan ketukan berulang tidak dihitung sebagai putaran.
- Sediakan alternatif **Tahan untuk menggulung** dengan laju maksimum. Melepas jari langsung menghentikan gulungan. Alternatif ini juga tersedia bagi pengguna kontrol gerak.
- Bedakan dua getaran pendek untuk sambaran dari getaran berselang saat tegangan berbahaya. Jika getaran tidak tersedia atau dimatikan, tampilkan aba-aba visual di kedua layar dan suara di TV.
- Sediakan **Jeda** di luar area gulungan. Selama jeda, bekukan waktu, jarak, dan tegangan. Lanjutkan setelah hitung mundur tiga detik.

## 6. Lokasi dan ikan

| Lokasi | Arah visual anime | Variasi permainan yang diusulkan |
|---|---|---|
| Rawa Pening | Kabut pagi, eceng gondok, siluet pegunungan | Air tenang dan pola tarikan mudah dibaca untuk belajar |
| Danau Toba | Danau luas, lereng hijau, cahaya sore | Ikan berenang lebih jauh sehingga pemain mengatur ritme gulungan |
| Waduk Gajah Mungkur | Tepian berbukit, perahu kecil, pantulan jingga | Titik lempar berganti di sekitar struktur perairan |
| Raja Ampat | Gugusan karst, air biru jernih, bayangan ikan | Pemain memilih sasaran dari kawanan yang terlihat |
| Pantai Selatan | Ombak bergulung, tebing, buih putih | Pemain menyesuaikan waktu menggulung dengan jeda ombak |

Kandidat ikan Rawa Pening berikut digunakan untuk desain permainan. Validasi kesesuaian spesies dan rentang berat dengan sumber lokal sebelum publikasi. Pola tarikan merupakan aturan permainan.

| Kandidat | Tenang / meronta | Tujuan desain |
|---|---|---|
| Nila | 5 / 1 detik | Ikan tutorial dengan jeda panjang |
| Mujair | 4 / 1,5 detik | Melatih pemain membaca peringatan |
| Gabus | 3 / 2 detik | Menguji kesabaran saat tarikan berlangsung lama |
| Lele | 2,5 / 1 detik | Tarikan pendek yang sering berulang |
| Patin | 4,5 / 2,5 detik | Perlawanan panjang setelah jeda |
| Gurame | 5,5 / 1,5 detik | Memberi waktu panjang untuk menggulung |

Mulai setiap pertarungan dalam kondisi tenang. Setelah tutorial, pilih keenam jenis dengan peluang sama. Beri tanda melalui gerakan ikan setengah detik sebelum meronta. Catat rekor berat per jenis agar ikan kecil tetap menarik untuk ditangkap.

### 6.1. Keseruan bersama keluarga

Dua fitur pertama masuk usulan MVP. Keduanya memanfaatkan waktu tunggu dan layar hasil agar keluarga bisa ikut bermain tanpa HP tambahan. Keduanya aktif setelah tutorial.

#### Tebak Ikan — penonton ikut main

Saat pelampung stabil, bayangan ikan melintas di bawah air. TV menampilkan nama nila, mujair, gabus, lele, patin, dan gurame. Siapa pun boleh meneriakkan tebakannya. Bentuk bayangan mengikuti ikan yang sudah dipilih untuk lemparan itu. Sesekali hanya ekornya yang terlihat.

- Hilangkan pilihan begitu ikan menyambar agar aba-aba **Angkat!** mudah dibaca.
- Saat berhasil, tampilkan bayangan yang berubah menjadi ilustrasi ikan di layar hasil. Jika ikan lepas, perlihatkan sekilas ikan yang kabur di samping saran untuk mencoba lagi.
- Tebakan dilakukan secara lisan tanpa mikrofon, pencatatan skor, atau tambahan waktu tunggu. Pemain solo bisa langsung fokus pada pelampung.

#### Gelar tangkapan — ikan kecil pun bisa jadi bahan cerita

Berikan satu gelar di layar hasil berdasarkan cara pemain menangkap ikan. Gunakan urutan berikut jika beberapa syarat terpenuhi sekaligus.

| Gelar | Pemicu | Perayaan di TV |
|---|---|---|
| **Nyaris Putus!** | Tegangan pernah mencapai 100 dan ikan tetap tertangkap | Ikan muncul dengan seutas senar kusut di kepala |
| **Si Kilat** | Pemain mengaitkan ikan dalam 0,8 detik sejak sambaran | Kilatan bergaya komik membingkai ikan |
| **Tangan Dingin** | Tegangan selalu di bawah 70 | Ikan berpose memakai kacamata hitam |
| **Bintang Rawa** | Tangkapan lain | Ikan berpose di tengah percikan berbentuk bintang |

Tampilkan gelar bersama berat dan rekor. Perayaan berlangsung maksimal dua detik dan tombol lanjut langsung aktif. Gelar tidak memberi bonus berat atau poin sehingga pemain bebas memilih gaya bermain.

**Contoh satu giliran.** Bayangan panjang melintas dan dua penonton berteriak, “Gabus!” Pemain berhasil mengaitkannya, tetapi terlambat berhenti menggulung. Senar sudah di batas merah ketika semua berseru, “Lepas!” Ikan akhirnya terangkat dengan senar kusut di kepala. Sekarang giliran penonton mencoba mendapat gelar Tangan Dingin.

### 6.2. Ada Apa di Kail? — tangkapan kocak setelah MVP

Pelampung tenggelam. Joran melengkung dalam, musik makin tegang, lalu muncul … **sandal jepit sebelah**. Air menetes dari ujung sandal sebelum terdengar bunyi “plok!”. Benda tersangkut langsung di kail dan bisa terangkat tanpa seekor ikan pun.

| Benda | Kejutan saat terangkat | Komentar di TV |
|---|---|---|
| Sandal jepit kiri atau kanan | Sandal berayun lalu menampar permukaan air | “Yang sebelah masih berenang.” |
| Sepatu bot bocor | Air memancar dari lima lubang sekaligus | “Pantas berat. Isinya satu danau!” |
| Bebek karet | Memekik tiga kali setiap kali memantul | “Kwek! Kwek! STRIKE!” |
| Celana kolor polkadot | Mengembang seperti parasut lalu menutupi kamera sekejap | “Siapa yang pulang pakai sarung?” |
| Panci penyok | Tutupnya jatuh tepat di atas panci dengan bunyi gong | “Makan malam tinggal cari ikannya.” |
| Wig kribo | Mendarat di kepala pemancing saat tertiup angin | “Gaya baru, gratis!” |
| Remote TV | Saluran TV di dalam game berganti sebentar ke acara masak ikan | “Pantes dari tadi dicari!” |
| Payung terbalik | Terbuka dan menyiram pemancing dengan air tampungannya | “Hujan lokal. Satu orang saja.” |

**Aturan kemunculan yang diusulkan**

- Setelah pemain menangkap ikan pertama di luar tutorial, setiap lemparan santai punya peluang 50% mendapat benda. Benda dapat muncul berturut-turut. Di Duel, peluangnya 50% setiap ronde untuk satu benda yang sama bagi kedua pemain. Latihan dan Ember tetap khusus ikan.
- Tentukan isi kail saat melempar. Untuk benda, tampilkan bayangan samar bertanda **?** sebagai pengganti tiga pilihan Tebak Ikan. Biarkan keluarga menebak bebas sampai benda terangkat.
- Gunakan aba-aba angkat yang sama seperti saat ikan menyambar. Begitu terkait, TV menampilkan **Gulung**. Benda terasa berat tetapi tidak meronta. Tiga putaran atau tiga detik menahan tombol cukup untuk mengangkatnya tanpa risiko senar putus.
- Di Santai, berikan satu lemparan pengganti jika benda terangkat. Di Duel, beri satu poin tanpa lemparan tambahan. Benda tidak mendapat gelar ikan dan tidak masuk rekor berat atau target ember. Tampilkan tombol lanjut sejak awal lelucon agar pemain bisa melewatinya.
- Simpan sandal kiri dan kanan selama sesi, termasuk saat berganti pemain. Jika baru satu sisi ditemukan, sandal berikutnya pasti pasangannya. Saat lengkap, kedua sandal berjalan sendiri melintasi TV dan keluarga mendapat lencana **Akhirnya Bisa Pulang!** satu kali per sesi.

**Uji fitur.** Paksa kemunculan sandal kiri, ganti pemain, lalu munculkan sandal berikutnya pada lemparan selanjutnya. Pastikan sandal kanan muncul, lencana terbuka sekali, rekor ikan tetap sama, dan koleksi kembali kosong saat sesi berakhir.

### 6.3. Ide lain untuk diuji setelah MVP

| Ide | Cara bermain | Momen seru yang dicari |
|---|---|---|
| **Satu Keluarga, Satu Ember** | Kumpulkan tiga jenis ikan bersama dalam enam lemparan bergantian. Ikan duplikat mengisi satu kesempatan lempar bonus, maksimal sekali per ronde. | Seluruh keluarga mendukung pemain terakhir yang mengejar jenis yang masih kurang. |
| **Raja Rawa** | Setelah tim mengisi ember, buka satu pertarungan bonus. TV memperlihatkan arah lompatan ikan raksasa. Penonton memandu pemain memilih tombol kiri atau kanan di HP. | Penonton menjadi pemandu. Pemain solo tetap bisa membaca petunjuk yang sama di TV. |
| **Derbi Si Mungil** | Setiap orang mendapat tiga lemparan dengan urutan ikan yang sama. Ikan paling ringan yang berhasil didaratkan menang. | Keluarga justru bersorak saat ikan paling kecil muncul. |
| **Jepret Gaya!** | Saat ikan terangkat, pilih pose ilustrasi pemancing di HP. Ikan ikut meniru pose itu di kartu hasil TV. | Keluarga membuat album lucu selama sesi tanpa kamera atau foto pribadi. |

Prioritas uji berikutnya adalah **Satu Keluarga, Satu Ember** karena memberi alasan untuk menyerahkan HP dan tetap mendukung pemain berikutnya. Uji satu fitur tambahan per sesi agar pengaruhnya terhadap minat bermain ulang mudah diamati.

## 7. Keandalan dan privasi

- Layar besar mengelola status permainan, waktu, dan hasil. HP mengirim perintah yang telah ditafsirkan dari gerakan atau sentuhan. Abaikan perintah ganda, kedaluwarsa, atau dari tahap sebelumnya.
- Jika koneksi hilang atau HP masuk latar belakang, hentikan gulungan dan jeda otomatis. Simpan keadaan selama 60 detik. Saat tersambung kembali, tampilkan **Lanjutkan** dan hitung mundur. Setelah batas waktu, kembali ke layar penyambungan dengan kode baru.
- Kode yang belum dipakai berlaku lima menit dan dapat diperbarui dari TV. Pemilik sesi dapat melepaskan HP aktif. Kode yang telah dipakai tidak menerima HP kedua.
- Proses data gerak di HP. Jangan menyimpan rekaman sensor mentah, gambar kamera, atau nama pemain. Rekor MVP hanya tersimpan selama sesi.
- Target awal pada jaringan uji adalah respons visual TV dalam 150 milidetik pada persentil ke-95 sejak input dikenali HP, serta tampilan minimal 30 fps selama pertarungan. Catat hasil per kombinasi perangkat dan jaringan.

## 8. Pengembangan setelah MVP

1. **Buku koleksi** menyimpan ilustrasi, lokasi, dan rekor berat tiap ikan. Tentukan cara menyimpan profil keluarga sebelum merilis progres permanen.
2. **Ikan legendaris** memiliki petunjuk kemunculan dan pola tarikan khas tiap lokasi. Beri petunjuk berikutnya setelah percobaan gagal.
3. **Peningkatan joran** membuka pilihan antara gulungan lebih cepat dan senar lebih toleran. Uji agar pemain tetap perlu membaca tegangan.
4. **Kompetisi keluarga** dimulai dengan tiga lemparan per pemain secara bergiliran memakai urutan ikan yang sama. Uji permainan serentak dengan beberapa HP setelah sinkronisasi satu kontroler stabil.

## 9. Kriteria penerimaan MVP

| ID | Skenario uji | Hasil yang harus terlihat |
|---|---|---|
| A01 | Sambungkan melalui QR lalu ulangi di sesi baru dengan kode manual | Kedua cara membuka kontroler yang benar. HP kedua tidak mengambil alih |
| A02 | Tolak akses sensor dan nonaktifkan getaran serta suara | Pemain dapat menangkap ikan dengan sentuhan dan petunjuk visual saja |
| A03 | Ayunkan sekali, ubah pegangan saat menunggu, lalu angkat saat sambaran | Hanya satu kail dilempar dan ikan terkait pada tahap yang tepat |
| A04 | Lewatkan jendela sambaran | Muncul alasan gagal dan pemain dapat langsung mencoba lagi |
| A05 | Gulung dengan kedua arah secara terpisah, kemudian angkat jari | Kedua arah mendekatkan ikan dan gulungan berhenti ketika jari terangkat |
| A06 | Pertahankan tegangan 100 selama 1 detik lalu berhenti. Ulangi selama 1,5 detik penuh | Percobaan pertama dapat diselamatkan. Percobaan kedua memutus senar di luar tutorial |
| A07 | Putuskan koneksi saat sambaran dan saat tegangan kritis | Tidak ada kegagalan selama jeda. Sambung ulang dalam 60 detik memulihkan waktu dan keadaan yang tersisa |
| A08 | Pilih ganti pemain dan serahkan HP | Gerakan saat berpindah tangan tidak melempar kail. Rekor tetap tampil |
| A09 | Akhiri sesi lalu coba kode sebelumnya | Kode lama ditolak dan sesi baru tidak menampilkan rekor lama |
| A10 | Mainkan tiap jenis ikan sampai tertangkap | Pola tarikan sesuai tabel, hasil menampilkan jenis dan berat, rekor hanya berubah jika lebih berat |
| A11 | Setelah tutorial, coba satu tangkapan berhasil dan satu gagal | Bayangan cocok dengan ikan yang terungkap, pilihan hilang saat sambaran, dan permainan tidak menunggu jawaban |
| A12 | Tangkap ikan dengan beberapa syarat gelar sekaligus | Hanya gelar berprioritas tertinggi yang muncul. Pemain bisa langsung berganti giliran |

## 10. Rencana validasi dan keputusan rilis

Uji formatif bersama 10 keluarga, masing-masing dengan satu pemain baru dan satu penonton yang berganti peran. Gunakan kombinasi HP Android dan iPhone. Catat mode kontrol setiap peserta agar masalah gerak tidak tertutup oleh keberhasilan mode sentuh.

| Indikator | Target awal |
|---|---|
| Dari QR muncul hingga HP terhubung | Minimal 9 dari 10 keluarga selesai dalam 60 detik tanpa bantuan |
| Dari status siap hingga tangkapan pertama, termasuk tutorial | Minimal 8 dari 10 pemain baru berhasil dalam 3 menit |
| Pemahaman setelah tutorial | Minimal 8 dari 10 pemain baru menangkap ikan dalam tiga lemparan mandiri |
| Keterbacaan TV dari jarak sekitar 3 meter | Minimal 8 dari 10 penonton dapat menyebutkan kapan harus berhenti menggulung |
| Keterlibatan penonton | Minimal 6 dari 10 keluarga spontan menebak ikan dalam tiga lemparan pertama setelah tutorial tanpa arahan fasilitator |
| Minat bermain ulang | Minimal 7 dari 10 keluarga memilih satu giliran tambahan tanpa diminta |

Catat waktu penyambungan, izin sensor yang ditolak, lemparan tak disengaja, sambaran terlewat, senar putus, putus koneksi, dan pergantian giliran. Gunakan lembar observasi anonim. Sampel kecil ini memberi arah perbaikan awal.

**Keputusan rilis.** Lanjutkan ke uji terbatas setelah A01–A12 lulus, target performa tercapai pada perangkat yang dinyatakan didukung, dan target keluarga terpenuhi. Jika pemain perlu mengayun keras atau sering kehilangan pegangan, hentikan uji gerak dan sesuaikan sensitivitas sebelum mengujinya kembali.

### Pertanyaan yang perlu dijawab lewat prototipe

- Apakah ayunan kecil ke depan dan gerakan mengangkat dapat dikenali konsisten saat duduk maupun berdiri?
- Bisakah pemain menemukan dan memutar gulungan tanpa terus melihat HP?
- Apakah keluarga sasaran memiliki laptop yang mudah dihubungkan ke TV, atau perlu memprioritaskan dukungan langsung Smart TV?

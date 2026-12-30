# Panduan Pengguna Yukari 3

[日本語](Users_Manual_JA.md) · [English](Users_Manual_EN.md) · [Bahasa Indonesia](<Users_Manual_ID.md>)

## 1. Kegunaan Yukari

Misalnya, Anda perlu membagi sepuluh mahasiswa menjadi tiga tim. Mungkin sulit memenuhi semua preferensi. Seberapa tinggi skor terendah di antara pasangan mahasiswa dalam satu tim dapat ditingkatkan? Pertanyaan ini mendasari metode bawaan Yukari, yaitu MAXIMIN.

Skor kecocokan berkisar dari 1 hingga 10 dan dihitung dari jawaban dua mahasiswa. Gunakan skor ini untuk membandingkan susunan tim. Hindari menilai kemampuan individu atau hasil belajar hanya dari skor ini. Sebelum memutuskan susunan akhir, pertimbangkan juga kebutuhan pembelajaran.

### 1.1 Menggunakan Yukari 3 bersama Yukari Data Tools

Yukari 3 menghitung kecocokan dan mengoptimalkan pembagian tim. Yukari Data Tools (YDT), sebuah aplikasi terpisah, mendukung langkah sebelum dan sesudah optimisasi: persiapan kuesioner, konversi jawaban, dan penyusunan daftar tim.

| Langkah | Aplikasi | Tugas dan data yang diteruskan ke langkah berikutnya |
|---|---|---|
| 1 | YDT: Daftar mahasiswa | Muat CSV daftar awal dan simpan CSV daftar berkode dengan kode untuk setiap mahasiswa. |
| 2 | YDT: Persiapan formulir | Siapkan kuesioner dari daftar berkode, lalu ekspor skrip Google Forms atau draf untuk pembuatan formulir secara manual. |
| 3 | Google Forms atau layanan lain yang sesuai | Kumpulkan jawaban dengan autentikasi dan unduh CSV jawaban. |
| 4 | YDT: Konversi jawaban | Cocokkan jawaban dengan daftar berkode dan simpan CSV kuesioner untuk Yukari 3 tanpa nama, nomor induk mahasiswa, atau alamat surel. |
| 5 | Yukari 3 | Muat CSV kuesioner di **Siapkan Data**, sesuaikan kecocokan jika diperlukan, lalu optimalkan pembagian tim. Simpan kandidat yang dipilih dengan **Ekspor hasil (CSV)** (Bagian 4–6). |
| 6 | YDT: Pemulihan hasil | Cocokkan CSV hasil Yukari 3 dengan daftar berkode yang semula digunakan, lalu simpan CSV daftar tim dengan nomor induk dan nama mahasiswa. |

Kode mahasiswa (`code`) yang diberikan YDT sesuai dengan identitas untuk perhitungan (`ID`) di Yukari 3. Saat mengimpor daftar berkode atau tabel pemetaan kode, YDT juga menerima `ID` atau `Code`. Kode ini berbeda dari nomor induk mahasiswa (`studentID`). Jika tim dibentuk di dalam kelompok yang sudah ada, simpan CSV kuesioner terpisah pada langkah 4 dan ulangi langkah 5 dan 6 untuk setiap kelompok.

Jika petugas pengelola jawaban dan petugas pembagian tim berbeda, berikan kepada petugas pembagian tim hanya CSV untuk perhitungan, bukan tabel pemetaan kode atau jawaban asli. Gunakan daftar berkode yang sama selama seluruh proses tanpa menetapkan ulang kode. Bagikan hanya daftar tim kepada mahasiswa; jaga kerahasiaan jawaban individu dan skor kecocokan.

Unduh YDT dari [repositori publik](https://github.com/tohru-murakami/Yukari_Data_Tools) melalui **Code → Download ZIP**, ekstrak arsipnya, lalu buka **Yukari_Data_Tools.html** di peramban. [Panduan Mulai Cepat YDT](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Quick_Start_ID.md) menjelaskan alur kerja dengan data sintetis, sedangkan [Panduan Google Forms](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Google_Forms_Guide_ID.md) menjelaskan pembuatan formulir dan pemeriksaan sebelum publikasi. Yukari 3 juga dapat digunakan secara mandiri. Jika tidak menggunakan YDT, siapkan CSV kuesioner sesuai Bagian 3.3.

## 2. Mencoba contoh sepuluh mahasiswa

1. Ekstrak berkas ZIP dan buka **Yukari.html** di peramban komputer. Pilih bahasa di bagian atas halaman.
2. Pilih **Siapkan Data → Gunakan contoh uji**. Untuk latihan ini, biarkan semua kotak di bagian **Penyesuaian kecocokan** tidak dicentang.
3. Di bagian **Konfigurasi tim**, pastikan ada dua tim beranggotakan dua mahasiswa dan dua tim beranggotakan tiga mahasiswa.
4. Pilih **Lanjut ke Pembagian Tim → Jalankan optimisasi**. **Pencarian eksak** sudah terpilih.
5. Di bagian **Hasil**, bandingkan susunan tim dengan **Distribusi kecocokan pasangan**.

| Pengaturan bawaan | Jumlah pasangan | Minimum | Rata-rata | Pasangan dengan skor 9 atau 10 |
|---|---:|---:|---:|---:|
| Semua pasangan | 45 | 1 | 5,56 | 11 |
| Pasangan dalam tim | 8 | 6 | 9,00 | 7 |

Tim dengan dua anggota memiliki satu pasangan. Tim dengan tiga anggota memiliki tiga pasangan. Jadi, ada delapan pasangan dalam tim. “Semua pasangan” mencakup seluruh kemungkinan pasangan dari sepuluh mahasiswa, bukan hasil satu kali pembagian acak.

**Sekarang coba buat tiga tim.** Kembali ke **Siapkan Data**, pertahankan **Ukuran acuan tim** sebesar 3, lalu pilih **Cara menentukan jumlah tim → Tentukan sendiri**. Masukkan 3 sebagai jumlah tim. Hasilnya dua tim beranggotakan tiga orang dan satu tim beranggotakan empat orang. Jalankan kembali optimisasi dan bandingkan skor minimum serta rata-ratanya.

Dengan tiga tim, ada 12 pasangan dalam tim. Skor minimum tetap 6 dan rata-rata turun menjadi 7,83. Total naik dari 72 menjadi 94 karena jumlah pasangan bertambah. Karena itu, membandingkan total saja dapat menyesatkan.

[Data contoh](<../Sample Data/>) tersedia untuk 10, 15, 30, dan 120 mahasiswa. Berkas untuk sepuluh mahasiswa sama dengan contoh bawaan. Gunakan contoh 15 mahasiswa untuk membandingkan pencarian eksak dengan pencarian heuristik. Coba ubah batas waktu pada contoh 30 atau 120 mahasiswa. Data simulasi ini dirancang untuk memperlihatkan efek optimisasi. Besarnya peningkatan di kelas Anda bisa berbeda.

[questionnaire_10.csv](<../Sample Data/Questionnaire and Grades/questionnaire_10.csv>) · [grades_10.csv](<../Sample Data/Questionnaire and Grades/grades_10.csv>) · [compatibility_10.csv](<../Sample Data/Compatibility Matrices/compatibility_10.csv>)

## 3. Mengumpulkan jawaban kuesioner

Gunakan kuesioner untuk mencatat preferensi mahasiswa dalam bentuk angka. Lihat [Panduan Penyusunan Kuesioner](Questionnaire_Guide_ID.md) untuk contoh pertanyaan bagi mahasiswa.

### 3.1 Bentuk pertanyaan

Untuk mengukur motivasi, gunakan butir tipe Likert dengan lima pilihan yang menunjukkan tingkat persetujuan terhadap suatu pernyataan.

> Sejauh mana Anda setuju dengan pernyataan “Saya menantikan praktikum anatomi dan ingin berusaha sebaik mungkin”?

Untuk pertanyaan tentang ketersediaan waktu, berikan lima pilihan yang konkret.

> Praktikum anatomi dijadwalkan selesai pukul 17.30. Sampai pukul berapa Anda bisa mengikuti praktikum?

| Skor | Motivasi | Ketersediaan waktu |
|---|---|---|
| 5 | Setuju | Bisa lewat pukul 20.00 |
| 4 | Agak setuju | Sampai sekitar pukul 19.00 |
| 3 | Netral | Ingin selesai sesuai jadwal, paling lambat pukul 18.00 |
| 2 | Agak tidak setuju | Ingin selesai sekitar pukul 16.45 |
| 1 | Tidak setuju | Ingin selesai sekitar pukul 16.00 |

### 3.2 Pengumpulan dan kerahasiaan data

Gunakan formulir dengan autentikasi universitas atau cara lain untuk memastikan identitas responden. Kumpulkan satu jawaban per mahasiswa. Gunakan kode ID dan simpan daftar yang menghubungkan nama dengan ID secara terpisah. Batasi akses ke jawaban dan matriks hanya bagi petugas yang berwenang.

Yukari memproses berkas dan hasil di peramban tanpa mengirimkannya ke luar. Periksa juga lokasi penyimpanan jawaban formulir, folder unduhan, dan pengaturan sinkronisasi penyimpanan awan.

### 3.3 Menyiapkan CSV kuesioner

Jika menggunakan YDT, muat langsung CSV kuesioner yang diekspor melalui **Konversi jawaban**. Untuk membuat CSV secara manual, gunakan format berikut.

Simpan sebagai CSV dengan pengodean UTF-8. Tiga kolom pertama memuat ID responden, motivasi, dan ketersediaan waktu. Judul setiap kolom berikutnya adalah ID seorang mahasiswa dalam daftar. Berikut contoh untuk empat mahasiswa.

```csv
Questionnaire Data
ID,motivation,time,S01,S02,S03,S04
S01,4,5,,5,4,3
S02,5,3,4,,3,5
S03,4,4,4,3,,4
S04,3,3,3,5,4,
```

S01 memberi S02 skor 5, sedangkan S02 memberi S01 skor 4. Kedua penilaian ini boleh berbeda.

- Baris pertama `Questionnaire Data` boleh dihilangkan. Awali baris judul dengan `ID,motivation,time`, lalu cantumkan seluruh ID mahasiswa.
- Gunakan ID unik dengan kumpulan mahasiswa yang sama pada baris dan kolom. Awalan huruf seperti S pada S01 membantu mempertahankan angka nol di depan.
- Kosongkan sel penilaian diri sendiri. Yukari mengabaikan skor diri sendiri dari 1 hingga 5 saat menghitung kecocokan. Gunakan bilangan bulat 1–5. Sel kosong untuk motivasi, waktu, atau penilaian teman dibaca sebagai 3.
- Jika satu baris mahasiswa hilang, berkas tidak dapat dibaca. Tentukan sejak awal cara menangani mahasiswa yang tidak menjawab, termasuk apakah pemberian skor netral dapat diterima.

## 4. Menyiapkan data

### 4.1 Membaca berkas dan menentukan ukuran tim

Di **Siapkan Data → CSV Kuesioner**, seret berkas ke area yang tersedia atau klik **Pilih berkas**. Periksa jumlah mahasiswa. Gunakan **Hapus data** untuk melepas kuesioner sebelum memilih berkas lain.

**Ukuran acuan tim** berkisar antara 2 dan 15. Nilai bawaan adalah 3 untuk kelas hingga 15 mahasiswa dan 4 untuk kelas yang lebih besar. Dengan pilihan **Otomatis**, selisih jumlah anggota antartim paling banyak satu orang. Setiap tim harus beranggotakan 2–15 orang dengan selisih paling banyak satu orang dari ukuran acuan. Pilih **Tentukan sendiri** untuk menetapkan jumlah tim. Jika susunan tidak memungkinkan, ubah ukuran acuan atau jumlah tim.

### 4.2 Menyebarkan mahasiswa dengan nilai tertinggi

Aktifkan pilihan untuk mengurangi kecocokan antarmahasiswa berperingkat teratas. Tentukan jumlah mahasiswa yang dipilih, paling banyak sebanyak jumlah tim. Jika Anda memilih nol atau satu mahasiswa, tidak ada pasangan yang perlu disesuaikan.

Masukkan ID dan nilai setiap mahasiswa dalam dua kolom. Gunakan CSV nilai atau salin kedua kolom dari lembar kerja dan tempelkan ke formulir. Berikut contoh untuk empat mahasiswa tadi.

```csv
Student ID,Score
S01,92
S02,73
S03,88
S04,79
```

Jika Anda memilih dua mahasiswa teratas, hanya skor pasangan S01 dan S03 yang berkurang empat poin sesuai pengaturan bawaan. Jika ada nilai yang sama pada batas peringkat, urutan masukan menentukan siapa yang dipilih. Periksa daftar mahasiswa terpilih. Peringatan muncul jika jumlahnya melebihi 20% dari kelas.

### 4.3 Menyesuaikan kecocokan mahasiswa tertentu

Masukkan ekspresi reguler yang cocok dengan seluruh ID. Misalnya, `^(S01|S03)$` hanya memilih S01 dan S03. Secara bawaan, pilihan untuk menurunkan kecocokan mengurangi empat poin dan pilihan untuk meningkatkan kecocokan menambah tiga poin.

Penyesuaian berlaku jika kedua ID dalam pasangan cocok dengan pola. Jika tiga mahasiswa terpilih, ketiga pasangan di antara mereka akan terpengaruh. Periksa kecocokan ID sebelum melanjutkan. Penyesuaian ini tidak menjamin mahasiswa akan berada dalam tim yang sama atau terpisah.

### 4.4 Memeriksa matriks

Buka **Pratinjau matriks kecocokan**. Pilih **Unduh CSV matriks kecocokan** untuk menyimpan skor setelah penyesuaian atau **Lanjut ke Pembagian Tim** untuk melanjutkan.

## 5. Membagi tim

### 5.1 Memilih sumber data

- **Gunakan data yang disiapkan** memakai konfigurasi dan penyesuaian dari tab **Siapkan Data**. Kembali ke tab tersebut untuk mengubahnya.
- **Unggah berkas CSV** memungkinkan Anda membuka matriks kecocokan dan menentukan konfigurasi di tab **Pembagian Tim**. Sel kiri atas harus berisi `ID`. Gunakan ID yang sama dengan urutan yang sama pada baris dan kolom. Diagonal harus bernilai nol. Sel lainnya harus berisi bilangan bulat 1–10. Skor A dengan B harus sama dengan skor B dengan A. Yukari menggunakan skor ini langsung tanpa mengulangi penyesuaian.

### 5.2 Memilih metode optimasi

Jika ragu, mulailah dengan metode yang sudah terpilih.

| Metode | Kapan digunakan |
|---|---|
| Pencarian eksak | Memaksimalkan skor terendah dalam tim, lalu memaksimalkan total dengan mempertahankan skor minimum tersebut. Hasil dijamin optimal setelah pencarian selesai. |
| Pencarian heuristik · MAXIMIN | Mencari susunan dengan prioritas yang sama dalam batas waktu tertentu. |
| Pencarian heuristik · Pertahankan batas minimum (pelonggaran otomatis) | Jika Anda ingin menghindari skor di bawah 5, tetapkan batas bawah 5. Kandidat yang melanggar batas ini tidak ditampilkan. |
| Pencarian heuristik · Utamakan rata-rata kecocokan | Mengutamakan rata-rata keseluruhan meskipun beberapa pasangan mungkin mendapat skor rendah. |

Pencarian heuristik tidak menjamin hasil optimal. Pada pelonggaran otomatis, pilih batas bawah 1–10 dengan nilai bawaan 4. Yukari memulai dari batas atas hasil perhitungan. Jika belum menemukan susunan, Yukari menurunkan ambang satu poin setiap kali tanpa melewati batas bawah Anda. Setelah menemukan susunan yang memenuhi syarat, Yukari mempertahankan ambang tersebut dan menggunakan sisa waktu untuk meningkatkan total.

| Jumlah mahasiswa | Pilihan bawaan | Metode yang tersedia |
|---|---|---|
| Hingga 10 | Pencarian eksak | Hanya pencarian eksak |
| 11–20 | Pencarian eksak | Keempat metode |
| 21–25 | MAXIMIN heuristik | Keempat metode |
| 26 atau lebih | MAXIMIN heuristik | Tiga metode heuristik |

### 5.3 Mengatur waktu dan menghentikan pencarian

Secara bawaan, pencarian heuristik berlangsung lima detik dan menyimpan hingga sepuluh kandidat. **Jumlah maksimum kandidat** menentukan banyaknya susunan berbeda yang disimpan, dari 1 sampai 100. Klik **Jalankan optimisasi** untuk memulai. Waktu yang telah berlalu akan ditampilkan. Jika Anda memilih **Hentikan pencarian**, Anda dapat meninjau kandidat yang sudah memenuhi syarat dalam pencarian heuristik. Tunggu hingga pencarian eksak selesai untuk memperoleh hasil yang terbukti optimal.

Pencarian heuristik yang diulang dapat menghasilkan kandidat yang berbeda. Memperpanjang batas waktu menjadi sekitar 30 detik dapat menghasilkan susunan tim yang lebih baik.

## 6. Membaca hasil

### 6.1 Membandingkan kandidat dan skor

Gunakan **Peringkat kandidat** untuk berpindah antarsusunan. Kandidat diurutkan mulai dari total tertinggi. Jika totalnya sama, skor minimum yang lebih tinggi didahulukan. Urutan tampilan ini juga berlaku untuk MAXIMIN. Periksa skor minimum setiap kandidat jika itu prioritas Anda. Pencarian eksak menampilkan hingga sepuluh susunan dengan nilai optimal yang sama.

Skor minimum adalah skor terendah dari semua pasangan dalam tim. Rata-rata diperoleh dengan membagi total skor dengan jumlah pasangan dalam tim. Jika ukuran tim tetap, memaksimalkan total juga memaksimalkan rata-rata. Saat ukuran tim berubah, bandingkan rata-rata dan minimum karena jumlah pasangan dapat berubah.

### 6.2 Menyimpan hasil

- Tombol merah **Ekspor hasil (CSV)** di kanan menyimpan kandidat yang dipilih.
- **Ekspor semua hasil (CSV)** di kiri menyimpan seluruh kandidat yang dipertahankan. Tombol ini dinonaktifkan jika hanya ada satu kandidat.

Setiap baris CSV mewakili satu tim. Berkas gabungan memuat nomor `Candidate`. Kolom `Pair Scores` memuat ID pasangan dan skornya. Jika menggunakan YDT, muat CSV hasil langsung di **Pemulihan hasil** untuk membuat daftar tim bagi mahasiswa. Jika membuat daftar tim secara manual, salin hanya kolom `Team` dan `Members` dari kandidat terpilih ke berkas terpisah. Simpan hasil sebelum mengubah data atau pengaturan.

## 7. Pengaturan

### 7.1 Menentukan metode awal

Di **Pengaturan → Batas pemilihan otomatis pencarian eksak**, pilih batas 10–25 mahasiswa. Nilai bawaan adalah 20. Jika Anda memilih 15, MAXIMIN heuristik otomatis terpilih mulai dari 16 mahasiswa. Untuk 11–25 mahasiswa, Anda dapat mengganti pilihan tersebut. Pencarian eksak dibatasi hingga 25 mahasiswa karena waktu komputasi dan kebutuhan memori meningkat pesat seiring bertambahnya jumlah mahasiswa.

### 7.2 Menghitung kecocokan pasangan

Gunakan S01 dan S02 dari contoh sepuluh mahasiswa dengan matriks bawaan.

1. Keduanya saling memberi skor 5. Baris 5 dan kolom 5 pada **Matriks preferensi** menghasilkan skor dasar 10.
2. Pada **Penyesuaian motivasi dan waktu**, motivasi 4 dan 5 menghasilkan +2. Waktu 5 dan 3 menghasilkan −1.
3. Tambahkan nilai penyesuaian yang lebih kecil. Hasilnya 10 − 1 = **9**.
4. Batasi hasil pada rentang 1–10. Tambahkan semua penyesuaian yang berlaku untuk nilai akademik, pengurangan, dan peningkatan. Batasi kembali hasilnya pada rentang 1–10. Jika hanya pengurangan bawaan yang diterapkan pada pasangan ini, hasilnya 5.

### 7.3 Menyimpan dan memindahkan pengaturan

Di **Matriks acuan dan pengaturan**, Anda dapat mengubah dua matriks dan tiga nilai penyesuaian. Pengaturan disimpan di peramban jika penyimpanan lokal tersedia. Gunakan **Ekspor JSON pengaturan** untuk menyimpan matriks dan nilai penyesuaian, lalu **Impor JSON pengaturan** di perangkat lain. Batas pemilihan otomatis pencarian eksak tidak disertakan dalam JSON. Atur batas ini di setiap peramban. **Pulihkan setelan bawaan** mengembalikan matriks, nilai penyesuaian, dan batas jumlah mahasiswa ke nilai semula.

## 8. Pertanyaan umum

**Mengapa pencarian eksak tidak dapat dipilih?** Kelas dengan 26 mahasiswa atau lebih menggunakan pencarian heuristik. Untuk sepuluh mahasiswa atau kurang hanya tersedia pencarian eksak.

**Mengapa pelonggaran otomatis tidak menghasilkan kandidat?** Jika batas atas hasil perhitungan lebih rendah daripada batas bawah Anda, syarat tersebut mustahil dipenuhi. Jika waktu habis, solusi mungkin masih ada. Tambah waktu atau tinjau kembali batas bawah. Jika batas tersebut dapat dilepas, pilih **Cari ulang dengan MAXIMIN** atau **Cari ulang dengan prioritas rata-rata**.

**Mengapa CSV tidak terbaca?** Bandingkan dengan berkas contoh. Periksa pengodean, jumlah kolom, ID ganda, angka nol di depan, dan kolom tambahan. Untuk matriks, periksa juga urutan ID pada baris dan kolom.

## 9. Referensi

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

## Mencegah tertukarnya daftar mahasiswa dengan AssignmentID

Saat Yukari Data Tools (YDT) menetapkan kode anonim, aplikasi menghasilkan pengenal penetapan acak (`AssignmentID`) yang tidak berasal dari nama atau nomor induk mahasiswa. Pengenal ini diteruskan dari daftar final ke CSV masukan Yukari 3, matriks kompatibilitas, dan CSV hasil pembagian kelompok. Untuk memulihkan nama, gunakan daftar final yang sama dengan yang disimpan saat penetapan kode. Jika pengenal berbeda, YDT memblokir pratinjau dan ekspor. Jika salah satu berkas menggunakan format lama tanpa pengenal, YDT menampilkan peringatan bahwa kecocokan belum diverifikasi. AssignmentID mencegah kesalahan pertukaran yang tidak disengaja; pengenal ini bukan tanda tangan digital. Gunakan versi kedua aplikasi yang kompatibel dan jangan mengubah pengenal secara manual.

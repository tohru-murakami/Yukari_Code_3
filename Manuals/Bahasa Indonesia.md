# Panduan Pengguna Yukari 3

Yukari dapat digunakan sepenuhnya di peramban. Buka [Yukari.html](../Yukari.html) dari folder distribusi. Versi ini dibuka sebagai berkas HTML lokal.

## Membuka Yukari dan mencoba contoh

1. Buka **Yukari.html** dari folder distribusi di peramban web.
2. Pilih **Siapkan Data → Gunakan contoh uji**, lalu periksa ukuran tim.
3. Pilih **Lanjut ke Pembagian Tim → Jalankan optimisasi**. Anda dapat melihat tim dan distribusi kecocokan serta mengekspor hasil dalam format CSV.

Untuk data kelas sendiri, jatuhkan CSV kuesioner UTF-8 ke area unggah, atau klik area tersebut atau **Pilih berkas**. Pilih **Hapus data** untuk melepas kuesioner yang dimuat. Anda juga dapat memuat CSV nilai atau menempel ID dan nilai dari lembar kerja. Jika sudah memiliki matriks kecocokan, mulai dari **Pembagian Tim → Unggah berkas CSV**. Aplikasi memproses berkas masukan dan hasil di dalam peramban tanpa mengirimnya ke luar.

**Catatan pengujian.** Di lingkungan virtual GitHub Actions, pembukaan berkas HTML, pembagian tim, serta impor dan ekspor CSV tanpa koneksi jaringan telah diuji di Chromium, Firefox, dan WebKit pada macOS, Windows, dan Linux. Google Chrome dan Microsoft Edge juga diuji pada Windows.

Pengoperasian dasar di Safari pada iPad telah dilaporkan berjalan. Impor dan ekspor CSV, pemilihan kandidat, dan pembukaan berkas secara luring di iPad berada di luar cakupan pengujian ini.

[Data contoh](<../Sample Data/>) tersedia untuk kelas berisi 10, 15, 30 dan 120 mahasiswa. Gunakan kuesioner dan nilai untuk ukuran kelas yang sama, atau mulai langsung dari matriks kecocokan.

Contoh sintetis ini dirancang untuk memperlihatkan efek optimasi. Gunakan pengaturan bawaan tanpa penyesuaian nilai dan bandingkan semua pasangan dengan pasangan dalam tim. Hasil pada kelas nyata dapat berbeda.

## Memilih tujuan pembagian tim

| Pilihan di aplikasi | Yang diprioritaskan |
| --- | --- |
| **MAXIMIN** | Menaikkan skor pasangan terendah setinggi mungkin. Jika hasilnya seri, pilih rata-rata kecocokan keseluruhan yang lebih tinggi. |
| **Pertahankan batas minimum (pelonggaran otomatis)** | Masukkan skor kecocokan terendah yang diizinkan berupa bilangan bulat 1–10. Nilai bawaannya 4. Yukari mulai dari batas atas yang dihitung dan menurunkan ambang satu poin bila perlu. Setelah pembagian ditemukan, ambang itu dipertahankan dan sisa waktu digunakan untuk menaikkan rata-rata. |
| **Utamakan rata-rata kecocokan** | Mengutamakan rata-rata kecocokan keseluruhan. Beberapa pasangan mungkin memiliki skor rendah. |

Jika rencana tim sudah tetap, total dan rata-rata naik bersama. Pesan pencarian eksak bahwa tidak ada pembagian yang memenuhi pengaturan saat ini berarti pengaturan tersebut terbukti tidak layak. Jika pencarian heuristik tidak menemukan pembagian dalam batas waktu, pesan tersebut menyatakan hasil pencarian selama waktu yang tersedia. Dalam pelonggaran otomatis, jika batas atas lebih rendah dari skor minimum, Yukari dapat menentukan bahwa pembagian tidak layak. Jika syarat skor minimum menghalangi hasil, pilih **Cari ulang dengan MAXIMIN** atau **Cari ulang dengan prioritas rata-rata**. Tujuan berubah hanya ketika Anda memilihnya.

Nilai bawaan **Jumlah maksimum mahasiswa untuk pencarian eksak** adalah 20. Yukari memakai pencarian eksak hingga jumlah tersebut dan pencarian heuristik di atasnya. Masukkan bilangan bulat dari 0 sampai 25. Nilai 0 selalu memakai pencarian heuristik. Yukari menyimpan nilai ini secara otomatis jika penyimpanan lokal peramban tersedia.

Pelonggaran otomatis memakai pencarian heuristik berbatas waktu untuk semua ukuran kelas. Waktu bawaan pencarian heuristik adalah 5 detik. Hasil pelonggaran otomatis menampilkan ambang yang dipakai, skor minimum aktual, dan rata-rata kecocokan. Aplikasi mencoba beberapa pembagian awal dan memindahkan mahasiswa antartim sambil menyimpan hingga 10 kandidat yang berbeda. **Jumlah maksimum kandidat** menentukan batas hasil yang disimpan. MAXIMIN memprioritaskan kecocokan minimum saat pencarian. Pemilih kandidat dan CSV semua kandidat menampilkan hasil dari total kecocokan tertinggi ke terendah. Jika totalnya sama, kandidat dengan kecocokan minimum lebih tinggi ditampilkan lebih dulu.

Pilih **Ekspor hasil (CSV)** untuk menyimpan kandidat yang dipilih. Jika ada beberapa kandidat, tahan Option di Mac atau Alt di Windows dan pilih **Ekspor semua kandidat (CSV)**.

Saat pencarian dimulai, tombol yang sama berubah menjadi **Hentikan pencarian**, dengan waktu berjalan di sebelah kiri. Gunakan tombol ini untuk menghentikan salah satu metode. Berkas dan rencana tim tetap dimuat, sehingga Anda dapat mengubah pengaturan dan menjalankan kembali pencarian. Jika pencarian heuristik dihentikan, Yukari menampilkan kandidat layak yang telah ditemukan. Pencarian eksak memastikan optimalitas ketika selesai. Jika beberapa pembagian sama-sama optimal, Yukari menampilkan hingga 10 pembagian berbeda dan memberi tahu jika masih ada pembagian lainnya. Pilih **Peringkat kandidat** untuk melihat pembagian lain. Tahan Option atau Alt untuk mengekspor semua pembagian yang ditampilkan.

Pilih **Ekspor JSON pengaturan** untuk memindahkan matriks acuan dan nilai penyesuaian. Atur batas pencarian eksak secara terpisah di setiap peramban.

## Skala dan hasil pengujian pencarian eksak

Pencarian eksak mencatat himpunan mahasiswa yang masih perlu dimasukkan ke tim. Dengan `N` mahasiswa, ada `2^N` kemungkinan himpunan, sekitar 1,05 juta untuk 20 mahasiswa dan 33,55 juta untuk 25. Algoritme juga mempertimbangkan ukuran tim yang tersisa dan membandingkan kandidat tim. Waktu pencarian bergantung pada rencana tim, skor kecocokan, dan ambang kecocokan minimum.

Pengukuran pengembangan menggunakan Mac dengan Apple Silicon dan 10–25 mahasiswa pertama dari matriks contoh 120 mahasiswa yang sama. Ukuran acuan adalah 4, jumlah tim ditentukan otomatis, dan tujuannya MAXIMIN. Untuk 19–25 mahasiswa, pencarian heuristik diulang dengan nilai awal acak yang berbeda. Kolom heuristik menunjukkan saat nilai minimum dan total pertama kali menyamai solusi eksak dalam pencarian 5 detik. Pencarian heuristik sendiri tidak membuktikan optimalitas.

| Mahasiswa | Pencarian eksak selesai (detik) | Heuristik mencapai skor yang sama (detik) |
|---:|---:|---:|
| 10 | 0.0018 | 0.0019 |
| 11 | 0.0033 | 0.0021 |
| 12 | 0.0051 | 0.0013 |
| 13 | 0.011 | 0.0016 |
| 14 | 0.028 | 0.014 |
| 15 | 0.055 | 0.015 |
| 16 | 0.096 | 0.0014 |
| 17 | 0.26 | 0.0015 |
| 18 | 0.59 | 0.027 |
| 19 | 1.08 | 0.018–0.024 |
| 20 | 1.81 | 1.14–2.13 |
| 21 | 6.07 | 0.35–1.52 |
| 22 | 12.40 | 0.0078–0.35 |
| 23 | 22.59 | 0.11–0.20 |
| 24 | 36.08 | 0.35–3.52 |
| 25 | 131.83 | 0.20–0.89 |

Pencarian eksak memakan sekitar 1,81 detik untuk 20 mahasiswa dan 6,07 detik untuk 21. Batas bawaan 20 memakai sekitar lima detik sebagai patokan. Pengujian 25 mahasiswa memakan sekitar 132 detik. Tabel ini berisi hasil pengukuran pengembangan. Dalam uji terpisah pada Mac yang sama, HTML versi terbaru yang dibuka langsung di peramban web menyelesaikan pencarian eksak untuk 25 mahasiswa tersebut dalam sekitar 16 detik. Waktu pencarian berbeda menurut perangkat dan lingkungan eksekusi.

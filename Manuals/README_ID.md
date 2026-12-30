![Yukari 3](../Images/yukari-v3-banner.png)

*Tohru Murakami bertanggung jawab atas konsep banner, arahan revisi, dan pemilihan gambar akhir. [Catatan pembuatan gambar (bahasa Jepang)](../Images/README.md)*

# Yukari 3

[日本語](../README.md) · [English](README_EN.md) · [Bahasa Indonesia](README_ID.md)

**Versi: 3.1.0+261230.0** — [Riwayat perubahan](../CHANGELOG.md). Gunakan versi Yukari 3 dan Yukari Data Tools yang sesuai untuk mencegah tertukarnya daftar mahasiswa melalui AssignmentID.

Yukari membantu pengajar membentuk tim untuk praktikum dan pembelajaran kelompok. Berdasarkan jawaban kuesioner tentang preferensi mahasiswa, motivasi, dan waktu yang tersedia, Yukari menghitung skor kecocokan setiap pasangan mahasiswa pada skala 1–10. Setelah pengajar menentukan ukuran tim, Yukari mencari susunan terbaik berdasarkan skor pasangan dalam setiap tim.

## Coba dengan sepuluh mahasiswa

1. Di GitHub, pilih **Code → Download ZIP**, lalu ekstrak arsipnya. Jika sudah menerima berkas ZIP distribusi, langsung ekstrak berkas tersebut.
2. Buka **Yukari.html** dari folder hasil ekstraksi di peramban komputer. Tidak perlu memasang aplikasi.
3. Pilih **Siapkan Data → Gunakan contoh uji → Lanjut ke Pembagian Tim → Jalankan optimisasi**.
4. Perhatikan **Distribusi kecocokan pasangan**. Dari 45 kemungkinan pasangan, delapan berada dalam tim yang sama. Dengan pengaturan bawaan, kedelapan pasangan itu mendapat skor minimal 6.

Data simulasi ini dirancang agar perbedaannya mudah terlihat. Hasil di kelas Anda bergantung pada jawaban mahasiswa dan ukuran tim.

## Gunakan data kelas Anda

Mulailah dari **Siapkan Data** jika menggunakan kuesioner atau **Pembagian Tim** jika sudah memiliki matriks kecocokan. Panduan menjelaskan cara membagi sepuluh mahasiswa menjadi tiga tim dan mengurangi kemungkinan mahasiswa dengan nilai tertinggi berada dalam satu tim.

Jika pembagian tim menggunakan kuesioner, sebaiknya gunakan aplikasi pendamping [Yukari Data Tools (YDT)](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/README_ID.md). Gunakan YDT untuk memberikan kode kepada mahasiswa, menyiapkan kuesioner, dan mengonversi jawaban menjadi CSV untuk Yukari 3. Setelah optimisasi di Yukari 3, gunakan YDT untuk mengembalikan nomor induk dan nama mahasiswa pada daftar tim. [Panduan Mulai Cepat YDT](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Quick_Start_ID.md) · [Panduan Google Forms](https://github.com/tohru-murakami/Yukari_Data_Tools/blob/main/Manuals/Google_Forms_Guide_ID.md)

**Panduan** · [日本語](Users_Manual_JA.md) · [English](Users_Manual_EN.md) · [Bahasa Indonesia](<Users_Manual_ID.md>)

[Panduan Penyusunan Kuesioner](Questionnaire_Guide_ID.md) — Petunjuk bagi pengajar dan contoh kuesioner untuk mahasiswa.

[Data contoh](<../Sample Data/>) mencakup kuesioner, nilai, dan matriks untuk 10, 15, 30, dan 120 mahasiswa.

## Lingkungan penggunaan dan privasi

Gunakan Edge atau Chrome yang sudah diperbarui pada Windows 10 atau 11, atau Safari 15.4 ke atas pada macOS. Berdasarkan dukungan fitur peramban, perkiraan versi minimum adalah Chrome atau Edge 98, Firefox 94, dan Safari 15.4. Versi minimum ini belum diuji. Uji peramban otomatis sebelum rilis dijalankan pada Windows 11, macOS 15, dan Ubuntu 24.04. [Hasil pengujian](https://github.com/tohru-murakami/Yukari_Code_3/actions/runs/49693304487)

Buka berkas HTML lokal di peramban komputer. Yukari dapat digunakan secara luring. Data dan hasil diproses di perangkat Anda tanpa dikirim ke luar. Jaga kerahasiaan jawaban, matriks, dan berkas hasil. Jika menggunakan YDT, berikan kepada petugas pembagian tim hanya CSV untuk perhitungan yang tidak memuat nama, nomor induk mahasiswa, atau alamat surel. Batasi akses ke daftar asli, tabel pemetaan kode, dan jawaban kepada petugas yang membutuhkannya. Bagikan hanya daftar tim yang dipilih kepada mahasiswa.

## Latar belakang, sitasi, dan lisensi

Metode Yukari telah diteliti dalam pembentukan tim praktikum diseksi anatomi. Kutip artikel berikut untuk menjelaskan metode tersebut. Catat versi atau commit Yukari 3 beserta pengaturan yang digunakan. Jika menggunakan YDT, catat pula versi atau commit dan pengaturannya.

Arsip perangkat lunak (versi 3.1.0+261230.0): [DOI: 10.5281/zenodo.25783017](https://doi.org/10.5281/zenodo.25783017).

Murakami T, Araki T, Tajika Y, Ueno H, Ichinose S, Iwasaki H, Yorifuji H. [Optimizing anatomy dissection teams using the Yukari method: A peer compatibility-based approach](https://doi.org/10.1002/ase.70124). *Anatomical Sciences Education*. 2025;18(11):1262–1277.

Yukari 3 didistribusikan dengan lisensi MIT. Lihat `LICENSE` di folder hasil ekstraksi ZIP distribusi atau `Developer/LICENSE` di repositori GitHub.

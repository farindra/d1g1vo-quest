# Plan 1
Buatkan sebuah microservices untuk REST API dengan menggunakan Body POST JSON dan HEADER Auth berupa HASH HMAC SHA-512, dengan ketentuan nilai hash adalah representasi dari Body POST JSON yang dikirimkan, dan wajib memiliki fungsi sebagai berikut: 

Buatkan Endpoint yang berguna untuk mengubah format gambar menjadi format WEBP dengan kompresi 60% agar ukuran file menjadi sangat kecil tanpa mengurangi kualitas gambar secara visual dengan ketentuan tambahan sebagai berikut: 
- Body POST JSON “url_gambar, persentase_kompresi”
- Response JSON “url_webp, ukuran_webp, status, message”
- Wajib ada handler pada berbagai kondisi error contohnya (kondisi ketika url gambar kosong, kondisi ketika gagal mengambil gambar dari url, dan kondisi lainya yang kira-kira akan terjadi)

# Plan 2
Buat table order dengan field “id, produk_id, nama_produk, harga, kode_unik, status, tanggal”, lalu buatkan fungsi untuk generate kode unik, dan pastikan tidak ada kode unik yang sama, dengan ketentuan: 
- Harga produk: 299 ribu untuk semua produk
- Jumlah kode unik hanya 1 s/d 10
- Buat setidaknya 50 transaksi
- Silakan buat fungsi menggunakan NodeJS, include fungsi koneksi ke mysql dan lain sebagainya

# Plan 3
Silakan rancang skema database untuk sistem booking tiket pesawat. Sistem ini harus menyimpan informasi tentang pengguna, penerbangan, dan pemesanan tiket.
1. Tugas: Buatlah desain skema database dengan persyaratan berikut:
- User: Informasi pengguna termasuk nama, email, dan nomor telepon.
- Flight: Data penerbangan termasuk nomor penerbangan, asal, tujuan, dan waktu keberangkatan.
- Booking: Data pemesanan yang menghubungkan pengguna dan penerbangan, termasuk tanggal pemesanan, status pemesanan, dan jumlah kursi yang dipesan.
2. Bonus:
- Tambahkan kolom untuk loyalty points pada tabel pengguna.
Desain skema database dengan mempertimbangkan efisiensi query.

# Plan 4
Silakan buat Webhook API yang dapat digunakan oleh pihak ketiga untuk menerima notifikasi ketika ada perubahan status pada sistem pemesanan tiket pesawat.

1. Fitur Utama:
- Implementasikan endpoint yang mengizinkan pihak ketiga untuk mendaftarkan URL webhook mereka.
- Setiap kali ada perubahan status pemesanan (misalnya: tiket dibayar, tiket dibatalkan), sistem harus mengirimkan notifikasi ke URL webhook yang terdaftar.
- Endpoint webhook harus mendukung retry mechanism: jika pengiriman webhook gagal (status 500 atau 400), sistem harus mencoba kembali mengirim notifikasi hingga 3 kali dengan interval 5 menit.

2. Persyaratan Teknis:
- Webhook harus memiliki signature verification untuk memastikan integritas dan keaslian data.
- Semua data yang dikirimkan ke webhook harus dienkripsi menggunakan algoritma yang aman.
- Buatlah sistem retry dengan backoff strategy untuk menangani kegagalan pengiriman notifikasi.


# Plan 5
Buatkan REST API Menggunakan PHP yang berfungsi untuk Membuat kode OTP dan Validasi kode OTP, dengan ketentuan harus memiliki masa aktif kode OTP dan wajib memiliki kondisi untuk user 1 dan lainya bisa memiliki kode OTP yang sama berbarengan, pastikan menggunakan Header Autentikasi untuk membedakan setiap USER

# Plan 6
Buatkan Desain DB dan Collection MongoDB untuk table produk, yang berisi id, produk, jumlah stok, total terjual

# Plan 7
Buatkan Desain DB dan Collection MongoDB untuk table order, yang berisi id, produk, jumlah pesanan, email, tanggal_order

# Plan 8
Buatkan Desain DB dan Collection MongoDB untuk table shopping cart, yang berisi id, produk, jumlah pesanan, email, tanggal_add_to_cart

# Plan 9
Implementasi Transaction di MongoDB: silakan buat proses checkout produk menggunakan fitur transactions di MongoDB menggunakan NodeJS, semua proses wajib Async agar tidak ada blocking proses dengan ketentuan sebagai berikut:
1. Skenario: Saat user melakukan checkout, beberapa proses harus dilakukan dalam satu transaksi:
- Mengurangi jumlah stok produk di koleksi Product.
- Membuat Order di koleksi Order.
- Menghapus produk dari Shopping Cart user.
2. Tugas:
- Implementasikan transaksi MongoDB untuk memastikan bahwa ketiga proses di atas dieksekusi secara atomik (jika salah satu proses gagal, semua perubahan harus di-rollback).
- Gunakan session MongoDB untuk mengelola transaksi tersebut.


# Plan 10 
Menangani Performa MySQL pada Traffic Tinggi: Kamu diminta untuk mendesain database dan mengoptimalkan performa query pada aplikasi Social Media yang menangani 100.000+ user aktif dan jutaan transaksi harian. Fitur utama aplikasi termasuk posting, komentar, like, dan follow user.
1. Skema Data:
- Buat skema MySQL yang terdiri dari tabel User, Post, Comment, Like, dan Follow.
- Pastikan desain database mendukung skala besar dan jumlah query yang tinggi.
- Jelaskan alasan desain seperti penggunaan foreign key, index, dan strategi optimisasi.
2. Tugas Utama:
- Optimalkan Query Feed: User dapat melihat feed mereka, yaitu gabungan dari semua posting user yang mereka follow. Buat query yang menampilkan posting terbaru dari user yang difollow, diurutkan berdasarkan waktu, dan menggunakan pagination.
- Optimasi Comment dan Like: Buat query untuk mengambil jumlah like dan comment untuk setiap postingan, dan pastikan query tersebut optimal.
- Indexing: Implementasikan strategi indexing yang tepat untuk tabel yang berpotensi mengalami heavy read seperti Post dan Follow.
3. Persyaratan Teknis:
- Gunakan EXPLAIN untuk menganalisis query yang kamu buat.
- Buat index composite jika diperlukan untuk mempercepat query.
- Tambahkan cache di layer aplikasi (misalnya, dengan Redis atau Memcached) untuk menyimpan hasil query feed.

*** semua Plan harus menggunakan melewati test dan success ***
*** buat branch berdasarkan Plan ***
*** tempatkan aplikasi ke dalam folder masing-masing sesuai nama Plan ***
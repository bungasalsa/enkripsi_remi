<div align="center">

# ♠️ ♥️ Kriptografi Kartu Remi ♣️ ♦️

**Aplikasi Web Interaktif Metode Substitusi 6 Simbol (30 Slot) & Geser Huruf Polialfabetik**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Zero Dependencies](https://img.shields.io/badge/Build-Zero_Setup-10B981?style=for-the-badge)
![Purpose](https://img.shields.io/badge/Tujuan-Edukasi_%26_Presentasi-DC2626?style=for-the-badge)
[![Live Demo](https://img.shields.io/badge/Live_Demo-remi.bungasalsabilla.my.id-0F172A?style=for-the-badge&logo=googlechrome&logoColor=white)](https://remi.bungasalsabilla.my.id)

*Simulasi kriptografi klasik berbasis 6 simbol kartu remi dengan alur pembuatan kunci berurutan 3 langkah, visualisasi Matriks 3 × 10 real-time, dan tabel perhitungan langkah demi langkah.*

### 🌐 Akses Web Secara Langsung: [https://remi.bungasalsabilla.my.id](https://remi.bungasalsabilla.my.id)

[Identitas Pembuat](#-identitas-pembuat) •
[Fitur Utama](#-fitur-utama) •
[Cara Kerja Algoritma](#-cara-kerja-algoritma) •
[Contoh Simulasi](#-contoh-simulasi-hallo) •
[Struktur Proyek](#-struktur-proyek) •
[Cara Menjalankan](#-cara-menjalankan) •
[Catatan Keamanan](#%EF%B8%8F-catatan-keamanan)

</div>

---

## 👩‍💻 Identitas Pembuat

| Keterangan | Informasi |
| :--- | :--- |
| **Nama** | **Bunga Salsabilla** |
| **NIM** | `25.83.1232` |
| **Akses Web** | [remi.bungasalsabilla.my.id](https://remi.bungasalsabilla.my.id) |

---

## ✨ Fitur Utama

- **🔐 Alur Pembuatan Kunci Berurutan (3 Langkah Wajib)**
  1. **Langkah 1 — Kunci Utama (6 Simbol Unik):** Pilih atau ketik permutasi 6 simbol kartu remi (`S♠`, `H♥`, `K♣`, `W♦`, `J`, `Q`). Matriks 30 slot dan 4 simbol geser langsung terbentuk.
  2. **Langkah 2 — Kunci Shifting (5 Simbol):** Terkunci otomatis hingga Langkah 1 selesai, dan **hanya mengizinkan 4 simbol geser** yang diturunkan dari Kunci Utama.
  3. **Langkah 3 — Kunci Akhir (Otomatis 11 Huruf):** Dihasilkan otomatis dari kombinasi selang-seling Kunci Utama (posisi ganjil) dan Kunci Shifting (posisi genap), lengkap dengan visualisasi 11 slot warna.
- **⚡ Enkripsi & Dekripsi Real-Time**
  - Pemrosesan langsung saat mengetik lengkap dengan validasi blok sandi dan tombol **Tukar & Uji Dekripsi** untuk verifikasi bolak-balik (*round-trip*).
- **🧩 Visualisasi Matriks Referensi (3 × 10)**
  - Menampilkan 30 slot unik hasil $\text{KPK}(6, 10) = 30$: slot `#1–#26` memetakan huruf `A–Z`, sedangkan slot `#27–#30` memetakan nilai geser `1–4`.
- **📊 Tabel Simulasi Langkah demi Langkah**
  - Merinci posisi awal, nilai geser (`+s` / `-s`), posisi akhir (modulo 26), hingga hasil akhir setiap karakter — ideal untuk verifikasi manual dan demonstrasi presentasi.
- **🎲 Utilitas Praktis**
  - **Muat Contoh (`HALLO`)**, **Acak Kunci** berbasis `crypto.getRandomValues()`, **Reset Kunci**, dan **Salin ke Clipboard** (mendukung `file://` dan browser modern).
- **☀️ Antarmuka Tema Terang (*Light Mode*) & Responsif**
  - Desain bersih bernuansa kartu remi klasik yang nyaman dilihat di layar proyektor, desktop, maupun perangkat mobile.

---

## 🧠 Cara Kerja Algoritma

### 1. Enam Simbol Kartu Remi

| Kode | Nama | Ikon | Peran |
| :---: | :--- | :---: | :--- |
| **`S`** | Sekop (*Spade*) | ♠ | Simbol permutasi tabel |
| **`H`** | Hati (*Heart*) | ♥ | Simbol permutasi tabel |
| **`K`** | Keriting (*Club*) | ♣ | Simbol permutasi tabel |
| **`W`** | Wajik (*Diamond*) | ♦ | Simbol permutasi tabel |
| **`J`** | Jack | `J` | Simbol permutasi tabel |
| **`Q`** | Queen | `Q` | Simbol permutasi tabel |

### 2. Alur Pembuatan Kunci

```mermaid
flowchart LR
    A["Langkah 1<br/>Kunci Utama (6 Simbol Unik)<br/>cth: SHKWJQ"] --> B["Bentuk Matriks 3×10<br/>30 Slot Unik: KPK(6, 10)"]
    B --> C["Ambil 4 Slot Akhir (#27–#30)<br/>K=1, W=2, J=3, Q=4"]
    C --> D["Langkah 2<br/>Kunci Shifting (5 Simbol ≤ 4)<br/>cth: KWJKW → 1-2-3-1-2"]
    A --> E["Langkah 3 (Otomatis)<br/>Kunci Akhir (11 Huruf)<br/>cth: SKHWKJWKJWQ"]
    D --> E
    E --> F["Enkripsi / Dekripsi<br/>(A–Z Modulo 26)"]
```

### 3. Pembentukan Tabel & Rumus Matematis

Untuk setiap slot $i \in \{0, 1, \dots, 29\}$ pada Matriks $3 \times 10$:

$$\text{Simbol}_i = \text{KunciUtama}[i \bmod 6], \qquad \text{Angka}_i = (i \bmod 10) + 1$$

- Slot $i \in [0, 25]$ memetakan huruf alfabet `A` hingga `Z`.
- Slot $i \in [26, 29]$ memetakan nilai geser $1, 2, 3, 4$ (selalu ditempati 4 simbol terakhir dari Kunci Utama).

Untuk karakter ke-$n$ (dimulai dari $0$) dengan indeks alfabet $p \in [0, 25]$ dan nilai geser $s_n = \text{shifts}[n \bmod 5] \in \{1, 2, 3, 4\}$:

- **Enkripsi:**
  $$c = (p + s_n) \bmod 26 \quad \Longrightarrow \quad \text{Blok Sandi} = \text{Tabel}[c]$$
- **Dekripsi:**
  $$p = (c - s_n + 26) \bmod 26 \quad \Longrightarrow \quad \text{Huruf Asli} = \text{Alfabet}[p]$$

---

## 🧪 Contoh Simulasi (`HALLO`)

- **Langkah 1 — Kunci Utama:** `SHKWJQ`
- **Pemetaan Geser (Slot #27–#30):** `K = 1`, `W = 2`, `J = 3`, `Q = 4`
- **Langkah 2 — Kunci Shifting:** `KWJKW` → pola geser **`1 - 2 - 3 - 1 - 2`**
- **Langkah 3 — Kunci Akhir (Otomatis):** **`SKHWKJWKJWQ`**
- **Plaintext:** `HALLO`

| No | Huruf Asli | Kode & Posisi Awal | Geser Maju | Posisi Akhir | Kode Sandi |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `H` | `H8` *(ke-8)* | `+1 (K)` | ke-9 | **`K9`** |
| 2 | `A` | `S1` *(ke-1)* | `+2 (W)` | ke-3 | **`K3`** |
| 3 | `L` | `Q2` *(ke-12)* | `+3 (J)` | ke-15 | **`K5`** |
| 4 | `L` | `Q2` *(ke-12)* | `+1 (K)` | ke-13 | **`S3`** |
| 5 | `O` | `K5` *(ke-15)* | `+2 (W)` | ke-17 | **`J7`** |

> **Hasil Ciphertext:** `K9K3K5S3J7`

<details>
<summary><strong>📋 Lihat Referensi Matriks 3 × 10 untuk Kunci Utama <code>SHKWJQ</code></strong></summary>

<br />

| Baris | Kol 1 | Kol 2 | Kol 3 | Kol 4 | Kol 5 | Kol 6 | Kol 7 | Kol 8 | Kol 9 | Kol 10 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | `S1` (A) | `H2` (B) | `K3` (C) | `W4` (D) | `J5` (E) | `Q6` (F) | `S7` (G) | `H8` (H) | `K9` (I) | `W10` (J) |
| **2** | `J1` (K) | `Q2` (L) | `S3` (M) | `H4` (N) | `K5` (O) | `W6` (P) | `J7` (Q) | `Q8` (R) | `S9` (S) | `H10` (T) |
| **3** | `K1` (U) | `W2` (V) | `J3` (W) | `Q4` (X) | `S5` (Y) | `H6` (Z) | `K7` *(+1)* | `W8` *(+2)* | `J9` *(+3)* | `Q10` *(+4)* |

</details>

---

## 📁 Struktur Proyek

```text
ENKRIPSI KARTU REMI/
├── index.html                    # Halaman antarmuka utama (HTML + Tailwind)
├── js/
│   ├── tailwind-config.js        # Konfigurasi font & palet warna crimson
│   └── app.js                    # Logika inti kriptografi & interaksi UI (IIFE)
└── README.md                     # Dokumentasi proyek
```

---

## 🚀 Cara Menjalankan

Aplikasi ini dapat langsung dicoba secara online maupun dijalankan secara lokal tanpa instalasi *package* atau proses *build*.

### Opsi 1 — Akses Online (Live Demo)
Buka langsung melalui browser di: **[https://remi.bungasalsabilla.my.id](https://remi.bungasalsabilla.my.id)**

### Opsi 2 — Buka Langsung di Lokal
1. Clone atau unduh repositori ini:
   ```bash
   git clone git clone https://github.com/bungasalsa/enkripsi_remi.git
   cd enkripsi_remi
   ```
2. Klik dua kali file **`index.html`** untuk membukanya langsung di browser (Chrome, Edge, Firefox, atau Safari), atau gunakan **VS Code Live Server**.

> **Catatan:** Tampilan memanfaatkan Tailwind Play CDN dan Google Fonts, sehingga koneksi internet diperlukan agar styling dan tipografi termuat optimal.

---

## ⚠️ Catatan Keamanan

Proyek ini dibuat khusus untuk **tujuan edukasi, simulasi, tugas akademik, dan demonstrasi kriptografi klasik** — **bukan** untuk melindungi data rahasia di lingkungan produksi:

- Total ruang kunci (*keyspace*) adalah $6! \times 4^5 = 720 \times 1.024 = 737.280$ kemungkinan (~19,5 bit), sehingga rentan terhadap serangan *brute-force*.
- Nilai pergeseran polialfabetik terbatas pada `1–4` dengan periode `5`, dan angka pada blok sandi mengikuti posisi modulo 10.
- Untuk keamanan data nyata, gunakan standar kriptografi modern seperti **AES-GCM** atau **ChaCha20-Poly1305**.

---

## 📄 Lisensi

Bebas digunakan untuk keperluan pembelajaran, tugas kuliah, maupun pengembangan lebih lanjut.

<div align="center">
  <sub>Dibuat dengan ♠️ ♥️ ♣️ ♦️ oleh <strong>Bunga Salsabilla</strong> (<code>25.83.1232</code>) — <a href="https://remi.bungasalsabilla.my.id">remi.bungasalsabilla.my.id</a></sub>
</div>

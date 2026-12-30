<p align="center">
  <img src="assets/banner.id.png" alt="WAREG: anggota grup WhatsApp, jadi file CSV" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-00573F" alt="Chrome Manifest V3">
  <img src="https://img.shields.io/badge/untuk-WhatsApp%20Web-00573F" alt="Untuk WhatsApp Web">
  <img src="https://img.shields.io/badge/hasil-CSV-00573F" alt="Hasil CSV">
  <a href="LICENSE"><img src="https://img.shields.io/badge/lisensi-nonkomersial-00573F" alt="Lisensi: nonkomersial"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Bahasa Indonesia</b>
</p>

**Buka grup, klik sekali, daftar anggotanya terunduh.**

WAREG (WhatsApp Remote Group) adalah ekstensi Chrome yang menyimpan nama dan nomor telepon anggota grup WhatsApp yang sedang kamu buka ke file CSV. File itu bisa dibuka di Excel atau Google Sheets.

WAREG dipakai internal, jadi kamu butuh akun dari admin.

## Pasang

1. Unduh file zip terbaru dari [Releases](https://github.com/Indah-Berbagi-Foundation/WAREG/releases) atau dari admin, lalu ekstrak ke folder yang tidak akan dipindah.
2. Buka `chrome://extensions` dan aktifkan **Developer mode**.
3. Klik **Load unpacked**, lalu pilih folder tadi.
4. Tekan F5 di tab WhatsApp Web.

Kalau ada versi baru, WAREG memberi tahu di popup beserta cara memperbaruinya.

## Pakai

1. Buka [WhatsApp Web](https://web.whatsapp.com), lalu buka salah satu grup.
2. Klik ikon WAREG dan login.
3. Setelah **WhatsApp Web** dan **Grup** bercentang hijau, klik **Download CSV**.

<p align="center">
  <img src="assets/preview.id.png" alt="Tiga keadaan popup WAREG: WhatsApp belum terhubung, grup belum dibuka, dan siap mengunduh" width="100%">
</p>

## Isi CSV

| Kolom | Isi |
| --- | --- |
| `name` | Nama di kontakmu. Kalau tidak ada, nama profil WhatsApp-nya. |
| `phoneNumber` | Nomor dengan kode negara, tanpa tanda `+`. Kosong kalau WhatsApp menyembunyikannya. |

Akunmu sendiri tidak ikut diekspor.

## Kalau ada masalah

| Gejala | Solusi |
| --- | --- |
| WhatsApp Web **Belum terhubung** | Ikuti petunjuk di bawah statusnya. Biasanya cukup tekan F5 di tab WhatsApp Web. |
| Akun terikat dengan perangkat lain | Satu akun hanya untuk satu perangkat. Minta admin melepas perangkat lama. |
| Sebagian `phoneNumber` kosong | WhatsApp menyembunyikan nomor anggota itu, jadi tidak bisa diambil. |
| Grup tidak terdeteksi setelah WhatsApp berubah | Pengembang perlu menjalankan `npm install @wppconnect/wa-js@latest`, lalu build ulang. |

## Privasi

Isi CSV dibuat di browser dan tidak diunggah ke mana pun. Yang dicatat ke Firestore hanya aktivitas login, logout, dan unduhan: akun, waktu, info perangkat, nama grup, dan jumlah anggota.

Pakai data anggota hanya dengan izin mereka dan sesuai aturan yang berlaku, misalnya UU PDP.

## Untuk admin

Akun dikelola lewat terminal (Git Bash) di folder proyek, setelah `npm install`. Butuh kunci service account dari Firebase Console → Project settings → Service accounts. Simpan kunci itu di luar folder proyek.

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/c/path/service-account.json"

node scripts/users.mjs add tim06 'password-baru'
node scripts/users.mjs reset tim06 'password-baru'
node scripts/users.mjs release-device tim06
```

| Perintah | Fungsi |
| --- | --- |
| `add` | Membuat akun baru. |
| `reset` | Mengganti password. Password lama langsung tidak berlaku. |
| `release-device` | Melepas perangkat supaya akun bisa login di perangkat lain. |

Password minimal 8 karakter. Kalau tidak ditulis, password acak dibuatkan dan ditampilkan di terminal. Tombol **Reset password** di Firebase Console tidak bisa dipakai, karena alamat `@wareg.local` tidak menerima email.

## Untuk pengembang

Butuh Node.js 22 ke atas.

```bash
npm install
npm run build   # hasilnya di dist/
npm test
```

Muat folder `dist` lewat **Load unpacked**. Cara kerja dan keamanannya ada di [DESIGN.md](DESIGN.md), aturan kontribusi di [AGENTS.md](AGENTS.md).

## Lisensi

Hak cipta 2026 Muhammad Ismail. WAREG tersedia dengan [PolyForm Noncommercial License 1.0.0](LICENSE).

- **Boleh:** pemakaian pribadi, lembaga amal, sekolah, dan tujuan nonkomersial lain, termasuk mengubah dan membagikannya.
- **Perlu izin:** pemakaian komersial. [Hubungi pembuatnya](https://mismail.my.id/).

Kodenya bisa dilihat, tetapi ini bukan lisensi open source. Paket pihak ketiga tetap memakai lisensinya masing-masing, yang disertakan di zip rilis.

---

WAREG memakai [WPPConnect WA-JS](https://github.com/wppconnect-team/wa-js) dan tidak berafiliasi dengan WhatsApp atau Meta.

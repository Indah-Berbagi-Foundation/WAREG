# DESIGN

[Bahasa Indonesia](#bahasa-indonesia) | [English](#english)

## Bahasa Indonesia

### Alur

```text
Popup (React) --chrome.tabs.sendMessage--> content.ts --postMessage--> inject.js --> window.WPP (wa-js)
     |                                     (isolated world)            (konteks halaman WhatsApp)
     +--> Firebase Auth + Firestore: login, sesi, log
```

| Bagian | Tugas |
| --- | --- |
| `src/popup` | UI, login, polling info grup, unduh CSV |
| `src/content/content.ts` | Memuat skrip ke halaman dan meneruskan RPC |
| `src/injected/inject.ts` | Menjalankan aksi RPC di konteks halaman |
| `src/services/groups.ts` | Membaca grup dan anggota dari `WPP` |
| `src/services/{auth,session,log}.ts` | Login, sesi, dan log di Firebase |

### Keputusan penting

- **`inject.js` dimuat sebelum `wppconnect-wa.js`.** `WPPConfig` harus ada sebelum wa-js jalan, supaya Google Analytics bawaan wa-js mati.
- **`wppconnect-wa.js` menunggu UI WhatsApp muncul** (kode QR atau daftar chat, maksimal 60 detik). Jika dimuat lebih awal, wa-js gagal menemukan modul WhatsApp dan bisa membekukan halaman.
- **LID.** WhatsApp bisa memberi ID anonim (`@lid`) sebagai ganti nomor. Nomor dicari dari ID `@c.us`, lalu `contact.phoneNumber`, lalu `getPnLidEntry`. Jika tidak ada, kolom dikosongkan. LID tidak pernah ditulis sebagai nomor.
- **RPC punya batas waktu**, jadi popup tidak menggantung saat halaman tidak merespons.
- **Polling berurutan.** Permintaan berikutnya baru dikirim setelah yang sebelumnya selesai.
- **Status WhatsApp dan grup dipisah.** RPC yang berhasil berarti WhatsApp terhubung, walaupun belum ada grup yang dibuka.
- **`firebase/firestore/lite`** dipakai karena aplikasi tidak butuh listener realtime, dan ukurannya lebih kecil.
- **CSV** memakai BOM UTF-8 agar terbaca benar di Excel, dan formula di nama anggota dinetralkan.

### Login dan keamanan

- Login memakai Firebase Authentication. Username dipetakan ke `<username>@wareg.local`, domain yang tidak menerima email.
- `uid` di Authentication sama dengan ID dokumen di `users`.
- `firestore.rules` yang menegakkan akses: pengguna hanya membaca dokumennya sendiri, tidak bisa mengubah `is_active`, dan hanya bisa mengikat perangkat sekali. `logs` hanya bisa ditambah.
- Pendaftaran mandiri tidak memberi akses, karena akun tanpa dokumen `users` ditolak.
- `apiKey` Firebase di kode memang bersifat publik. Yang melindungi data adalah Rules.
- **Batasan:** `device_id` dibuat di browser, jadi pemilik akun bisa menyalinnya ke perangkat lain. Fitur unduh CSV juga jalan di browser, jadi pemeriksaan login bisa dilewati oleh orang yang memodifikasi ekstensi. Data di Firestore tetap aman.

### Data Firestore

- `users/{uid}`: `username`, `is_active`, `device_id`, `device`, `last_login`, `last_logout`, `login_count`
- `logs/{tanggal_jam_username_aksi_acak}`: `uid`, `username`, `action`, `created_at`, `device_id`, `device`, `group_name`, `total_member`. ID diawali waktu WIB supaya Firebase Console menampilkannya berurutan.
- `config/extension`: `latest_version`, `download_url`

### Kelola akun

Butuh kunci service account di `GOOGLE_APPLICATION_CREDENTIALS`. Jangan simpan kuncinya di repo.

```bash
node scripts/users.mjs add <username> [password]     # akun baru, tanpa [password] dibuatkan acak
node scripts/users.mjs reset <username> [password]   # password baru
node scripts/users.mjs release-device <username>   # izinkan pindah perangkat
```

Untuk menonaktifkan akun, ubah `is_active` menjadi `false` di Firebase Console.

`key` di `src/manifest.ts` mengunci ID ekstensi. Jangan diubah atau dihapus: ID baru menghilangkan `device_id` tersimpan, dan semua pengguna harus dilepas perangkatnya.

### Rilis

Push ke `main` menjalankan `.github/workflows/release.yml`: tes, hitung versi lewat [ci-workflows](https://github.com/Indah-Berbagi-Foundation/ci-workflows), build, lalu buat GitHub Release berisi zip ekstensi. Versi di manifest diambil dari tag, bukan dari `package.json` di repo.

Untuk memberi tahu pengguna, unggah zip ke tempat yang bisa mereka akses, lalu isi `config/extension` di Firebase Console: `latest_version` (misalnya `1.4.0`) dan `download_url` (harus `https://`). Popup menampilkan tombol unduh kalau versinya lebih baru.

## English

### Flow

```text
Popup (React) --chrome.tabs.sendMessage--> content.ts --postMessage--> inject.js --> window.WPP (wa-js)
     |                                     (isolated world)            (WhatsApp page context)
     +--> Firebase Auth + Firestore: login, session, logs
```

| Part | Role |
| --- | --- |
| `src/popup` | UI, login, group info polling, CSV download |
| `src/content/content.ts` | Loads scripts into the page and relays RPC |
| `src/injected/inject.ts` | Runs RPC actions in the page context |
| `src/services/groups.ts` | Reads groups and members from `WPP` |
| `src/services/{auth,session,log}.ts` | Login, session and logs in Firebase |

### Key decisions

- **`inject.js` loads before `wppconnect-wa.js`.** `WPPConfig` must exist before wa-js runs, so that its built-in Google Analytics stays off.
- **`wppconnect-wa.js` waits for the WhatsApp UI** (QR code or chat list, up to 60 seconds). If loaded earlier, wa-js fails to find WhatsApp modules and can freeze the page.
- **LID.** WhatsApp may expose an anonymous ID (`@lid`) instead of a number. The number is looked up from an `@c.us` ID, then `contact.phoneNumber`, then `getPnLidEntry`. If none has it, the column is left empty. A LID is never written as a phone number.
- **RPC calls time out**, so the popup does not hang when the page does not respond.
- **Sequential polling.** The next request is sent only after the previous one finishes.
- **WhatsApp and group status are separate.** A successful RPC means WhatsApp is connected, even when no group is open.
- **`firebase/firestore/lite`** is used because the app needs no realtime listeners, and it is smaller.
- **CSV** has a UTF-8 BOM so Excel reads it correctly, and formulas in member names are neutralised.

### Login and security

- Login uses Firebase Authentication. A username maps to `<username>@wareg.local`, a domain that receives no mail.
- The Authentication `uid` equals the document ID in `users`.
- `firestore.rules` enforces access: users read only their own document, cannot change `is_active`, and can bind a device only once. `logs` is append-only.
- Self-registration grants no access, because accounts without a `users` document are rejected.
- The Firebase `apiKey` in the code is public by design. The Rules are what protect the data.
- **Limits:** `device_id` is created in the browser, so an account owner can copy it to another device. The CSV export also runs in the browser, so someone who modifies the extension can skip the login check. Firestore data stays protected.

### Firestore data

- `users/{uid}`: `username`, `is_active`, `device_id`, `device`, `last_login`, `last_logout`, `login_count`
- `logs/{date_time_username_action_random}`: `uid`, `username`, `action`, `created_at`, `device_id`, `device`, `group_name`, `total_member`. IDs start with Jakarta time so the Firebase Console lists them in order.
- `config/extension`: `latest_version`, `download_url`

### Managing accounts

Needs a service account key in `GOOGLE_APPLICATION_CREDENTIALS`. Do not keep the key in the repo.

```bash
node scripts/users.mjs add <username> [password]     # new account, random without [password]
node scripts/users.mjs reset <username> [password]   # new password
node scripts/users.mjs release-device <username>   # allow another device
```

To disable an account, set `is_active` to `false` in the Firebase Console.

`key` in `src/manifest.ts` fixes the extension ID. Do not change or remove it: a new ID loses the stored `device_id`, and every user then needs their device released.

### Releases

A push to `main` runs `.github/workflows/release.yml`: test, compute the version through [ci-workflows](https://github.com/Indah-Berbagi-Foundation/ci-workflows), build, then create a GitHub Release with the extension zip. The manifest version comes from the tag, not from `package.json` in the repo.

To notify users, upload the zip somewhere they can reach, then set `config/extension` in the Firebase Console: `latest_version` (for example `1.4.0`) and `download_url` (must be `https://`). The popup shows a download button when that version is newer.

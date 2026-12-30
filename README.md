<p align="center">
  <img src="assets/banner.png" alt="WAREG: WhatsApp group members, saved as a CSV file" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-00573F" alt="Chrome Manifest V3">
  <img src="https://img.shields.io/badge/for-WhatsApp%20Web-00573F" alt="For WhatsApp Web">
  <img src="https://img.shields.io/badge/output-CSV-00573F" alt="CSV output">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-noncommercial-00573F" alt="License: noncommercial"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.id.md">Bahasa Indonesia</a>
</p>

**Open a group, click once, and its member list is downloaded.**

WAREG (WhatsApp Remote Group) is a Chrome extension that saves the names and phone numbers of members in the WhatsApp group you have open to a CSV file. The file opens in Excel or Google Sheets.

WAREG is an internal tool, so you need an account from an admin.

## Install

1. Download the latest zip from [Releases](https://github.com/Indah-Berbagi-Foundation/WAREG/releases) or get it from an admin, then extract it to a folder you will not move.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select that folder.
4. Press F5 in the WhatsApp Web tab.

When a new version is out, the popup says so and shows how to update.

## Use

1. Open [WhatsApp Web](https://web.whatsapp.com), then open a group.
2. Click the WAREG icon and log in.
3. Once **WhatsApp Web** and **Grup** both show a green check, click **Download CSV**.

<p align="center">
  <img src="assets/preview.png" alt="Three states of the WAREG popup: WhatsApp not connected, no group open, and ready to download" width="100%">
</p>

## CSV contents

| Column | Contents |
| --- | --- |
| `name` | The name in your contacts, or the WhatsApp profile name if there is none. |
| `phoneNumber` | Number with country code, without `+`. Empty if WhatsApp hides it. |

Your own account is left out.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| WhatsApp Web shows **Belum terhubung** (not connected) | Follow the hint under the status. Pressing F5 in the WhatsApp Web tab is usually enough. |
| Account is bound to another device | One account works on one device. Ask an admin to release the old one. |
| Some `phoneNumber` cells are empty | WhatsApp hides that member's number, so it cannot be retrieved. |
| Groups not detected after a WhatsApp change | A developer needs to run `npm install @wppconnect/wa-js@latest`, then rebuild. |

## Privacy

The CSV is created in the browser and is not uploaded anywhere. Only logins, logouts and downloads are logged to Firestore: account, time, device info, group name and member count.

Use member data only with permission and in line with applicable law.

## For admins

Accounts are managed from a terminal (Git Bash) in the project folder, after `npm install`. You need a service account key from Firebase Console → Project settings → Service accounts. Keep the key outside the project folder.

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/c/path/service-account.json"

node scripts/users.mjs add tim06 'password-baru'
node scripts/users.mjs reset tim06 'password-baru'
node scripts/users.mjs release-device tim06
```

| Command | What it does |
| --- | --- |
| `add` | Creates an account. |
| `reset` | Changes the password. The old one stops working right away. |
| `release-device` | Releases the device so the account can log in on another one. |

Passwords need at least 8 characters. If you leave the password out, a random one is generated and shown in the terminal. The **Reset password** button in Firebase Console does not work here, because `@wareg.local` addresses receive no mail.

## For developers

Requires Node.js 22 or later.

```bash
npm install
npm run build   # output in dist/
npm test
```

Load the `dist` folder with **Load unpacked**. Architecture and security are in [DESIGN.md](DESIGN.md), contribution rules in [AGENTS.md](AGENTS.md).

## License

Copyright 2026 Muhammad Ismail. WAREG is available under the [PolyForm Noncommercial License 1.0.0](LICENSE).

- **Allowed:** personal use, charities, schools, and other noncommercial use, including changing and sharing it.
- **Needs permission:** commercial use. [Contact the author](https://mismail.my.id/).

You can read the source, but this is not an open source license. Third-party packages keep their own licenses, which are included in the release zip.

---

WAREG uses [WPPConnect WA-JS](https://github.com/wppconnect-team/wa-js) and is not affiliated with WhatsApp or Meta.

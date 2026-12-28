# Situasi PBJ Segamat

Dashboard situasi penyakit berjangkit Daerah Segamat, Johor. Aplikasi web (PWA) yang boleh dipasang di Windows, Android dan iPhone.

**Buka aplikasi:** https://syaifularis.github.io/situasi-pbj-segamat/

## Kemas kini setiap minggu

Buka **Kemas kini**, masukkan keempat-empat fail bagi minggu yang sama, kemudian tekan **Jana dashboard**. Butang itu hanya aktif selepas semua fail lengkap.

| Fail | Dikenal pasti melalui |
|---|---|
| Epid 203 | helaian `Epid 203` |
| Reten Melioidosis | helaian `melio` |
| AGE-M.E | helaian `AGE`, `URTI`, `ILI` |
| PUI MERS-CoV | tajuk helaian mingguan MERS |

## Kandungan

- **Dashboard:** 10 penyakit tertinggi (kumulatif atau minggu ini), perbandingan tahun lepas, kes mengikut mukim, semua penyakit dilaporkan.
- **Graf:** kes setiap penyakit mengikut minggu epid. ILI, AGE dan URTI bertambah satu minggu setiap kemas kini kerana failnya hanya mengandungi minggu semasa.
- **Peta:** kes seluruh daerah dan setiap mukim, dengan pecahan penyakit dan lokaliti.
- **Kes:** 5 kes terkini setiap penyakit tanpa nama, dengan pautan Google Maps dan satelit.
- **WhatsApp:** ringkasan untuk disalin atau dikongsi.

## Privasi

Repo ini mengandungi kod, sempadan mukim dan nama tempat awam sahaja. **Jangan muat naik fail linelisting ke repo ini.** Fail diproses dalam peranti; nama, No. K/P dan No. telefon tidak disimpan. Alamat disimpan dalam peranti (IndexedDB) dan hanya dihantar kepada Google apabila pengguna menekan butang peta.

## Semakan data automatik

Aplikasi menyemak minggu epid setiap fail, beza antara kumulatif Epid 203 dengan linelisting, kes melioidosis yang tiada dalam Epid 203, dan rekod PUI MERS-CoV daripada tahun lain. Mukim dianggar daripada alamat; alamat yang tidak dikenal pasti boleh dibetulkan dalam menu **Kemas kini**.

## Penyelenggaraan

- Padanan lokaliti ke mukim: `data/lokaliti.json`
- Naikkan `CACHE` dalam `sw.js` setiap kali kod berubah.
- Uji setempat: `python3 -m http.server`

Leaflet 1.9.4 (BSD-2), read-excel-file (MIT). Peta © OpenStreetMap contributors; imej satelit © Esri, Maxar, Earthstar Geographics.

# Tomoro Coffee API Outlet Update

Folder upload yang disarankan:

`public_html/tomoro`

## cPanel / shared hosting PHP

Upload file berikut ke `public_html/tomoro`:

- `index.html`
- `tomoro.js`
- `tomorostyles.css`
- `api-proxy.php`
- folder asset/gambar bawaan jika ada

Website akan memanggil `./api-proxy.php` untuk mengambil outlet dan menu Tomoro. Ini diperlukan karena API Tomoro sebaiknya tidak dipanggil langsung dari browser agar tidak terkena CORS.

## Node hosting / VPS

Upload semua file, lalu jalankan:

```bash
npm install
npm start
```

Endpoint lokal:

- `/api/outlets?q=nama-outlet`
- `/api/menu?store_code=KODE_STORE`

## Catatan API

Repo `bujod/tomoroland` memakai endpoint:

- `storeInfo/getStoreList/v3` untuk daftar outlet
- `menu/getMenuList?storeCode=...&mainMenuType=1` untuk menu outlet

Jika API berubah, token/wToken expired, atau header aplikasi berubah, perbarui environment variable berikut:

- `TOMORO_TOKEN`
- `TOMORO_WTOKEN`
- `TOMORO_DEVICE_CODE`
- `TOMORO_REVISION`

## Rumus harga

Harga jual menu dihitung di browser dari data API:

`harga API x 50% + 2000`

Biaya admin tetap tertera di ringkasan:

`Rp 1.000 x jumlah item`

Total yang dibayar customer menjadi setara:

`harga API x 50% + 2000 + 1000`

## Kategori yang disembunyikan dari API

Kategori berikut tidak ditampilkan:

- Healing Series
- May Promo
- 1L Bottle
- Master S.O.E Series
- Food
- Merchandise


## Update outlet nasional Tomoro

Pencarian outlet Tomoro sekarang tidak lagi memakai satu titik Jakarta saja. Saat customer mengetik outlet/kota/jalan, proxy akan mengambil data outlet dari beberapa titik koordinat kota besar Indonesia, lalu melakukan pencarian fuzzy dari hasil gabungan tersebut. Untuk kata seperti `Bali`, `Denpasar`, `Badung`, `Teuku Umar`, atau `Simpang 6`, proxy akan memprioritaskan area Bali agar hasil lebih cepat dan lebih relevan.

Endpoint yang dipakai tetap mengikuti repo API Tomoro: `storeInfo/getStoreList/v3` untuk outlet dan `menu/getMenuList?storeCode=...&mainMenuType=1` untuk menu outlet. Jika hasil tetap kosong di hosting, cek apakah `api-proxy.php?action=outlets&q=denpasar&force=1` mengembalikan JSON. Jika error token/wToken, berarti header API perlu diperbarui mengikuti repo/API terbaru.

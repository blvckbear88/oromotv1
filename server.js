const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_BASE = 'https://api-service.tomoro-coffee.id/portal/app/basic';
const CACHE_DURATION = Number(process.env.TOMORO_CACHE_MS || 60 * 60 * 1000);

const storeCache = new Map();

app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

function getTomoroHeaders() {
  return {
    Accept: 'application/json',
    'Accept-Encoding': 'gzip',
    appChannel: 'google play',
    appLanguage: 'en',
    'Content-Type': 'application/json',
    countryCode: 'id',
    deviceCode: process.env.TOMORO_DEVICE_CODE || '19fb25e2e6ebebd3',
    revision: process.env.TOMORO_REVISION || '3.4.3',
    timeZone: 'Asia/Bangkok',
    token: process.env.TOMORO_TOKEN || '',
    'User-Agent': 'okhttp/5.1.0',
    wToken: process.env.TOMORO_WTOKEN || '',
  };
}

function getRecords(payload) {
  return payload?.data?.records || payload?.data?.store || payload?.records || [];
}

function storeKey(store) {
  return String(store?.storeCode || store?.store_code || store?.code || store?.id || store?.storeName || store?.name || '').trim().toLowerCase();
}

function normalizeSearch(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function searchTokens(q) {
  const stop = new Set(['tomoro', 'coffee', 'kopi', 'outlet', 'toko', 'cabang', 'store', 'jalan', 'jl', 'jln', 'di', 'ke', 'area', 'mall', 'ruko']);
  return [...new Set(normalizeSearch(q).split(' ').filter((token) => token && !stop.has(token) && (token.length >= 2 || /^\d+$/.test(token))))];
}

function isStoreOpen(store) {
  if (store?.businessStatus !== undefined && store?.businessStatus !== null) return Number(store.businessStatus) === 0;
  for (const key of ['isOpen', 'is_open', 'open', 'available', 'isAvailable', 'operational']) {
    if (store?.[key] !== undefined) {
      const v = store[key];
      if (v === true || v === 1 || v === '1') return true;
      if (v === false || v === 0 || v === '0') return false;
    }
  }
  const status = normalizeSearch(`${store?.businessStatusDesc || ''} ${store?.openStatus || ''} ${store?.status || ''}`);
  if (/\b(tutup|closed|close|inactive|offline)\b/.test(status)) return false;
  return true;
}

function scoreStore(store, q) {
  const tokens = searchTokens(q);
  if (!tokens.length) return 1;
  const name = normalizeSearch(store?.storeName || store?.name || '');
  const addr = normalizeSearch(store?.storeAddress || store?.address || store?.detailAddress || '');
  const code = normalizeSearch(store?.storeCode || store?.code || store?.storeNo || '');
  const city = normalizeSearch(`${store?.cityName || ''} ${store?.provinceName || ''} ${store?.district || ''}`);
  const haystack = `${name} ${addr} ${code} ${city}`.trim();
  const query = normalizeSearch(q);
  let score = 0;
  if (query && haystack.includes(query)) score += 120;
  for (const token of tokens) {
    if (code && code === token) score += 40;
    if (name && name.includes(token)) score += 24;
    if (addr && addr.includes(token)) score += 14;
    if (city && city.includes(token)) score += 10;
    if (code && code.includes(token)) score += 8;
  }
  return score;
}

function filterStores(stores, q) {
  const query = String(q || '').trim();
  if (!query) return stores.slice(0, 80);
  return stores
    .map((store) => ({ ...store, _searchScore: scoreStore(store, query) }))
    .filter((store) => store._searchScore > 0)
    .sort((a, b) => {
      if ((b._searchScore || 0) !== (a._searchScore || 0)) return (b._searchScore || 0) - (a._searchScore || 0);
      if (Number(isStoreOpen(b)) !== Number(isStoreOpen(a))) return Number(isStoreOpen(b)) - Number(isStoreOpen(a));
      return String(a.storeName || '').localeCompare(String(b.storeName || ''));
    })
    .slice(0, 80);
}

function allAnchorPoints() {
  return [
    { key: 'jakarta', name: 'Jakarta', lat: -6.214722, lng: 106.845001, aliases: ['jakarta', 'sudirman', 'thamrin', 'kemang', 'kelapa gading', 'pik', 'pantai indah kapuk'] },
    { key: 'tangerang', name: 'Tangerang', lat: -6.178306, lng: 106.631889, aliases: ['tangerang', 'bsd', 'serpong', 'gading serpong', 'alam sutera', 'karawaci', 'ciledug'] },
    { key: 'bekasi', name: 'Bekasi', lat: -6.23827, lng: 106.975573, aliases: ['bekasi', 'cikarang', 'tambun'] },
    { key: 'bogor', name: 'Bogor', lat: -6.595038, lng: 106.816635, aliases: ['bogor', 'sentul', 'cibinong', 'depok'] },
    { key: 'bandung', name: 'Bandung', lat: -6.917464, lng: 107.619123, aliases: ['bandung', 'cimahi', 'dago', 'buah batu', 'setiabudi'] },
    { key: 'semarang', name: 'Semarang', lat: -6.966667, lng: 110.416664, aliases: ['semarang', 'ungaran'] },
    { key: 'yogyakarta', name: 'Yogyakarta', lat: -7.79558, lng: 110.36949, aliases: ['yogyakarta', 'jogja', 'sleman', 'bantul', 'malioboro'] },
    { key: 'solo', name: 'Solo', lat: -7.575489, lng: 110.824327, aliases: ['solo', 'surakarta'] },
    { key: 'surabaya', name: 'Surabaya', lat: -7.257472, lng: 112.752088, aliases: ['surabaya', 'sidoarjo', 'gresik'] },
    { key: 'malang', name: 'Malang', lat: -7.96662, lng: 112.632632, aliases: ['malang', 'batu'] },
    { key: 'bali_denpasar', name: 'Bali Denpasar', lat: -8.670458, lng: 115.212629, aliases: ['bali', 'denpasar', 'teuku umar', 'simpang 6', 'simpang enam', 'renon', 'sanur', 'sesetan'] },
    { key: 'bali_badung', name: 'Bali Badung', lat: -8.65, lng: 115.166667, aliases: ['badung', 'kuta', 'seminyak', 'canggu', 'dalung', 'kerobokan', 'jimbaran', 'nusa dua'] },
    { key: 'medan', name: 'Medan', lat: 3.595196, lng: 98.672226, aliases: ['medan', 'binjai', 'deli serdang'] },
    { key: 'palembang', name: 'Palembang', lat: -2.976074, lng: 104.775431, aliases: ['palembang'] },
    { key: 'pekanbaru', name: 'Pekanbaru', lat: 0.507068, lng: 101.447779, aliases: ['pekanbaru', 'riau'] },
    { key: 'padang', name: 'Padang', lat: -0.947083, lng: 100.417181, aliases: ['padang', 'bukittinggi'] },
    { key: 'batam', name: 'Batam', lat: 1.045626, lng: 104.030453, aliases: ['batam', 'kepri', 'kepulauan riau'] },
    { key: 'lampung', name: 'Bandar Lampung', lat: -5.39714, lng: 105.266789, aliases: ['lampung', 'bandar lampung'] },
    { key: 'makassar', name: 'Makassar', lat: -5.147665, lng: 119.432732, aliases: ['makassar', 'gowa'] },
    { key: 'manado', name: 'Manado', lat: 1.47483, lng: 124.842079, aliases: ['manado'] },
    { key: 'balikpapan', name: 'Balikpapan', lat: -1.237927, lng: 116.852852, aliases: ['balikpapan', 'ikn', 'penajam'] },
    { key: 'samarinda', name: 'Samarinda', lat: -0.502106, lng: 117.153709, aliases: ['samarinda'] },
    { key: 'banjarmasin', name: 'Banjarmasin', lat: -3.318606, lng: 114.594378, aliases: ['banjarmasin'] },
    { key: 'pontianak', name: 'Pontianak', lat: -0.02633, lng: 109.342503, aliases: ['pontianak'] },
    { key: 'mataram', name: 'Mataram', lat: -8.583333, lng: 116.116667, aliases: ['mataram', 'lombok'] },
    { key: 'kupang', name: 'Kupang', lat: -10.1772, lng: 123.607032, aliases: ['kupang'] },
  ];
}

function chooseAnchorPoints(q) {
  const qNorm = normalizeSearch(q);
  const all = allAnchorPoints();
  if (!qNorm) return all.slice(0, 8);
  const matched = new Map();
  for (const point of all) {
    for (const alias of point.aliases) {
      if (qNorm.includes(normalizeSearch(alias))) {
        matched.set(point.key, point);
        break;
      }
    }
  }
  if (matched.size) {
    matched.set('jakarta', all[0]);
    return [...matched.values()];
  }
  return all;
}

async function fetchStorePage(pageNo, pageSize, lat, lng) {
  const response = await axios.get(`${API_BASE}/storeInfo/getStoreList/v3`, {
    headers: getTomoroHeaders(),
    timeout: Number(process.env.TOMORO_API_TIMEOUT || 20000),
    params: {
      pageNo,
      centerPointLatitude: lat,
      centerPointLongitude: lng,
      pageSize,
    },
  });
  return response.data;
}

async function fetchStoresFromAnchors({ q = '', pagesPerAnchor = 4, pageSize = 50, force = false } = {}) {
  const anchors = chooseAnchorPoints(q);
  pagesPerAnchor = Math.min(Math.max(Number(pagesPerAnchor || 4), 1), 8);
  pageSize = Math.min(Math.max(Number(pageSize || 50), 10), 50);
  const cacheKey = JSON.stringify({ anchors: anchors.map((a) => a.key), pagesPerAnchor, pageSize });
  const cached = storeCache.get(cacheKey);
  if (!force && cached && Date.now() - cached.time < CACHE_DURATION) {
    return { stores: cached.records, anchors, fromCache: true };
  }

  const tasks = [];
  for (const point of anchors) {
    for (let pageNo = 1; pageNo <= pagesPerAnchor; pageNo += 1) {
      tasks.push(fetchStorePage(pageNo, pageSize, point.lat, point.lng).catch(() => null));
    }
  }
  const payloads = await Promise.all(tasks);
  const merged = [];
  const seen = new Set();
  for (const payload of payloads) {
    for (const store of getRecords(payload)) {
      const key = storeKey(store);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push(store);
    }
  }
  if (merged.length) storeCache.set(cacheKey, { records: merged, time: Date.now() });
  return { stores: merged, anchors, fromCache: false };
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/outlets', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const pageSize = Math.min(Math.max(Number(req.query.page_size || 50), 10), 50);
    const pagesPerAnchor = Math.min(Math.max(Number(req.query.pages_per_anchor || req.query.max_pages || 4), 1), 8);
    const { stores, anchors, fromCache } = await fetchStoresFromAnchors({ q, pagesPerAnchor, pageSize, force: req.query.force === '1' });
    const filtered = filterStores(stores, q);
    res.json({
      ok: true,
      data: {
        records: filtered,
        stores: filtered,
        total_loaded: stores.length,
        total_filtered: filtered.length,
        search_keyword: q,
        search_scope: 'national_multi_coordinate',
        from_cache: fromCache,
        anchor_count: anchors.length,
        anchors: anchors.map((point) => point.name),
      },
    });
  } catch (error) {
    res.status(502).json({ ok: false, error: error.response?.data || error.message || 'Gagal mengambil outlet Tomoro' });
  }
});

app.get('/api/menu', async (req, res) => {
  try {
    const storeCode = String(req.query.store_code || req.query.storeCode || '').trim();
    if (!storeCode) return res.status(400).json({ ok: false, error: 'store_code wajib diisi' });
    const response = await axios.get(`${API_BASE}/menu/getMenuList`, {
      headers: getTomoroHeaders(),
      timeout: Number(process.env.TOMORO_API_TIMEOUT || 20000),
      params: { storeCode, mainMenuType: 1 },
    });
    res.json(response.data);
  } catch (error) {
    res.status(502).json({ ok: false, error: error.response?.data || error.message || 'Gagal mengambil menu Tomoro' });
  }
});

app.use(express.static(__dirname));
app.use((req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => {
  console.log(`Tomoro web berjalan di http://localhost:${PORT}`);
});

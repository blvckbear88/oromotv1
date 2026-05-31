<?php
// Tomoro Coffee API proxy for shared hosting/cPanel.
// Place this file in the same folder as index.html, e.g. public_html/tomoro.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$API_BASE = 'https://api-service.tomoro-coffee.id/portal/app/basic';
$DEFAULT_LAT = -6.214722;
$DEFAULT_LNG = 106.845001;
$CACHE_TTL = 60 * 60; // 1 jam

function json_response($payload, $code = 200) {
  http_response_code($code);
  echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function tomoro_headers() {
  $token = getenv('TOMORO_TOKEN') ?: '';
  $wtoken = getenv('TOMORO_WTOKEN') ?: '';
  return [
    'Accept: application/json',
    'Accept-Encoding: gzip',
    'appChannel: google play',
    'appLanguage: en',
    'Content-Type: application/json',
    'countryCode: id',
    'deviceCode: ' . (getenv('TOMORO_DEVICE_CODE') ?: '19fb25e2e6ebebd3'),
    'revision: ' . (getenv('TOMORO_REVISION') ?: '3.4.3'),
    'timeZone: Asia/Bangkok',
    'token: ' . $token,
    'User-Agent: okhttp/5.1.0',
    'wToken: ' . $wtoken,
  ];
}

function http_get_json($url) {
  if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
      CURLOPT_RETURNTRANSFER => true,
      CURLOPT_FOLLOWLOCATION => true,
      CURLOPT_TIMEOUT => 20,
      CURLOPT_CONNECTTIMEOUT => 8,
      CURLOPT_HTTPHEADER => tomoro_headers(),
      CURLOPT_ENCODING => '',
    ]);
    $body = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($body === false || $code >= 400) {
      throw new Exception($err ?: ('HTTP ' . $code));
    }
  } else {
    $context = stream_context_create([
      'http' => [
        'method' => 'GET',
        'header' => implode("\r\n", tomoro_headers()),
        'timeout' => 20,
      ]
    ]);
    $body = @file_get_contents($url, false, $context);
    if ($body === false) throw new Exception('file_get_contents gagal mengambil API');
  }
  $json = json_decode($body, true);
  if (!is_array($json)) throw new Exception('Response API bukan JSON valid');
  return $json;
}

function http_get_json_many($urls) {
  $results = [];
  if (!$urls) return $results;

  if (!function_exists('curl_multi_init')) {
    foreach ($urls as $idx => $url) {
      try { $results[$idx] = http_get_json($url); }
      catch (Exception $e) { $results[$idx] = null; }
    }
    ksort($results);
    return $results;
  }

  $mh = curl_multi_init();
  $handles = [];
  foreach ($urls as $idx => $url) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
      CURLOPT_RETURNTRANSFER => true,
      CURLOPT_FOLLOWLOCATION => true,
      CURLOPT_TIMEOUT => 20,
      CURLOPT_CONNECTTIMEOUT => 8,
      CURLOPT_HTTPHEADER => tomoro_headers(),
      CURLOPT_ENCODING => '',
    ]);
    curl_multi_add_handle($mh, $ch);
    $handles[$idx] = $ch;
  }

  $running = null;
  do {
    $status = curl_multi_exec($mh, $running);
    if ($running) curl_multi_select($mh, 1.0);
  } while ($running && $status === CURLM_OK);

  foreach ($handles as $idx => $ch) {
    $body = curl_multi_getcontent($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($body !== false && $code < 400) {
      $json = json_decode($body, true);
      $results[$idx] = is_array($json) ? $json : null;
    } else {
      $results[$idx] = null;
    }
    curl_multi_remove_handle($mh, $ch);
    curl_close($ch);
  }
  curl_multi_close($mh);
  ksort($results);
  return $results;
}

function get_store_records($payload) {
  if (isset($payload['data']['records']) && is_array($payload['data']['records'])) return $payload['data']['records'];
  if (isset($payload['data']['store']) && is_array($payload['data']['store'])) return $payload['data']['store'];
  if (isset($payload['records']) && is_array($payload['records'])) return $payload['records'];
  return [];
}

function store_key($store) {
  foreach (['storeCode','store_code','code','id','storeId','storeNo','storeName','name'] as $key) {
    if (!empty($store[$key])) return strtolower(trim((string)$store[$key]));
  }
  return '';
}

function normalize_search($value) {
  $value = strtolower(trim((string)$value));
  if (function_exists('iconv')) {
    $tmp = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value);
    if ($tmp !== false) $value = $tmp;
  }
  $value = preg_replace('/[^a-z0-9]+/i', ' ', $value);
  $value = preg_replace('/\s+/', ' ', $value);
  return trim($value);
}

function search_tokens($q) {
  $q = normalize_search($q);
  $tokens = $q === '' ? [] : preg_split('/\s+/', $q);
  $stop = array_flip(['tomoro','coffee','kopi','outlet','toko','cabang','store','jalan','jl','jln','di','ke','area','mall','ruko']);
  $out = [];
  foreach ($tokens as $token) {
    if ($token === '' || isset($stop[$token])) continue;
    if (strlen($token) < 2 && !ctype_digit($token)) continue;
    $out[] = $token;
  }
  return array_values(array_unique($out));
}

function is_store_open($store) {
  if (isset($store['businessStatus'])) return intval($store['businessStatus']) === 0;
  foreach (['isOpen','is_open','open','available','isAvailable','operational'] as $key) {
    if (isset($store[$key])) {
      $v = $store[$key];
      if ($v === true || $v === 1 || $v === '1') return true;
      if ($v === false || $v === 0 || $v === '0') return false;
    }
  }
  $status = normalize_search(($store['businessStatusDesc'] ?? '') . ' ' . ($store['openStatus'] ?? '') . ' ' . ($store['status'] ?? ''));
  if (preg_match('/\b(tutup|closed|close|inactive|offline)\b/', $status)) return false;
  return true;
}

function store_score($store, $q) {
  $tokens = search_tokens($q);
  if (!$tokens) return 1;
  $name = normalize_search($store['storeName'] ?? $store['name'] ?? '');
  $addr = normalize_search($store['storeAddress'] ?? $store['address'] ?? $store['detailAddress'] ?? '');
  $code = normalize_search($store['storeCode'] ?? $store['code'] ?? $store['storeNo'] ?? '');
  $city = normalize_search(($store['cityName'] ?? '') . ' ' . ($store['provinceName'] ?? '') . ' ' . ($store['district'] ?? ''));
  $haystack = trim($name . ' ' . $addr . ' ' . $code . ' ' . $city);
  $query = normalize_search($q);
  $score = 0;
  if ($query && strpos($haystack, $query) !== false) $score += 120;
  foreach ($tokens as $token) {
    if ($token === '') continue;
    if ($code && $code === $token) $score += 40;
    if ($name && strpos($name, $token) !== false) $score += 24;
    if ($addr && strpos($addr, $token) !== false) $score += 14;
    if ($city && strpos($city, $token) !== false) $score += 10;
    if ($code && strpos($code, $token) !== false) $score += 8;
  }
  return $score;
}

function filter_stores($stores, $q) {
  $q = trim((string)$q);
  if ($q === '') return array_slice($stores, 0, 80);
  $scored = [];
  foreach ($stores as $store) {
    $score = store_score($store, $q);
    if ($score <= 0) continue;
    $store['_searchScore'] = $score;
    $scored[] = $store;
  }
  usort($scored, function($a, $b) {
    $scoreDiff = ($b['_searchScore'] ?? 0) <=> ($a['_searchScore'] ?? 0);
    if ($scoreDiff !== 0) return $scoreDiff;
    $openDiff = (is_store_open($b) ? 1 : 0) <=> (is_store_open($a) ? 1 : 0);
    if ($openDiff !== 0) return $openDiff;
    return strcmp($a['storeName'] ?? '', $b['storeName'] ?? '');
  });
  return array_slice($scored, 0, 80);
}

function all_anchor_points() {
  return [
    ['key'=>'jakarta', 'name'=>'Jakarta', 'lat'=>-6.214722, 'lng'=>106.845001, 'aliases'=>['jakarta','sudirman','thamrin','kemang','kelapa gading','pik','pantai indah kapuk']],
    ['key'=>'tangerang', 'name'=>'Tangerang', 'lat'=>-6.178306, 'lng'=>106.631889, 'aliases'=>['tangerang','bsd','serpong','gading serpong','alam sutera','karawaci','ciledug']],
    ['key'=>'bekasi', 'name'=>'Bekasi', 'lat'=>-6.238270, 'lng'=>106.975573, 'aliases'=>['bekasi','cikarang','tambun']],
    ['key'=>'bogor', 'name'=>'Bogor', 'lat'=>-6.595038, 'lng'=>106.816635, 'aliases'=>['bogor','sentul','cibinong','depok']],
    ['key'=>'bandung', 'name'=>'Bandung', 'lat'=>-6.917464, 'lng'=>107.619123, 'aliases'=>['bandung','cimahi','dago','buah batu','setiabudi']],
    ['key'=>'semarang', 'name'=>'Semarang', 'lat'=>-6.966667, 'lng'=>110.416664, 'aliases'=>['semarang','ungaran']],
    ['key'=>'yogyakarta', 'name'=>'Yogyakarta', 'lat'=>-7.795580, 'lng'=>110.369490, 'aliases'=>['yogyakarta','jogja','sleman','bantul','malioboro']],
    ['key'=>'solo', 'name'=>'Solo', 'lat'=>-7.575489, 'lng'=>110.824327, 'aliases'=>['solo','surakarta']],
    ['key'=>'surabaya', 'name'=>'Surabaya', 'lat'=>-7.257472, 'lng'=>112.752088, 'aliases'=>['surabaya','sidoarjo','gresik']],
    ['key'=>'malang', 'name'=>'Malang', 'lat'=>-7.966620, 'lng'=>112.632632, 'aliases'=>['malang','batu']],
    ['key'=>'bali_denpasar', 'name'=>'Bali Denpasar', 'lat'=>-8.670458, 'lng'=>115.212629, 'aliases'=>['bali','denpasar','teuku umar','simpang 6','simpang enam','renon','sanur','sesetan']],
    ['key'=>'bali_badung', 'name'=>'Bali Badung', 'lat'=>-8.650000, 'lng'=>115.166667, 'aliases'=>['badung','kuta','seminyak','canggu','dalung','kerobokan','jimbaran','nusa dua']],
    ['key'=>'medan', 'name'=>'Medan', 'lat'=>3.595196, 'lng'=>98.672226, 'aliases'=>['medan','binjai','deli serdang']],
    ['key'=>'palembang', 'name'=>'Palembang', 'lat'=>-2.976074, 'lng'=>104.775431, 'aliases'=>['palembang']],
    ['key'=>'pekanbaru', 'name'=>'Pekanbaru', 'lat'=>0.507068, 'lng'=>101.447779, 'aliases'=>['pekanbaru','riau']],
    ['key'=>'padang', 'name'=>'Padang', 'lat'=>-0.947083, 'lng'=>100.417181, 'aliases'=>['padang','bukittinggi']],
    ['key'=>'batam', 'name'=>'Batam', 'lat'=>1.045626, 'lng'=>104.030453, 'aliases'=>['batam','kepri','kepulauan riau']],
    ['key'=>'lampung', 'name'=>'Bandar Lampung', 'lat'=>-5.397140, 'lng'=>105.266789, 'aliases'=>['lampung','bandar lampung']],
    ['key'=>'makassar', 'name'=>'Makassar', 'lat'=>-5.147665, 'lng'=>119.432732, 'aliases'=>['makassar','gowa']],
    ['key'=>'manado', 'name'=>'Manado', 'lat'=>1.474830, 'lng'=>124.842079, 'aliases'=>['manado']],
    ['key'=>'balikpapan', 'name'=>'Balikpapan', 'lat'=>-1.237927, 'lng'=>116.852852, 'aliases'=>['balikpapan','ikn','penajam']],
    ['key'=>'samarinda', 'name'=>'Samarinda', 'lat'=>-0.502106, 'lng'=>117.153709, 'aliases'=>['samarinda']],
    ['key'=>'banjarmasin', 'name'=>'Banjarmasin', 'lat'=>-3.318606, 'lng'=>114.594378, 'aliases'=>['banjarmasin']],
    ['key'=>'pontianak', 'name'=>'Pontianak', 'lat'=>-0.026330, 'lng'=>109.342503, 'aliases'=>['pontianak']],
    ['key'=>'mataram', 'name'=>'Mataram', 'lat'=>-8.583333, 'lng'=>116.116667, 'aliases'=>['mataram','lombok']],
    ['key'=>'kupang', 'name'=>'Kupang', 'lat'=>-10.177200, 'lng'=>123.607032, 'aliases'=>['kupang']],
  ];
}

function choose_anchor_points($q) {
  $qNorm = normalize_search($q);
  $all = all_anchor_points();
  if ($qNorm === '') return array_slice($all, 0, 8);
  $matched = [];
  foreach ($all as $point) {
    foreach ($point['aliases'] as $alias) {
      if (strpos($qNorm, normalize_search($alias)) !== false) {
        $matched[$point['key']] = $point;
        break;
      }
    }
  }
  if ($matched) {
    // Tambahkan Jakarta sebagai fallback karena beberapa API tetap butuh titik default.
    $matched['jakarta'] = $all[0];
    return array_values($matched);
  }
  return $all;
}

function cache_file_path($cacheKey) {
  $dir = sys_get_temp_dir();
  return rtrim($dir, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'tomoro_store_cache_v3_' . md5($cacheKey) . '.json';
}

function fetch_stores_from_anchors($q, $pagesPerAnchor, $pageSize, $force = false) {
  global $API_BASE, $CACHE_TTL;
  $anchors = choose_anchor_points($q);
  $pagesPerAnchor = max(1, min(8, intval($pagesPerAnchor)));
  $pageSize = max(10, min(50, intval($pageSize)));
  $cacheKey = json_encode(['anchors'=>array_column($anchors, 'key'), 'pages'=>$pagesPerAnchor, 'size'=>$pageSize]);
  $cache = cache_file_path($cacheKey);
  if (!$force && is_file($cache) && (time() - filemtime($cache) < $CACHE_TTL)) {
    $cached = json_decode(file_get_contents($cache), true);
    if (is_array($cached) && isset($cached['records']) && is_array($cached['records'])) return [$cached['records'], $anchors, true];
  }

  $urls = [];
  foreach ($anchors as $point) {
    for ($pageNo = 1; $pageNo <= $pagesPerAnchor; $pageNo++) {
      $urls[] = $API_BASE . '/storeInfo/getStoreList/v3?' . http_build_query([
        'pageNo' => $pageNo,
        'centerPointLatitude' => $point['lat'],
        'centerPointLongitude' => $point['lng'],
        'pageSize' => $pageSize,
      ]);
    }
  }

  $payloads = http_get_json_many($urls);
  $merged = [];
  $seen = [];
  foreach ($payloads as $payload) {
    if (!$payload) continue;
    $records = get_store_records($payload);
    foreach ($records as $store) {
      $key = store_key($store);
      if ($key === '' || isset($seen[$key])) continue;
      $seen[$key] = true;
      $merged[] = $store;
    }
  }

  if ($merged) {
    @file_put_contents($cache, json_encode(['records' => $merged, 'cached_at' => time()], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  }
  return [$merged, $anchors, false];
}

$action = $_GET['action'] ?? '';
try {
  if ($action === 'outlets') {
    $q = trim($_GET['q'] ?? '');
    $pageSize = max(10, min(50, intval($_GET['page_size'] ?? 50)));
    $pagesPerAnchor = max(1, min(8, intval($_GET['pages_per_anchor'] ?? $_GET['max_pages'] ?? 4)));
    $force = isset($_GET['force']) && $_GET['force'] === '1';
    [$stores, $anchors, $fromCache] = fetch_stores_from_anchors($q, $pagesPerAnchor, $pageSize, $force);
    $filtered = filter_stores($stores, $q);
    json_response([
      'ok' => true,
      'data' => [
        'records' => $filtered,
        'stores' => $filtered,
        'total_loaded' => count($stores),
        'total_filtered' => count($filtered),
        'search_keyword' => $q,
        'search_scope' => 'national_multi_coordinate',
        'from_cache' => $fromCache,
        'anchor_count' => count($anchors),
        'anchors' => array_map(function($p){ return $p['name']; }, $anchors),
      ]
    ]);
  }

  if ($action === 'menu') {
    $storeCode = trim($_GET['store_code'] ?? $_GET['storeCode'] ?? '');
    if ($storeCode === '') json_response(['ok' => false, 'error' => 'store_code wajib diisi'], 400);
    global $API_BASE;
    $url = $API_BASE . '/menu/getMenuList?' . http_build_query([
      'storeCode' => $storeCode,
      'mainMenuType' => 1,
    ]);
    $payload = http_get_json($url);
    json_response($payload);
  }

  json_response(['ok' => false, 'error' => 'action tidak dikenal. Gunakan action=outlets atau action=menu'], 404);
} catch (Exception $e) {
  json_response(['ok' => false, 'error' => $e->getMessage()], 502);
}

(function(){
  /* ========= UTIL ========= */
  const qs  = (s, el=document) => el.querySelector(s);
  const qsa = (s, el=document) => Array.from(el.querySelectorAll(s));
  const formatIDR = n => 'Rp ' + Number(n ?? 0).toLocaleString('id-ID');

  const safeText = (s) => String(s ?? '').replace(/[<>]/g,'');
  const norm = (s) => String(s||'').toLowerCase().trim();
  const normNameKey = (s) => String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g,'')
    .toLowerCase()
    .replace(/\s+/g,' ')
    .trim();

  function isFore1Liter(item){
    const raw = `${norm(item?.cat || '')} ${norm(item?.name || '')}`;
    return /1\s*l|1\s*liter/.test(raw)
      || raw.includes('foreveryone 1l')
      || raw.includes('forevryone 1l')
      || raw.includes('foreveryone 1 liter')
      || raw.includes('forevryone 1 liter');
    }
    
  function isNoVariantItem(item){
  const c = norm(item?.cat || '');

  return (
    c === 'food' ||
    c === 'kenangan toast' ||
    c === 'chef martin praja: signature bake' ||
    /\bpastry\b/.test(c)
  );
}

const EXTENDED_ICE_PRODUCT_NAMES = new Set([
'OG Aren Milky Speculoosi',
'OG Aren Speculoos Latte',
'Dua Shot OG Aren',
'Mocha Caramel',
'Tiramisu Latte',
'Tiramisu Mocha Latte',
'Toffee Nut Latte',
'Toffee Nut Aren Latte',
'Toffee Nut Oat Latte',
'Pistachio Aren Latte',
'Kopi Kenangan Mantan',
'Caramel Latte',
'Dua Shot Iced Shaken',
'Caramel Macchiato',
'Hazelnut Latte',
'Kopi Susu Black Aren',
'Matcha Espresso',
'Mocha Latte',
'Vanilla Latte',
'Avocado Coffee',
'Spanish Latte',
'Creamy Aren Latte',
'Butterscotch Aren Latte',
'Butterscotch Sea Salt Latte',
'Americano',
'Cappuccino',
'Latte',
'Choco Caramel',
'Toffee Nut Choco Macchiato',
'Milk Oreo Crumble',
'Babyccino',
'Hazelnut Choco Milk Tea',
'Avocado Caramel',
'Avocado Milk',
'Caramel Dutch Choco',
'Dutch Chocolate',
'Hazelnut Dutch Choco',
'Lemon Black Tea',
'Kenangan Milk Tea',
'Milo Dinosaurus',
'Oreo Shake',
'Raspberry Hibiscus',
'Susu Grass Jelly',
'Thai Tea',
'Matcha Latte',
'Oatside Kopi Kenangan Mantan',
'Oatside Latte',
'Oatside Matcha Latte',
'Canele Aren',
'Aren Apple Pie',
'Choco Muffin',
'Blueberry Muffin',
'Choco Mocha Swirl Toast',
'Vanilla Choux Puff',
'Strawberry Choux Puff',
'Chocolate Choux Puff',
'Donut Tiramisu',
'Danish Tiramisu',
'Salt Bread Original',
'Salt Bread Beef and Cheese',
'Canelé Original',
'Canele Toffee Nut Crumble',
'Donut Abon',
'Donut Almond',
'Roti Gulung Abon',
'Roti Gulung Aren',
'Sandwich Smoked Beef and Cheese',
'Sandwich Chicken Tar Tar',
'Dirty Croissant Milo',
'Bambang Choco Cheese Toast',
'Adam Ayam Toast',
'Wahyu Sapi Toast',
'Butter Croissant',
'Chocolate Croissant',
'Roti Coklat Klasik',
'Roti Susu Manis',
'Roti Keju Manis',
'Roti Srikaya',
'Choco Chip Cookies',
'Join the Dark Side Cookie',
'Friend Chip Cookie',
].map(normNameKey));

function itemHasExtendedIceOptions(item){
  return EXTENDED_ICE_PRODUCT_NAMES.has(normNameKey(item?.name || ''));
}

function getIceLabel(value, fallback='Normal Ice'){
  if(value === 'LESS') return 'Less Ice';
  return fallback;
}

  function variantKey(v){
    return [v.temp,v.size,v.sweet,v.ice].join('|');
  }

  function variantLabel(item, v){
    if(isNoVariantItem(item)) return '';
    const temp = v.temp === 'HOT' ? 'Hot' : 'Iced';
    const sweet= v.sweet === 'LESS' ? 'Less Sweet' : 'Normal Sweet';
    const ice  = getIceLabel(v.ice);
    return `${sweet}, ${temp}`;
  }

  function buildVariantChips(line, item){
    const chips = [];
    if(line?.promoType === 'HEMAT2'){
      chips.push(`<span class="cart-chip promo-b1g1-chip">HEMAT 2</span>`);
    }

    if(isNoVariantItem(item)) return chips.join('');
    const v = line?.variant || {};
    if(!v) return chips.join('');

    if(typeof isFore1Liter === 'function' && isFore1Liter(item)){
      const sweet = (v.sweet === 'LESS') ? 'Less Sweet' : 'Normal Sweet';
      chips.push(`<span class="cart-chip">${sweet}</span>`);
      return chips.join('');
    }

    if(v.temp){
      const isHot = v.temp === 'HOT';
      chips.push(`<span class="cart-chip ${isHot ? 'temp-hot' : 'temp-iced'}">${isHot ? 'Hot' : 'Iced'}</span>`);
    }
    if(v.sweet){
      chips.push(`<span class="cart-chip">${v.sweet === 'LESS' ? 'Less Sweet' : 'Normal Sweet'}</span>`);
    }
    return chips.join('');
  }
  
    /* ========= NAV BURGER ========= */
(function () {
  const nav = document.getElementById('brandBurgerNav');
  const toggle = document.getElementById('brandBurgerToggle');

  if (!nav || !toggle) return;

  function setMenuOpen(isOpen) {
    nav.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function syncFloatingNav() {
    const shouldShow = window.scrollY > 140;
    nav.classList.toggle('show', shouldShow);
    nav.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');

    if (!shouldShow) {
      setMenuOpen(false);
    }
  }

  toggle.addEventListener('click', function (e) {
    e.stopPropagation();
    if (!nav.classList.contains('show')) return;
    setMenuOpen(!nav.classList.contains('open'));
  });

  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  window.addEventListener('scroll', syncFloatingNav, { passive: true });
  window.addEventListener('resize', syncFloatingNav);

  syncFloatingNav();
})();

  /* ========= THEME ========= */
  const themeToggle = qs('#themeToggle');
  function applyThemeFromStorage(){
    try{
      const saved = localStorage.getItem('theme');
      document.documentElement.classList.toggle('dark', saved === 'dark');
      themeToggle?.setAttribute('aria-pressed', saved === 'dark' ? 'true' : 'false');
    }catch(e){}
  }
  themeToggle?.addEventListener('click', ()=>{
    try{
      const isDark = document.documentElement.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    }catch(e){}
  });
  applyThemeFromStorage();

  /* ========= STATE ========= */
  const state = {
  items: [],
  cart: [],
  category: 'SEMUA',
  search: '',
  promo: 'HEMAT2',
  outlets: [],
  outletQuery: '',
  outletSearching: false,
  outletSearchTimer: null,
  outletSearchSeq: 0,
  selectedOutlet: null,
  apiError: '',
  b1g1: { step:'paid', paidProductId:null },
  detail: { productId: null, freeProductId: null, mode:'single', variant: { temp:'ICED', size:'REG', sweet:'NORMAL', ice:'NORMAL' } }
};
  const HEMAT2_PACKAGE_DISCOUNT = 1000;


  /* ========= TOMORO API OUTLET + MENU ========= */
  const OUTLET_STORAGE_KEY = 'tomoro_selected_outlet_v1';
  const HIDDEN_API_CATEGORY_RE = /^(healing\s+series|may\s+promo|1\s*l\s*bottle|1l\s*bottle|master\s*s\.?o\.?e\s*series|food|merchandise)$/i;

  function getAppConfig(){ return window.APP_CONFIG || {}; }
  function getConfigNumber(key, fallback){
    const val = Number(getAppConfig()?.[key]);
    return Number.isFinite(val) ? val : fallback;
  }
  function getApiDiscountRate(){ return getConfigNumber('apiDiscountRate', 0.5); }
  function getApiMarginPerItem(){ return getConfigNumber('apiMarginPerItem', 2000); }
  function calcApiDisplayPrice(apiPrice){
    const price = Number(apiPrice || 0);
    if(!Number.isFinite(price) || price <= 0) return 0;
    return Math.max(0, Math.round(price * getApiDiscountRate()) + getApiMarginPerItem());
  }
  function parseMoney(value){
    if(typeof value === 'number') return value;
    if(value == null) return 0;
    const str = String(value).replace(/[^0-9.,-]/g, '').replace(/\./g, '').replace(',', '.');
    const num = Number(str);
    return Number.isFinite(num) ? num : 0;
  }
  function firstDefined(obj, keys){
    if(!obj || typeof obj !== 'object') return undefined;
    for(const key of keys){
      if(obj[key] !== undefined && obj[key] !== null && obj[key] !== '') return obj[key];
    }
    return undefined;
  }
  function normalizeTomoroUrl(url){
    url = String(url || '').trim();
    if(!url) return './img/tomoro-logo.png';
    if(url.startsWith('//')) return 'https:' + url;
    if(/^https?:\/\//i.test(url)) return url;
    if(url.startsWith('/')) return 'https://api-service.tomoro-coffee.id' + url;
    return url;
  }
  function extractTomoroImage(raw){
    const pic = raw?.picture || raw?.pictures || {};
    if(typeof pic === 'string') return normalizeTomoroUrl(pic);
    const fromPic = firstDefined(pic, ['mini','small','medium','large','url','pictureUrl']);
    if(fromPic) return normalizeTomoroUrl(fromPic);
    const urls = raw?.pictureUrls || raw?.picture_urls || raw?.imageUrls || raw?.images;
    if(Array.isArray(urls) && urls.length){
      const first = urls.find(Boolean);
      if(typeof first === 'string') return normalizeTomoroUrl(first);
      const nested = firstDefined(first, ['mini','small','medium','large','url','pictureUrl']);
      if(nested) return normalizeTomoroUrl(nested);
    }
    const direct = firstDefined(raw, ['image','img','imageUrl','image_url','thumbnail','thumbnailUrl','thumbnail_url']);
    return normalizeTomoroUrl(direct);
  }
  function hashCode(str){
    let hash = 0;
    str = String(str || '');
    for(let i=0;i<str.length;i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
    return Math.abs(hash);
  }
  function detectTomoroSoldOut(raw){
    if(raw?.isSellOut === 0 || String(raw?.menuSecondaryTag || '').toLowerCase().includes('sold out')) return true;
    const bools = [raw?.soldOut, raw?.isSoldOut, raw?.is_sold_out, raw?.outOfStock, raw?.out_of_stock, raw?.disabled, raw?.isDisabled];
    if(bools.some(v => v === true || v === 1 || String(v).toLowerCase() === 'true')) return true;
    const status = String(firstDefined(raw, ['stockStatus','stock_status','availability','availableStatus','saleStatus','status']) || '').toLowerCase();
    if(/habis|sold\s*out|empty|kosong|unavailable|not\s*available|inactive/.test(status)) return true;
    const stock = firstDefined(raw, ['stock','qty','quantity','stockQty','stock_qty','availableQty','available_qty']);
    if(stock !== undefined && stock !== '' && Number(stock) <= 0) return true;
    if(raw?.available === false || raw?.isAvailable === false || raw?.is_available === false) return true;
    return false;
  }
  function extractTomoroMenuGroups(payload){
    const data = payload?.data || payload || {};
    if(Array.isArray(data?.menuVos)) return data.menuVos;
    if(Array.isArray(data?.menuVOs)) return data.menuVOs;
    if(Array.isArray(data?.menus)) return data.menus;
    if(Array.isArray(data?.menuGroups)) return data.menuGroups;
    if(Array.isArray(data?.groups)) return data.groups;
    if(Array.isArray(payload?.menuVos)) return payload.menuVos;
    return [];
  }
  function extractProductsFromTomoroGroup(group){
    return firstDefined(group, ['items','menuItems','products','spuVos','productVos','menus']) || [];
  }
  function normalizeTomoroProduct(raw, groupName, fallbackIndex=0){
    const name = String(firstDefined(raw, ['name','productName','product_name','displayName','title']) || '').trim();
    if(!name) return null;
    const cat = String(groupName || firstDefined(raw, ['menuName','category','categoryName','cat']) || 'Lainnya').trim();
    if(HIDDEN_API_CATEGORY_RE.test(cat)) return null;
    const apiPrice = parseMoney(firstDefined(raw, ['price','salePrice','sellingPrice','finalPrice','basePrice']));
    const linePrice = parseMoney(firstDefined(raw, ['linePrice','originPrice','originalPrice','normalPrice','listPrice'])) || apiPrice;
    const idRaw = firstDefined(raw, ['id_product','productId','product_id','id','code','spuCode','skuNo','itemNo','menuCode']);
    const soldOut = detectTomoroSoldOut(raw);
    return {
      id_product: Number(idRaw) || hashCode(`${cat}|${name}|${fallbackIndex}`),
      api_product_id: idRaw || '',
      name,
      cat,
      image: extractTomoroImage(raw),
      description: String(firstDefined(raw, ['desc','description','productDesc','product_description']) || '').trim(),
      price: calcApiDisplayPrice(apiPrice),
      price_old: Number(linePrice || apiPrice || 0),
      api_price: apiPrice,
      api_line_price: linePrice,
      extra_large: 0,
      promo_enabled: apiPrice > 0,
      hot_available: !/frappe|ice blended|food|croissant|pastry|toast|cookie|cake|1\s*l|bottle|merchandise/i.test(`${cat} ${name}`),
      api_sold_out: soldOut,
      api_available: !soldOut,
      api_raw: raw
    };
  }
  function extractApiMenuItems(payload){
    const out = [];
    const groups = extractTomoroMenuGroups(payload);
    groups.forEach((group, gi) => {
      const groupName = String(firstDefined(group, ['menuName','name','category','categoryName','title']) || 'Lainnya').trim();
      if(HIDDEN_API_CATEGORY_RE.test(groupName)) return;
      const products = extractProductsFromTomoroGroup(group);
      if(!Array.isArray(products)) return;
      products.forEach((raw, pi) => {
        const item = normalizeTomoroProduct(raw, groupName, gi * 10000 + pi);
        if(item) out.push(item);
      });
    });
    return out;
  }
  function parseBooleanLike(value){
    if(value === true || value === false) return value;
    if(value === 1 || value === 0) return Boolean(value);
    if(value == null) return undefined;
    const str = String(value).trim().toLowerCase();
    if(!str) return undefined;
    if(['true','1','yes','y','open','opened','buka','aktif','active','available'].includes(str)) return true;
    if(['false','0','no','n','closed','close','tutup','inactive','nonaktif','unavailable'].includes(str)) return false;
    return undefined;
  }
  function detectOutletOpen(raw){
    if(raw?.businessStatus !== undefined && raw?.businessStatus !== null) return Number(raw.businessStatus) === 0;
    const explicit = firstDefined(raw, ['isOpen','is_open','open','available','isAvailable','is_available','operational']);
    const parsed = parseBooleanLike(explicit);
    if(parsed !== undefined) return parsed;
    const status = String(firstDefined(raw, ['businessStatusDesc','openStatus','open_status','storeStatus','store_status','status']) || '').toLowerCase();
    if(/tutup|closed|close|offline|nonaktif|inactive|not\s*open|sedang\s*tutup/.test(status)) return false;
    if(/buka|open|available|aktif|active/.test(status)) return true;
    return true;
  }
  function extractApiOutlets(payload){
    const data = payload?.data || payload || {};
    const list = data?.records || data?.store || data?.stores || data?.outlets || payload?.records || payload?.stores || [];
    return Array.isArray(list) ? list.map((raw, index) => {
      const code = String(firstDefined(raw, ['storeCode','store_code','code','storeNo','id','storeId']) || '').trim();
      const name = String(firstDefined(raw, ['storeName','store_name','name','outletName','outlet_name']) || code || `Outlet ${index+1}`).trim();
      const address = String(firstDefined(raw, ['storeAddress','store_address','address','detailAddress']) || '').trim();
      const isOpen = detectOutletOpen(raw);
      return {
        code,
        store_code: code,
        name,
        address,
        city: String(firstDefined(raw, ['cityName','city','district','provinceName']) || '').trim(),
        isOpen,
        closeTime: firstDefined(raw, ['closeTime','realCloseTime','close_time']) || '',
        openStatus: isOpen ? 'Buka' : 'Tutup',
        raw
      };
    }).filter(x => x.code || x.name) : [];
  }
  function outletKey(outlet){
    return norm(String(outlet?.code || outlet?.store_code || outlet?.name || ''));
  }
  function mergeOutlets(nextOutlets){
    const map = new Map();
    [...(state.outlets || []), ...(nextOutlets || [])].forEach(outlet => {
      const key = outletKey(outlet);
      if(!key) return;
      const existing = map.get(key);
      if(!existing || (!existing.isOpen && outlet.isOpen)) map.set(key, outlet);
    });
    state.outlets = Array.from(map.values());
    return state.outlets;
  }
  function setOutletSearching(isSearching, message=''){
    state.outletSearching = Boolean(isSearching);
    const status = qs('#outletModalStatus');
    if(status && message) status.textContent = message;
    renderOutletList();
  }
  function buildProxyUrl(base, action, params={}){
    const url = new URL(base, window.location.href);
    if(base.includes('api-proxy.php')) url.searchParams.set('action', action);
    Object.entries(params).forEach(([key, val]) => {
      if(val !== undefined && val !== null && val !== '') url.searchParams.set(key, val);
    });
    return url.toString();
  }
  async function fetchJsonFromCandidates(action, params={}){
    const candidates = [];
    const cfg = getAppConfig();
    if(cfg.apiProxyBase) candidates.push(String(cfg.apiProxyBase));
    candidates.push('./api-proxy.php');
    candidates.push('/api');
    let lastErr = null;
    for(const base of candidates){
      try{
        const endpoint = base.endsWith('/api') || base === '/api'
          ? `${base}/${action}`
          : base;
        const url = buildProxyUrl(endpoint, action, params);
        const res = await fetch(url, { headers: { 'Accept': 'application/json' }, cache: 'no-store' });
        const text = await res.text();
        let json = {};
        try{ json = text ? JSON.parse(text) : {}; }catch(parseErr){ throw new Error(`Proxy tidak mengembalikan JSON (${res.status})`); }
        if(!res.ok || json?.ok === false) throw new Error(typeof json?.error === 'string' ? json.error : `HTTP ${res.status}`);
        return json;
      }catch(err){
        lastErr = err;
        console.warn('[Tomoro API] gagal:', base, err?.message || err);
      }
    }
    throw lastErr || new Error('API proxy tidak tersedia');
  }
  function renderCatalogStatus(title, desc=''){
    if(!menuEl) return;
    menuEl.innerHTML = `
      <div class="catalog-status-card">
        <strong>${safeText(title)}</strong>
        ${desc ? `<span>${safeText(desc)}</span>` : ''}
      </div>
    `;
  }
  function createOutletSelectorUI(){
    if(qs('#outletSelectorModal')) return;
    const badge = document.createElement('div');
    badge.id = 'selectedOutletBadge';
    badge.className = 'selected-outlet-badge';
    badge.innerHTML = `
      <div><span>Outlet dipilih</span><strong id="selectedOutletText">Belum memilih outlet</strong></div>
      <button type="button" id="btnChangeOutlet">Ganti outlet</button>
    `;
    const notice = qs('#noteCard');
    if(notice?.parentNode) notice.parentNode.insertBefore(badge, notice.nextSibling);

    const modal = document.createElement('div');
    modal.id = 'outletSelectorModal';
    modal.className = 'outlet-modal';
    modal.setAttribute('aria-hidden','true');
    modal.innerHTML = `
      <div class="outlet-modal__overlay"></div>
      <div class="outlet-modal__card" role="dialog" aria-modal="true" aria-labelledby="outletModalTitle">
        <div class="outlet-modal__head">
          <div>
            <h3 id="outletModalTitle">Pilih outlet terlebih dahulu</h3>
            <p>Menu, gambar, harga, dan stok Tomoro akan mengikuti outlet yang kamu pilih.</p>
          </div>
        </div>
        <div class="outlet-search-wrap">
          <input id="outletSearchInput" type="search" placeholder="Ketik nama outlet, kota, area, atau kode outlet..." autocomplete="off" inputmode="search">
        </div>
        <div id="outletModalStatus" class="outlet-modal__status">Ketik minimal 2 huruf untuk mencari outlet nasional.</div>
        <div id="outletList" class="outlet-list outlet-list--suggestions"></div>
        <button type="button" id="btnRetryOutlet" class="outlet-retry" hidden>Coba ulang pencarian</button>
      </div>
    `;
    document.body.appendChild(modal);
    qs('#btnChangeOutlet')?.addEventListener('click', () => openOutletModal(true));
    qs('#outletSearchInput')?.addEventListener('input', handleOutletSearchInput);
    qs('#btnRetryOutlet')?.addEventListener('click', () => {
      const q = qs('#outletSearchInput')?.value || state.outletQuery || '';
      searchOutlets(q, true);
    });
    qs('#outletList')?.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-outlet-key]');
      if(!btn) return;
      const outlet = state.outlets.find(x => outletKey(x) === btn.dataset.outletKey);
      if(!outlet) return;
      if(!outlet.isOpen){
        alert('Outlet ini sedang tutup, silakan pilih outlet yang berstatus buka.');
        return;
      }
      await selectOutlet(outlet);
    });
  }
  function updateSelectedOutletUI(){
    const text = qs('#selectedOutletText');
    if(text) text.textContent = state.selectedOutlet?.name || 'Belum memilih outlet';
    const pickup = formEl?.pickup || qs('#pickup');
    if(pickup && state.selectedOutlet){
      pickup.value = state.selectedOutlet.name;
      pickup.readOnly = true;
      pickup.title = 'Outlet sudah dikunci dari pilihan awal. Klik Ganti outlet untuk mengubah.';
    }
    updateButtonState?.();
  }
  function openOutletModal(resetSearch=false){
    createOutletSelectorUI();
    const modal = qs('#outletSelectorModal');
    if(!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden','false');
    document.documentElement.style.overflow='hidden';
    document.body.style.overflow='hidden';
    const input = qs('#outletSearchInput');
    if(resetSearch && input){
      input.value = '';
      state.outletQuery = '';
      state.outlets = [];
      state.outletSearching = false;
      renderOutletList();
    }
    setTimeout(()=>input?.focus(), 0);
  }
  function closeOutletModal(){
    const modal = qs('#outletSelectorModal');
    if(!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden','true');
    document.documentElement.style.overflow='';
    document.body.style.overflow='';
  }
  function outletSearchError(err){
    const status = qs('#outletModalStatus');
    const retry = qs('#btnRetryOutlet');
    if(status) status.textContent = `Outlet belum bisa dimuat. ${err?.message || 'API belum merespons.'}`;
    if(retry) retry.hidden = false;
    renderOutletList();
  }
  async function searchOutlets(query, force=false){
    query = String(query || '').trim();
    state.outletQuery = query;
    if(query.length < 2 && !force){
      state.outlets = [];
      renderOutletList();
      return [];
    }
    const seq = ++state.outletSearchSeq;
    setOutletSearching(true, `Mencari outlet nasional multi-area untuk “${query}”...`);
    const retry = qs('#btnRetryOutlet');
    if(retry) retry.hidden = true;
    try{
      const json = await fetchJsonFromCandidates('outlets', { q: query, page_size: 50, pages_per_anchor: 4, national: 1, force: force ? 1 : '' });
      if(seq !== state.outletSearchSeq) return state.outlets;
      const outlets = extractApiOutlets(json);
      state.outlets = [];
      mergeOutlets(outlets);
      setOutletSearching(false);
      renderOutletList();
      return state.outlets;
    }catch(err){
      if(seq !== state.outletSearchSeq) return state.outlets;
      state.outlets = [];
      state.outletSearching = false;
      outletSearchError(err);
      return [];
    }
  }
  function handleOutletSearchInput(){
    const q = String(qs('#outletSearchInput')?.value || '').trim();
    state.outletQuery = q;
    if(state.outletSearchTimer) clearTimeout(state.outletSearchTimer);
    if(q.length < 2){
      state.outlets = [];
      state.outletSearching = false;
      renderOutletList();
      const status = qs('#outletModalStatus');
      if(status) status.textContent = 'Ketik minimal 2 huruf untuk mencari outlet nasional.';
      return;
    }
    state.outletSearchTimer = setTimeout(() => searchOutlets(q), 320);
  }
  function renderOutletList(){
    const listEl = qs('#outletList');
    const status = qs('#outletModalStatus');
    if(!listEl) return;
    const q = norm(qs('#outletSearchInput')?.value || state.outletQuery || '');
    if(!q || q.length < 2){
      listEl.innerHTML = '';
      if(status) status.textContent = 'Ketik minimal 2 huruf untuk mencari outlet nasional.';
      return;
    }
    if(state.outletSearching){
      listEl.innerHTML = '<div class="outlet-loading">Mencari outlet...</div>';
      return;
    }
    const filtered = state.outlets
      .filter(outlet => norm(`${outlet.name} ${outlet.code} ${outlet.address} ${outlet.city} ${outlet.openStatus}`).includes(q) || state.outlets.length <= 80)
      .sort((a,b) => Number(b.isOpen) - Number(a.isOpen) || String(a.name).localeCompare(String(b.name)));
    const openCount = filtered.filter(outlet => outlet.isOpen).length;
    if(status) status.textContent = filtered.length
      ? `${filtered.length} sugesti ditemukan dari pencarian nasional • ${openCount} outlet buka. Outlet tutup tetap terlihat tetapi tidak bisa dipilih.`
      : 'Outlet tidak ditemukan dari API nasional multi-area. Coba kata kunci lebih pendek, misalnya “teuku umar”, “denpasar”, atau kode outlet.';
    listEl.innerHTML = filtered.map(outlet => {
      const key = outletKey(outlet);
      const statusText = outlet.isOpen ? 'Buka' : 'Tutup / tidak bisa dipilih';
      const disabledAttr = outlet.isOpen ? '' : ' disabled aria-disabled="true" title="Outlet sedang tutup"';
      return `
        <button type="button" class="outlet-item outlet-suggestion ${outlet.isOpen ? 'is-open' : 'is-closed'}" data-outlet-key="${safeText(key)}"${disabledAttr}>
          <strong>${safeText(outlet.name)}</strong>
          <span>${safeText(outlet.address || outlet.city || outlet.code || 'alamat tidak tersedia')}</span>
          <em class="${outlet.isOpen ? 'is-open' : 'is-closed'}">${safeText(statusText)}</em>
        </button>
      `;
    }).join('');
  }
  function getSavedOutlet(){
    try{
      const raw = localStorage.getItem(OUTLET_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    }catch(e){ return null; }
  }
  async function selectOutlet(outlet){
    if(!outlet?.isOpen){
      alert('Outlet ini sedang tutup, silakan pilih outlet yang berstatus buka.');
      return;
    }
    state.selectedOutlet = {
      code: outlet.code || outlet.store_code,
      store_code: outlet.store_code || outlet.code,
      name: outlet.name || outlet.store_name || outlet.code,
      address: outlet.address || '',
      isOpen: outlet.isOpen,
      openStatus: outlet.openStatus || ''
    };
    try{ localStorage.setItem(OUTLET_STORAGE_KEY, JSON.stringify(state.selectedOutlet)); }catch(e){}
    state.cart = [];
    updateSelectedOutletUI();
    closeOutletModal();
    await loadMenuForSelectedOutlet();
  }
  async function loadMenuForSelectedOutlet(){
    const outlet = state.selectedOutlet;
    if(!outlet?.store_code && !outlet?.code) return;
    renderCatalogStatus('Memuat menu outlet...', outlet.name || outlet.store_code || outlet.code);
    try{
      const json = await fetchJsonFromCandidates('menu', { store_code: outlet.store_code || outlet.code });
      const apiMenuItems = extractApiMenuItems(json);
      if(!apiMenuItems.length) throw new Error('Menu kosong dari API atau semua kategori disembunyikan.');
      state.items = apiMenuItems.map(mapItem).filter(Boolean);
      state.category = 'SEMUA';
      state.search = '';
      if(searchEl) searchEl.value = '';
      state.apiError = '';
      renderChips();
      renderHEMAT2Section();
      renderCatalog();
      renderCart();
      syncFooter();
      updateButtonState();
    }catch(err){
      console.warn('[Tomoro menu] gagal:', err);
      state.apiError = err?.message || 'API menu gagal dimuat';
      state.items = [];
      renderChips();
      renderHEMAT2Section();
      renderCatalogStatus('Menu belum bisa dimuat dari API.', 'Cek proxy hosting/API, lalu pilih ulang outlet atau tekan Ganti outlet.');
      alert('Menu outlet belum bisa dimuat. API/proxy belum merespons atau token API perlu diperbarui.');
    }
  }
  async function ensureOutletBeforeOrdering(){
    createOutletSelectorUI();
    const saved = getSavedOutlet();
    if(saved?.isOpen && (saved.store_code || saved.code)){
      state.selectedOutlet = saved;
      updateSelectedOutletUI();
      await loadMenuForSelectedOutlet();
    }else{
      state.selectedOutlet = null;
      try{ localStorage.removeItem(OUTLET_STORAGE_KEY); }catch(e){}
      renderCatalogStatus('Pilih outlet terlebih dahulu', 'Stok dan menu Tomoro akan dimuat sesuai outlet yang dipilih.');
      updateSelectedOutletUI();
      openOutletModal(true);
    }
  }
  
  /* =========================
     TUTORIAL (FIXED + MATCH IMAGE)
     ========================= */
  const btnTutorial   = document.getElementById('btnTutorial');
  const tutorialModal = document.getElementById('tutorialModal');
  const tutorialList  = document.getElementById('tutorialList');
  const tutorialSub   = document.getElementById('tutorialSubtitle');
  const tutorialOk    = document.getElementById('tutorialOk');
  const tutorialCloseX= document.getElementById('tutorialCloseX');

  function parseTutorial(raw){
    const fallback = {
  sub: 'Ikuti langkah berikut sebelum checkout di WhatsApp.',
  steps: [
    { head:'Pilih Produk', desc:'Klik tanda + pada katalog untuk memasukkan menu ke keranjang.' },
    { head:'Cek Keranjang', desc:'Tekan tombol Lihat Keranjang untuk review pesanan.' },
    { head:'Isi Data', desc:'Masukkan nama dan pilih outlet pickup.' },
    { head:'Kirim Pesanan', desc:'Klik Pesan Sekarang untuk langsung diarahkan ke WhatsApp admin.' },
    { head:'Konfirmasi', desc:'Lanjutkan chat dengan admin untuk proses pesanan.' }
  ]
};

    raw = String(raw || '').trim();
    if(!raw) return fallback;

    const lines = raw.replace(/\r/g,'').split('\n').map(s=>s.trim()).filter(Boolean);
    const out = { sub: fallback.sub, steps: [] };

    // kalau baris pertama pendek dan bukan "1." anggap subtitle
    if(lines[0] && lines[0].length <= 80 && !/^\d+\./.test(lines[0])){
      out.sub = lines.shift();
    }

    for(const line of lines){
      const clean = line.replace(/^\d+\.\s*/,'').trim(); // hapus "1. "
      const m = clean.match(/^([^:]{2,50}):\s*(.+)$/);   // "Judul: isi"
      if(m) out.steps.push({ head: m[1].trim(), desc: m[2].trim() });
      else out.steps.push({ head:'', desc: clean });
    }

    if(!out.steps.length) return fallback;
    return out;
  }

  function renderTutorial(meta){
    if(!tutorialList) return;

    const parsed = parseTutorial(meta?.ordering_tutorial || meta?.tutorial || '');
    if(tutorialSub) tutorialSub.textContent = parsed.sub || 'Ikuti langkah berikut sebelum checkout di WhatsApp.';

    tutorialList.innerHTML = '';
    parsed.steps.forEach(step=>{
      const li = document.createElement('li');
      if(step.head){
        li.innerHTML = `<b>${safeText(step.head)}</b>: ${safeText(step.desc)}`;
      }else{
        li.textContent = step.desc;
      }
      tutorialList.appendChild(li);
    });
  }

  function openTutorial(){
    if(!tutorialModal) return;
    tutorialModal.classList.add('is-open');
    btnTutorial?.classList.add('is-open');
    tutorialModal.setAttribute('aria-hidden','false');
    document.documentElement.style.overflow='hidden';
    document.body.style.overflow='hidden';
    setTimeout(()=> tutorialOk?.focus?.(), 0);
  }
  function closeTutorial(){
    if(!tutorialModal) return;
    tutorialModal.classList.remove('is-open');
    btnTutorial?.classList.remove('is-open');
    tutorialModal.setAttribute('aria-hidden','true');
    document.documentElement.style.overflow='';
    document.body.style.overflow='';
  }

  btnTutorial?.addEventListener('click', (e)=>{ e.preventDefault(); openTutorial(); });
  tutorialOk?.addEventListener('click', (e)=>{ e.preventDefault(); closeTutorial(); });
  tutorialCloseX?.addEventListener('click', (e)=>{ e.preventDefault(); closeTutorial(); });

  // klik area gelap / overlay untuk close (robust)
  tutorialModal?.addEventListener('click', (e)=>{
    const t = e.target;
    if(t === tutorialModal) return closeTutorial();
    if(t?.classList?.contains('modal-overlay') || t?.dataset?.close === '1' || t?.closest?.('[data-close="1"]')) return closeTutorial();
  });

  window.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape' && tutorialModal?.classList.contains('is-open')) closeTutorial();
  });
  
  /* ========= FALLBACK MENU ========= */
  async function loadMenuFallback(){
    return [
      {
      id_product: 1,
      name: 'Sea Salt Cloud Caramel Macchiato',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/Sea-Salt-Cloud-Caramel-Macchiato.jpeg',
      description: 'Perpaduan espresso, susu dan sirup caramel dengan tambahan vanilla cloud foam diatasnya',
      price: 17000,
      price_old: 32000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 2,
      name: 'Pistachio Matcha Latte',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/Pistachio-Matcha-Latte.jpeg',
      description: 'Perpaduan harmonis antara matcha premium dan pistachio asli, menghadirkan cita rasa nutty yang unik.',
      price: 16500,
      price_old: 31000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 3,
      name: 'TOMORO Oat Latte',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/TOMORO-Oat-Latte.jpeg',
      description: '"Latte" berarti susu di Italia. Kami menggunakan 100% gula aren dari Indonesia, dicampurkan dengan espresso dan susu yang di steam dengan busa susu tipis di atasnya.',
      price: 14000,
      price_old: 28000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 4,
      name: 'Cheese Cloud Latte',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/Cheese-Cloud-Latte.jpeg',
      description: 'Perpaduan antara TOMORO Blend Espresso, susu yang creamy, dan cheese cloud foam yang manis gurih dan lembut.',
      price: 14000,
      price_old: 28000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 5,
      name: 'Caffe Americano',
      cat: 'Classic Coffee',
      image: './assets/uploads/request-products/1/Caffe-Americano.jpeg',
      description: 'Rasa espresso yang kaya di tuangkan ke air panas, dengan cita rasa cokelat hazelnut dan gula merah.',
      price: 10000,
      price_old: 20000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 6,
      name: 'Caffe Latte',
      cat: 'Classic Coffee',
      image: './assets/uploads/request-products/1/Caffe-Latte.jpeg',
      description: '"Latte" di Italia berarti susu. Campuran antara kopi dan susu yang seimbang dengan busa susu yang tipis dan lembut di atasnya dan disajikan dengan tanpa gula.',
      price: 14000,
      price_old: 28000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 7,
      name: 'Kopi Susu Aren',
      cat: 'Classic Coffee',
      image: './assets/uploads/request-products/1/Kopi-Susu-Aren.jpeg',
      description: 'Untuk minuman yang tidak ada gula, di sarankan pesan Caffe Latte. Kopi Susu Aren Kombinasi dari kopi, gula aren asli dan susu yang creamy.',
      price: 11000,
      price_old: 20500,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 8,
      name: 'Caffe Mocha',
      cat: 'Classic Coffee',
      image: './assets/uploads/request-products/1/Caffe-Mocha.jpeg',
      description: 'Kaya akan espresso dan saus cokelat ganache yang di kombinasi dengan susu steam yang lembut.',
      price: 14500,
      price_old: 27000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 9,
      name: 'Cappuccino',
      cat: 'Classic Coffee',
      image: './assets/uploads/request-products/1/Cappuccino2.jpeg',
      description: 'Cappuccino membutuhkan keterampilan dari barista terbaik, perpaduan espresso yang sempurna dengan susu dan busa susu yang lebih tebal.',
      price: 14000,
      price_old: 28000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 10,
      name: 'Pistachio Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Pistachio-Latte2.jpeg',
      description: 'Perpaduan kopi TOMORO Blend, susu yang creamy, dan pistachio asli yang memberikan rasa lembut, creamy dan nutty.',
      price: 15000,
      price_old: 30000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 11,
      name: 'Caramel Macchiato',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Caramel-Macchiato2.jpeg',
      description: 'Espresso yang intens dicampurkan dengan sirup karamel sebelum ditambahkan ke susu steam yang halus.',
      price: 15000,
      price_old: 30000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 12,
      name: 'Caramel Cheese Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Caramel-Cheese-Latte.jpeg',
      description: 'Perpaduan antara TOMORO Blend Espresso, sirup caramel dan cheese milk yang creamy dan gurih',
      price: 15000,
      price_old: 30000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 13,
      name: 'Spanish Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Spanish-Latte.jpeg',
      description: 'Perpaduan antara TOMORO Blend espresso dan susu yang creamy dengan rasa manis pada setiap tegukan',
      price: 14500,
      price_old: 29000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 14,
      name: 'Spanish Aren Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Spanish-Aren-Latte.jpeg',
      description: 'Perpaduan antara TOMORO Blend espresso, susu yang creamy dengan rasa manis dan sirup gula aren pada setiap tegukan',
      price: 15000,
      price_old: 30000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 15,
      name: 'Coconut Aren Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Coconut-Aren-Latte.jpeg',
      description: 'Welcome Coconut Latte paling asli pertama di Indonesia yang bisa buat ngopi lebih enak terbuat dari buah dan air kelapa asli.',
      price: 14500,
      price_old: 29000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 16,
      name: 'Breve Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Breve-Latte.jpeg',
      description: 'Kami menggunakan half & half susu segar dan krim untuk membuat minuman kopi susu yang lembut dan lebih creamy',
      price: 17000,
      price_old: 34000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 17,
      name: 'Tomoro Coconut Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Coconut-Latte.jpeg',
      description: 'Welcome Coconut Latte paling asli pertama di Indonesia yang bisa buat ngopi lebih enak terbuat dari buah dan air kelapa asli.',
      price: 13500,
      price_old: 27000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 18,
      name: 'Manuka Oat Latte',
      cat: 'Flavored Latte',
      image: './assets/uploads/request-products/1/Manuka-Oat-Latte.jpeg',
      description: 'Perpaduan madu manuka dengan susu oat yang sehat, menjadikan minuman ini cocok buat kalian yang sedang menjalankan hidup sehat.',
      price: 17000,
      price_old: 33000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 19,
      name: 'Strawberry Americano',
      cat: 'Refreshing Series',
      image: './assets/uploads/request-products/1/Strawberry-Americano.jpeg',
      description: 'Perpaduan antara espresso dari TOMORO Blend dan Strawberry Puree asli,menghasilkan rasa manis yang menyegarkan.',
      price: 11500,
      price_old: 23000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 20,
      name: 'Lemonade Americano',
      cat: 'Refreshing Series',
      image: './assets/uploads/request-products/1/Lemonade-Americano.jpeg',
      description: 'Ekstrak lemon dicampur dengan Cafe Americano, memberikan sensasi rasa yang sangat berbeda. Sangat menyegarkan dan cocok untuk pelepas dahaga.',
      price: 12000,
      price_old: 24000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 21,
      name: 'Strawberry Jasmine Tea',
      cat: 'Coffee',
      image: './assets/uploads/request-products/1/Strawberry-Jasmine-Tea.jpeg',
      description: 'Perpaduan sempurna dari rasa manis dari Strawberry Puree Asli dan wangi dari Jasmine Green Tea',
      price: 11500,
      price_old: 23000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 22,
      name: 'Pink Pop Lemonade',
      cat: 'Refreshing Series',
      image: './assets/uploads/request-products/1/Pink-Pop-Lemonade.jpeg',
      description: 'Perpaduan rasa lemon yang segar ditambahkan rasa manis dan Its Pink',
      price: 9000,
      price_old: 18000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 23,
      name: 'Pink Pop Lemon Tea',
      cat: 'Refreshing Series',
      image: './assets/uploads/request-products/1/Pink-Pop-Lemon-Tea.jpeg',
      description: 'Perpaduan antara rasa asam manis dari lemon dan juga teh melati',
      price: 10500,
      price_old: 21000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 24,
      name: 'Grapefruit Americano',
      cat: 'Refreshing Series',
      image: './assets/uploads/request-products/1/Grapefruit-Americano.jpeg',
      description: 'Perpaduan wangi grapefruit yang khas dengan aroma TOMORO Cafe Americano, menciptakan kombinasi yang sempurna dan pilihan yang tepat untuk musim panas.',
      price: 12000,
      price_old: 24000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 25,
      name: 'Peach Americano',
      cat: 'Refreshing Series',
      image: './assets/uploads/request-products/1/Peach-Americano.jpeg',
      description: 'Kopi hitam dari espresso yang dicampur dengan air mineral',
      price: 12000,
      price_old: 23000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 26,
      name: 'Cappuccino',
      cat: 'Classic Coffee',
      image: './assets/uploads/request-products/1/Cappuccino2.jpeg',
      description: 'Espresso, susu steamed, buih susu',
      price: 14000,
      price_old: 28000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
      },
    {
      id_product: 27,
      name: 'Pistachio Chocolate',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Pistachio-Chocolate.jpeg',
      description: 'Perpaduan mewah antara cokelat premium dan pistachio asli, menghasilkan rasa yang kaya, nutty, dan creamy.',
      price: 15000,
      price_old: 30000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
      },
    {
      id_product: 28,
      name: 'Hojicha Oat Latte',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Hojicha-Oat-Latte.jpeg',
      description: 'Perpaduan rasa manis dengan teknik pemanggangan dari hojicha menghasilkan warna yang khas, berbalut dengan tekstur creamy dari susu oat yang sehat. Cocok buat kalian yang menyukai rasa manis.',
      price: 17000,
      price_old: 34000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 29,
      name: 'Matcha Latte',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Matcha-Latte.jpeg',
      description: 'Kombinasi premium matcha dan susu segar.',
      price: 15500,
      price_old: 31000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 30,
      name: 'Matcha Oat Latte',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Matcha-Oat-Latte.jpeg',
      description: 'Kombinasi premium matcha dan susu segar.',
      price: 16000,
      price_old: 32000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 31,
      name: 'Chocolate',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Chocolate.jpeg',
      description: 'Kombinasi cokelat premium dan susu segar, menghasilkan rasa yang kaya dan lembut.',
      price: 12500,
      price_old: 25000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 32,
      name: 'Choco Oat Latte',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Choco-Oat-Latte.jpeg',
      description: 'Kombinasi cokelat premium dan susu segar, menghasilkan rasa yang kaya dan lembut.',
      price: 16000,
      price_old: 32000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 33,
      name: 'Pristine',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Pristine.jpeg',
      description: 'Air Mineral 400ml',
      price: 6000,
      price_old: 12000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: false
    },
    {
      id_product: 34,
      name: 'Peach Oolong Milk Tea',
      cat: 'Non Coffee',
      image: './assets/uploads/request-products/1/Peach-Oolong-Milk-Tea.jpeg',
      description: 'Perpaduan elegan antara teh oolong harum dan aroma peach yang manis serta menyegarkan, dipadukan dengan susu creamy untuk menghadirkan pengalaman milk tea yang lembut dan fruity.',
      price: 11500,
      price_old: 23000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 35,
      name: 'Sea Salt Cloud Matcha Latte',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/Sea-Salt-Cloud-Matcha-Latte.jpeg',
      description: 'Perpaduan elegan antara teh oolong harum dan aroma peach yang manis serta menyegarkan, dipadukan dengan susu creamy untuk menghadirkan pengalaman milk tea yang lembut dan fruity.',
      price: 16000,
      price_old: 32000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 36,
      name: 'Strawberry Matcha Latte',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/Strawberry-Matcha-Latte.jpeg',
      description: 'Harmoni tiga bahan pilihan, stroberi segar, matcha premium, dan susu lembut, hadir dalam satu minuman berlapis yang menyegarkan, lembut, dan menyenangkan, cocok untuk suasana apapun.',
      price: 17000,
      price_old: 34000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 36,
      name: 'Matcha Espresso',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/Matcha-Espresso.jpeg',
      description: 'Perpaduan matcha pilihan dengan espresso berkualitas tinggi, menghadirkan minuman berlapis yang kaya tekstur, creamy, lembut di tenggorokan, dengan sentuhan manis pahit yang menyeimbangkan cita rasa dan memberikan semangat baru.',
      price: 17000,
      price_old: 34000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    },
    {
      id_product: 37,
      name: 'TOMORO Aren Latte',
      cat: 'Tomoro Signature',
      image: './assets/uploads/request-products/1/TOMORO-Aren-Latte.jpeg',
      description: 'Perpaduan matcha pilihan dengan espresso berkualitas tinggi, menghadirkan minuman berlapis yang kaya tekstur, creamy, lembut di tenggorokan, dengan sentuhan manis pahit yang menyeimbangkan cita rasa dan memberikan semangat baru.',
      price: 12000,
      price_old: 24000,
      extra_large: 7000,
      promo_enabled: true,
      hot_available: true
    }
  ];
}

  function itemHasHotOption(item){
  return item?.hotAvailable !== false;
}

  function mapItem(raw){
  const id = Number(raw.id_product ?? raw.id ?? 0);
  const name = String(raw.name ?? '').trim();
  const cat = String(raw.cat ?? raw.category ?? 'Lainnya').trim();
  const image = String(raw.image ?? raw.img ?? '').trim();
  const desc = raw.description ?? raw.desc ?? '';

  const promoEnabled = Boolean(raw.promo_enabled ?? false);

  const promoPrice = Number(raw.price ?? raw.price_disc ?? 0);
  const originalPrice = Number(raw.price_old ?? raw.price ?? raw.price_disc ?? 0);
  const extra = Number(raw.extra_large ?? raw.extra_price_large ?? 0);
  const hotAvailable = raw.hot_available !== false;

  const apiAvailable = raw.api_available !== false && raw.api_sold_out !== true && raw.available !== false;
  return {
    id,
    name,
    cat,
    image,
    desc,

    // harga jual user: harga API x diskon + margin, fee admin tetap dihitung terpisah
    price: promoEnabled ? promoPrice : originalPrice,

    // harga coret memakai harga asli API jika tersedia
    priceOld: promoEnabled ? originalPrice : 0,

    extraUser: extra,
    extraDefault: extra,
    promoEnabled,
    hotAvailable,
    apiAvailable,
    unavailable: !apiAvailable,
    availabilityReason: raw.availability_reason || raw.availabilityReason || (apiAvailable ? '' : 'stok kosong di outlet ini'),
    apiProductId: raw.api_product_id || raw.product_id || raw.productId || '',
    apiRaw: raw.api_raw || raw
  };
}

  function getItemById(productId){
    return state.items.find(it => it.id === Number(productId)) || null;
  }

  function getLargeExtra(item){
    return 0;
  }

  function getLargeDiscountRate(){
    return 0;
  }

  function getLargeDiscountAmount(item, variant){
    return 0;
  }

  function priceFor(item, variant){
    return Number(item?.price || 0);
  }

  function oldPriceFor(item, variant){
    const baseOld = Number(item?.priceOld || 0);
    return baseOld > 0 ? baseOld : Number(item?.price || 0);
  }

  /* ========= CART HELPERS ========= */
  function normalizePromoType(promoType){
    return promoType === 'HEMAT2' ? 'HEMAT2' : 'SINGLE';
  }

  function getLineUnitCount(line){
    return normalizePromoType(line?.promoType) === 'HEMAT2' ? 2 : 1;
  }

  function getLinePaidUnitCount(line){
    return normalizePromoType(line?.promoType) === 'HEMAT2' ? 2 : 1;
  }

  function getHEMAT2FreeProductId(line){
    return Number(line?.freeProductId || line?.productId || 0);
  }

  function getHEMAT2FreeItem(line){
    return getItemById(getHEMAT2FreeProductId(line));
  }

  function getHEMAT2PairName(line, paidItem){
    const freeItem = getHEMAT2FreeItem(line) || paidItem;
    const paidName = paidItem?.name || '';
    const freeName = freeItem?.name || paidName;
    return Number(line?.productId) === Number(getHEMAT2FreeProductId(line))
      ? `${paidName} x2`
      : `${paidName} + ${freeName}`;
  }

  function getHemat2PackagePrice(line, paidItem=null){
    const item = paidItem || getItemById(line?.productId);
    if(!item) return 0;
    const secondItem = getHEMAT2FreeItem(line) || item;
    const firstPrice = priceFor(item, line?.variant || {});
    const secondPrice = priceFor(secondItem, line?.variant || {});
    return Math.max(0, firstPrice + secondPrice - HEMAT2_PACKAGE_DISCOUNT);
  }

  function lineCartKey(productId, variant, promoType='SINGLE', freeProductId=null){
    const normalizedPromo = normalizePromoType(promoType);
    const freePart = normalizedPromo === 'HEMAT2' ? `::FREE:${Number(freeProductId || productId)}` : '';
    return `${normalizedPromo}::${Number(productId)}${freePart}::${variantKey(variant)}`;
  }

  function findCartLine(productId, variant, promoType='SINGLE', freeProductId=null){
    const key = lineCartKey(productId, variant, promoType, freeProductId);
    return state.cart.find(x => x.key === key) || null;
  }

  function setCartQty(productId, variant, qty, promoType='SINGLE', freeProductId=null){
    const targetItem = getItemById(productId);
    if(qty > 0 && targetItem?.unavailable){
      alert(targetItem.availabilityReason || 'Menu ini stoknya kosong di outlet yang dipilih.');
      return;
    }
    if(qty > 0 && normalizePromoType(promoType) === 'HEMAT2'){
      const second = getItemById(freeProductId || productId);
      if(second?.unavailable){
        alert(second.availabilityReason || 'Menu kedua stoknya kosong di outlet yang dipilih.');
        return;
      }
    }
    qty = Math.max(0, qty|0);
    const normalizedPromo = normalizePromoType(promoType);
    const normalizedFreeId = normalizedPromo === 'HEMAT2' ? Number(freeProductId || productId) : null;
    const key = lineCartKey(productId, variant, normalizedPromo, normalizedFreeId);
    const found = state.cart.find(x => x.key === key);

    if(qty === 0){
      if(found) state.cart = state.cart.filter(x => x.key !== key);
    }else if(found){
      found.qty = qty;
    }else{
      const newLine = { key, productId:Number(productId), qty, variant: {...variant}, promoType: normalizedPromo };
      if(normalizedPromo === 'HEMAT2') newLine.freeProductId = normalizedFreeId;
      state.cart.push(newLine);
    }
    renderCart();
    syncFooter();
  }
function expandCartLines(){
  const expanded = [];

  for(const line of state.cart){
    const item = getItemById(line.productId);
    if(!item) continue;

    const promoType = normalizePromoType(line.promoType);
    const secondItem = promoType === 'HEMAT2' ? (getHEMAT2FreeItem(line) || item) : item;
    const basePrice = Number(item?.price || 0);
    const secondPrice = Number(secondItem?.price || 0);
    const baseOldPrice = Number(item?.priceOld || 0) > 0
      ? Number(item.priceOld)
      : Number(item?.price || 0);
    const secondOldPrice = Number(secondItem?.priceOld || 0) > 0
      ? Number(secondItem.priceOld)
      : Number(secondItem?.price || 0);

    const unitsPerPackage = getLineUnitCount(line);
    const largeExtra = 0;

    for(let i = 0; i < Number(line.qty || 0); i++){
      for(let unitIndex = 0; unitIndex < unitsPerPackage; unitIndex++){
        const isSecondPromoUnit = promoType === 'HEMAT2' && unitIndex > 0;
        const unitItem = isSecondPromoUnit ? secondItem : item;
        const promoUnitDiscount = isSecondPromoUnit ? HEMAT2_PACKAGE_DISCOUNT : 0;
        expanded.push({
          productId: isSecondPromoUnit ? getHEMAT2FreeProductId(line) : line.productId,
          item: unitItem,
          variant: line.variant,
          promoType,
          isFreeUnit: false,
          unitPrice: Math.max(0, (isSecondPromoUnit ? secondPrice : basePrice) - promoUnitDiscount),
          unitOldPrice: isSecondPromoUnit ? secondOldPrice : baseOldPrice,
          largeExtra
        });
      }
    }
  }

  return expanded;
}
function getPromoComputation(){
  const expanded = expandCartLines();
  const qty = expanded.length;

  const subtotalOld = expanded.reduce((sum, x) => sum + Number(x.unitOldPrice || 0), 0);
  const subtotalBase = expanded.reduce((sum, x) => sum + Number(x.unitPrice || 0), 0);

  const largeItems = expanded.filter(x => Number(x.largeExtra || 0) > 0);
  const largeQty = largeItems.length;
  const largeFee = largeItems.reduce((sum, x) => sum + Number(x.largeExtra || 0), 0);
  const largeUnitFee = largeQty > 0 ? Math.round(largeFee / largeQty) : 0;

  const largeDiscount = largeItems.reduce((sum, x) => {
    const variant = x?.variant || {};
    return sum + getLargeDiscountAmount(x.item, variant);
  }, 0);
  const largeDiscountUnitFee = largeQty > 0 ? Math.round(largeDiscount / largeQty) : 0;
  const largeChargedFee = Math.max(0, largeFee - largeDiscount);

  const basePromoDiscount = Math.max(0, subtotalOld - subtotalBase);
  const promoDiscount = Math.max(0, basePromoDiscount + largeDiscount);
  const promoLabel = 'Kamu Hemat Sebesar';

  const adminUnitFee = Number(window.APP_CONFIG?.adminFeePerCup || 0);
  const fee = adminUnitFee * qty;

  const totalBelanja = subtotalBase + largeChargedFee + fee;
  const harga = subtotalBase;
  const total = totalBelanja;

  return {
    qty,
    harga,
    hargaOld: subtotalOld,
    subtotalBase,
    totalBelanja,
    largeFee,
    largeQty,
    largeUnitFee,
    largeDiscount,
    largeDiscountUnitFee,
    largeChargedFee,
    adminUnitFee,
    fee,
    total,
    promoDiscount,
    promoLabel,
    };
}
  function cartTotals(){
  return getPromoComputation();
}

  /* ========= RENDER: CHIPS ========= */
  const chipsEl = qs('#chips');
  function renderChips(){
    const cats = Array.from(new Set(state.items.map(i => i.cat))).filter(Boolean);
    const all = ['SEMUA', ...cats];
    chipsEl.innerHTML = '';
    all.forEach(cat=>{
      const btn = document.createElement('button');
      btn.type='button';
      btn.className = 'chip' + (state.category===cat?' is-active':'');
      btn.textContent = cat==='SEMUA' ? 'Semua' : cat;
      btn.dataset.cat = cat;
      chipsEl.appendChild(btn);
    });
  }

  /* ========= RENDER: CATALOG ========= */
  const menuEl = qs('#menu');
  const searchEl = qs('#search');

  function renderCatalog(){
    menuEl.innerHTML = '';
    const filterText = norm(state.search);
    const grouped = new Map();

    for(const item of state.items){
      if(state.category!=='SEMUA' && item.cat!==state.category) continue;
      if(filterText && !norm(item.name).includes(filterText)) continue;
      if(!grouped.has(item.cat)) grouped.set(item.cat, []);
      grouped.get(item.cat).push(item);
    }

    grouped.forEach((items, catName)=>{
      const block = document.createElement('div');
      block.className = 'category-block';

      const title = document.createElement('div');
      title.className = 'category-title';
      title.textContent = catName;
      block.appendChild(title);

      const grid = document.createElement('div');
      grid.className='category-grid';

      for(const item of items){
        const card = document.createElement('article');
        const unavailable = item.unavailable || item.apiAvailable === false;
        card.className='product-card' + (unavailable ? ' is-unavailable' : '');
        card.dataset.pid = String(item.id);
        const promoOld = item.priceOld > 0 ? `<span class="product-price-old">${formatIDR(item.priceOld)}</span>` : '';
        card.innerHTML = `
          <div class="product-image"><img src="${safeText(item.image)}" alt="${safeText(item.name)}"></div>
          <div class="product-body">
            <div class="product-name">${safeText(item.name)}</div>
            ${unavailable ? `<div class="stock-badge">${safeText(item.availabilityReason || 'stok kosong di outlet ini')}</div>` : ''}
            <div class="product-price-row">
              ${promoOld}
              <span class="product-price">${formatIDR(item.price)}</span>
            </div>
            <div class="product-footer">
              <button class="btn-plus" type="button" data-action="open" ${unavailable ? 'disabled aria-disabled="true"' : ''}>${unavailable ? 'Habis' : 'Tambah'}</button>
            </div>
          </div>
        `;
        grid.appendChild(card);
      }

      block.appendChild(grid);
      menuEl.appendChild(block);
    });

    if(grouped.size===0){
      const empty = document.createElement('p');
      empty.style.fontSize='13px';
      empty.style.color='var(--muted)';
      empty.textContent='Menu tidak ditemukan. Coba kata kunci atau kategori lain.';
      menuEl.appendChild(empty);
    }
  }

  menuEl?.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-action="open"]');
    if(!btn) return;
    const card = btn.closest('.product-card');
    if(!card) return;
    const pid = Number(card.dataset.pid);
    const item = getItemById(pid);
    if(item?.unavailable){
      alert(item.availabilityReason || 'Menu ini stoknya kosong di outlet yang dipilih.');
      return;
    }
    openDetail(pid, 'single');
  });

  /* ========= PROMO BELI 2 LEBIH HEMAT ========= */
  const promoHEMAT2El = qs('#promoB1G1Section');
  const b1g1Modal = qs('#b1g1Modal');
  const b1g1Close = qs('#b1g1Close');
  const b1g1Search = qs('#b1g1Search');
  const b1g1List = qs('#b1g1List');
  const b1g1Title = qs('#b1g1Title');
  const b1g1Sub = qs('.b1g1-modal .detail-title-wrap span');

  function isHEMAT2Eligible(item){
    return !!item && !item.isBundle && !item.isCustomBundle && !item.unavailable && item.apiAvailable !== false;
  }

  function getHEMAT2Items(){
    return state.items.filter(isHEMAT2Eligible);
  }

  function getHEMAT2Price(item){
    return Number(item?.price || 0);
  }

  function sameHEMAT2Price(a, b){
    return getHEMAT2Price(a) > 0 && getHEMAT2Price(a) === getHEMAT2Price(b);
  }

  function resetHEMAT2Flow(){
    state.b1g1.step = 'paid';
    state.b1g1.paidProductId = null;
    if(b1g1Search) b1g1Search.value = '';
  }

  function renderHEMAT2Section(){
    if(!promoHEMAT2El) return;
    const total = getHEMAT2Items().length;
    if(!total){
      promoHEMAT2El.hidden = true;
      promoHEMAT2El.innerHTML = '';
      return;
    }
    promoHEMAT2El.hidden = false;
    promoHEMAT2El.innerHTML = `
      <div class="promo-combo-head">
        <span>promo spesial</span>
        <strong>Beli 2 Lebih Hemat</strong>
        <em>Pilih 2 menu dengan harga yang sama. Total 2 harga otomatis dikurangi Rp 1.000.</em>
      </div>
      <div class="promo-combo-scroll">
        <article class="promo-combo-card promo-b1g1-card">
          <button type="button" class="promo-combo-btn" data-action="open-b1g1" aria-label="Pilih promo Beli 2 Lebih Hemat">
            <div class="promo-combo-visual promo-b1g1-visual">
              <span>2</span><span>-</span><span>1k</span>
            </div>
            <div class="promo-combo-copy">
              <div class="promo-combo-badge">LEBIH HEMAT</div>
              <strong>Beli 2 harga sama</strong>
              <small>${total} menu bisa dipilih</small>
              <div class="promo-combo-price">Pasti hemat</div>
            </div>
          </button>
        </article>
      </div>
    `;
  }

  function renderHEMAT2Choices(){
    if(!b1g1List) return;
    const keyword = norm(b1g1Search?.value || '');
    const paidItem = getItemById(state.b1g1.paidProductId);
    const choosingFree = state.b1g1.step === 'free' && !!paidItem;

    if(b1g1Title) b1g1Title.textContent = choosingFree ? 'Pilih Item Kedua' : 'Promo Beli 2 Lebih Hemat';
    if(b1g1Sub){
      b1g1Sub.textContent = choosingFree
        ? `Item pertama: ${paidItem.name}. Pilih item kedua dengan harga sama (${formatIDR(getHEMAT2Price(paidItem))}). Total paket dikurangi Rp 1.000.`
        : 'Pilih 2 item dengan harga yang sama. Total paket dikurangi Rp 1.000.';
    }
    if(b1g1Search){
      b1g1Search.placeholder = choosingFree ? 'Cari item kedua harga sama...' : 'Cari menu promo hemat...';
    }

    const items = getHEMAT2Items().filter(item => {
      if(choosingFree && !sameHEMAT2Price(item, paidItem)) return false;
      return !keyword || norm(item.name).includes(keyword) || norm(item.cat).includes(keyword);
    });

    b1g1List.innerHTML = '';

    if(choosingFree){
      const info = document.createElement('div');
      info.className = 'b1g1-step-info';
      info.innerHTML = `
        <div><b>Item 1:</b> ${safeText(paidItem.name)} <span>${formatIDR(getHEMAT2Price(paidItem))}</span></div>
        <button type="button" class="btn-link" data-action="reset-b1g1">Ganti item pertama</button>
      `;
      b1g1List.appendChild(info);
    }

    if(!items.length){
      const empty = document.createElement('p');
      empty.className = 'cart-empty';
      empty.textContent = choosingFree ? 'Tidak ada item lain dengan harga yang sama.' : 'Menu promo tidak ditemukan.';
      b1g1List.appendChild(empty);
      return;
    }

    for(const item of items){
      const row = document.createElement('article');
      row.className = 'b1g1-choice-row';
      row.dataset.pid = String(item.id);
      const old = item.priceOld > 0
        ? `<span class="product-price-old">${formatIDR(choosingFree ? item.priceOld : item.priceOld * 2)}</span>`
        : '';
      const priceNote = choosingFree
        ? (Number(item.id) === Number(paidItem.id) ? 'item sama' : 'harga sama')
        : 'pilih item pertama';
      row.innerHTML = `
        <img src="${safeText(item.image)}" alt="${safeText(item.name)}">
        <div class="b1g1-choice-main">
          <strong>${safeText(item.name)}</strong>
          <span>${safeText(item.cat || 'Menu')} • ${priceNote}</span>
          <div class="product-price-row">${old}<span class="product-price">${formatIDR(item.price)}</span></div>
        </div>
        <button type="button" class="btn-plus" data-action="${choosingFree ? 'choose-b1g1-free' : 'choose-b1g1-paid'}">${choosingFree ? 'Pilih' : 'Lanjut'}</button>
      `;
      b1g1List.appendChild(row);
    }
  }

  function openHEMAT2Modal(){
    if(!state.selectedOutlet){
      openOutletModal(true);
      return;
    }
    if(!b1g1Modal) return;
    resetHEMAT2Flow();
    renderHEMAT2Choices();
    b1g1Modal.classList.add('is-open');
    b1g1Modal.setAttribute('aria-hidden','false');
    document.documentElement.style.overflow='hidden';
    document.body.style.overflow='hidden';
    setTimeout(()=>b1g1Search?.focus(), 0);
  }

  function closeHEMAT2Modal(){
    if(!b1g1Modal) return;
    b1g1Modal.classList.remove('is-open');
    b1g1Modal.setAttribute('aria-hidden','true');
    document.documentElement.style.overflow='';
    document.body.style.overflow='';
    resetHEMAT2Flow();
  }

  promoHEMAT2El?.addEventListener('click', (e)=>{
    if(e.target.closest('[data-action="open-b1g1"]')) openHEMAT2Modal();
  });
  b1g1Close?.addEventListener('click', closeHEMAT2Modal);
  b1g1Modal?.addEventListener('click', (e)=>{
    if(e.target?.dataset?.closeB1g1 === '1') closeHEMAT2Modal();
  });
  b1g1Search?.addEventListener('input', renderHEMAT2Choices);
  b1g1List?.addEventListener('click', (e)=>{
    const resetBtn = e.target.closest('button[data-action="reset-b1g1"]');
    if(resetBtn){
      resetHEMAT2Flow();
      renderHEMAT2Choices();
      return;
    }

    const btn = e.target.closest('button[data-action="choose-b1g1-paid"], button[data-action="choose-b1g1-free"]');
    if(!btn) return;
    const row = btn.closest('.b1g1-choice-row');
    const pid = Number(row?.dataset?.pid || 0);
    if(!pid) return;

    if(btn.dataset.action === 'choose-b1g1-paid'){
      state.b1g1.step = 'free';
      state.b1g1.paidProductId = pid;
      if(b1g1Search) b1g1Search.value = '';
      renderHEMAT2Choices();
      setTimeout(()=>b1g1Search?.focus(), 0);
      return;
    }

    const paidId = Number(state.b1g1.paidProductId || 0);
    const paidItem = getItemById(paidId);
    const freeItem = getItemById(pid);
    if(!paidItem || !freeItem || !sameHEMAT2Price(paidItem, freeItem)){
      alert('Promo Beli 2 Lebih Hemat hanya bisa untuk item dengan harga yang sama.');
      return;
    }
    const freeId = pid;
    closeHEMAT2Modal();
    openDetail(paidId, 'b1g1', freeId);
  });


  /* ========= DETAIL ========= */
  const screenCatalog = qs('#screenCatalog');
  const screenDetail  = qs('#screenDetail');
  const screenSummary = qs('#screenSummary');
  const mainHeader    = qs('#mainHeader');
  const detailModal   = qs('#detailModal');

  const detailClose = qs('#detailClose');
  const detailHeaderTitle = qs('#detailHeaderTitle');
  const detailHeaderSub = qs('.detail-title-wrap span', detailModal);
  const detailImg  = qs('#detailImg');
  const detailName = qs('#detailName');
  const detailDesc = qs('#detailDesc');
  const detailOld  = qs('#detailOld');
  const detailNow  = qs('#detailNow');
  const detailAdd  = qs('#detailAdd');
  const detailAddPrice = qs('#detailAddPrice');
  const largeExtraHint  = qs('#largeExtraHint');

  function setActivePill(groupSel, opt, val){
    qsa(`${groupSel} .pill[data-opt="${opt}"]`).forEach(p=>{
      p.classList.toggle('is-active', p.dataset.val === val);
    });
  }

  function applyOptionVisibility(item){
    const liter = isFore1Liter(item);
    const novar = isNoVariantItem(item);

    const wTemp  = qs('#wrapTemp');
    const wSize  = qs('#wrapSize');
    const wSweet = qs('#wrapSweet');
    const wIce   = qs('#wrapIce');
    const optSection = qs('#detailModal .opt-section');

    const hotBtn  = qs('#optTemp .pill[data-val="HOT"]');
    const icedBtn = qs('#optTemp .pill[data-val="ICED"]');

    if(optSection) optSection.style.display = '';

    state.detail.variant.size = 'REG';

    if(novar){
      [wTemp, wSize, wSweet, wIce].forEach(el=>{
        if(el) el.style.setProperty('display','none','important');
      });

      state.detail.variant.temp = 'ICED';
      state.detail.variant.size = 'REG';
      state.detail.variant.sweet= 'NORMAL';
      state.detail.variant.ice  = 'NORMAL';
      return;
    }

    if(wTemp)  wTemp.style.display  = liter ? 'none' : '';
    if(wSize)  wSize.style.display  = 'none';
    if(wIce)   wIce.style.display   = liter ? 'none' : '';
    if(wSweet) wSweet.style.display = '';

    if(liter){
      state.detail.variant.temp = 'ICED';
      state.detail.variant.size = 'REG';
      state.detail.variant.ice  = 'NORMAL';
      setActivePill('#optSweet','sweet', state.detail.variant.sweet);
      return;
    }

    const hasHot = itemHasHotOption(item);

    if(hotBtn) hotBtn.style.display = hasHot ? '' : 'none';
    if(icedBtn) icedBtn.style.display = '';

    if(!hasHot && state.detail.variant.temp === 'HOT'){
      state.detail.variant.temp = 'ICED';
      state.detail.variant.ice = 'NORMAL';
    }
  }

  function enforceRulesForVariant(){
  const item = getItemById(state.detail.productId);
  if(isNoVariantItem(item)) return;
  if(isFore1Liter(item)) return;

  const v = state.detail.variant;

  if(!itemHasHotOption(item) && v.temp === 'HOT'){
    v.temp = 'ICED';
  }

  const isHot = v.temp === 'HOT';

  if(isHot){
    v.ice = 'NORMAL';
    qsa('#optIce .pill').forEach(p=>p.classList.add('is-disabled'));
  }else{
    qsa('#optIce .pill').forEach(p=>p.classList.remove('is-disabled'));
  }

  setActivePill('#optTemp','temp', v.temp);
  setActivePill('#optIce','ice', v.ice);
}

  function refreshDetailPrice(){
    const item = getItemById(state.detail.productId);
    if(!item) return;

    if(largeExtraHint) largeExtraHint.textContent = '';
    const isHEMAT2 = state.detail.mode === 'b1g1';
    const freeItem = isHEMAT2 ? (getItemById(state.detail.freeProductId) || item) : item;
    const now = isHEMAT2
      ? Math.max(0, priceFor(item, state.detail.variant) + priceFor(freeItem, state.detail.variant) - HEMAT2_PACKAGE_DISCOUNT)
      : priceFor(item, state.detail.variant);
    const old = isHEMAT2
      ? oldPriceFor(item, state.detail.variant) + oldPriceFor(freeItem, state.detail.variant)
      : oldPriceFor(item, state.detail.variant);

    if(detailNow) detailNow.textContent = formatIDR(now);
    if(detailAddPrice) detailAddPrice.textContent = formatIDR(now);

    if(detailAdd){
      const label = detailAdd.querySelector('span:first-child');
      const unavailable = item.unavailable || freeItem?.unavailable;
      detailAdd.disabled = Boolean(unavailable);
      detailAdd.classList.toggle('is-disabled', Boolean(unavailable));
      if(label) label.textContent = unavailable ? 'Stok kosong' : (isHEMAT2 ? 'Tambah Promo' : 'Tambah');
    }

    if(detailOld){
      if(old > now){
        detailOld.style.display = '';
        detailOld.textContent = formatIDR(old);
      }else{
        detailOld.style.display = 'none';
      }
    }
  }

  function openDetail(productId, mode='single', freeProductId=null){
    if(!state.selectedOutlet){
      openOutletModal(true);
      return;
    }
    const item = getItemById(productId);
    if(!item) return;
    if(item.unavailable){
      alert(item.availabilityReason || 'Menu ini stoknya kosong di outlet yang dipilih.');
      return;
    }
    const freeCheck = mode === 'b1g1' ? getItemById(freeProductId || productId) : null;
    if(freeCheck?.unavailable){
      alert(freeCheck.availabilityReason || 'Menu kedua stoknya kosong di outlet yang dipilih.');
      return;
    }

    state.detail.productId = Number(productId);
    state.detail.mode = mode === 'b1g1' ? 'b1g1' : 'single';
    state.detail.freeProductId = state.detail.mode === 'b1g1' ? Number(freeProductId || productId) : null;
    state.detail.variant = { temp:'ICED', size:'REG', sweet:'NORMAL', ice:'NORMAL' };

    const freeItem = state.detail.mode === 'b1g1' ? (getItemById(state.detail.freeProductId) || item) : item;
    const pairName = state.detail.mode === 'b1g1' && Number(state.detail.freeProductId) !== Number(state.detail.productId)
      ? `${item.name} + ${freeItem.name}`
      : item.name;

    if(detailHeaderTitle) detailHeaderTitle.textContent = state.detail.mode === 'b1g1' ? 'Promo Beli 2 Lebih Hemat' : 'Detail Produk';
    if(detailHeaderSub) detailHeaderSub.textContent = state.detail.mode === 'b1g1' ? 'Pilih opsi untuk paket beli 2 lebih hemat' : 'Atur opsi minuman sebelum tambah ke keranjang';

    detailImg.src = item.image || './public_html/forev2/img/fore-logo.png';
    detailImg.alt = item.name || 'Produk';
    detailName.textContent = pairName || '-';
const baseDetailDesc = item.desc || (isNoVariantItem(item)
  ? 'Produk ini tidak memiliki opsi varian.'
  : isFore1Liter(item)
    ? 'Silakan pilih Sweetness.'
    : 'Silakan pilih detail pesanan (Ice/Hot dan Sweetness).'
);
detailDesc.textContent = state.detail.mode === 'b1g1'
  ? `${baseDetailDesc} Promo Beli 2 Lebih Hemat: ${item.name} + ${freeItem.name}. Item kedua wajib harga sama, total paket dikurangi Rp 1.000.`
  : baseDetailDesc;


    applyOptionVisibility(item);

    setActivePill('#optTemp','temp', state.detail.variant.temp);
    setActivePill('#optSize','size', state.detail.variant.size);
    setActivePill('#optSweet','sweet', state.detail.variant.sweet);
    setActivePill('#optIce','ice', state.detail.variant.ice);

    enforceRulesForVariant();
    refreshDetailPrice();
    showDetail();
  }

  function handleDetailOptionClick(e){
    const pill = e.target.closest('.pill[data-opt]');
    if(!pill || !detailModal?.contains(pill)) return;
    if(pill.classList.contains('is-disabled')) return;

    const opt = pill.dataset.opt;
    const val = pill.dataset.val;
    if(!opt) return;

    state.detail.variant[opt] = val;

    setActivePill('#optTemp','temp', state.detail.variant.temp);
    setActivePill('#optSize','size', state.detail.variant.size);
    setActivePill('#optSweet','sweet', state.detail.variant.sweet);
    setActivePill('#optIce','ice', state.detail.variant.ice);

    enforceRulesForVariant();
    refreshDetailPrice();
  }

  detailModal?.addEventListener('click', handleDetailOptionClick);

  detailAdd?.addEventListener('click', ()=>{
    const pid = state.detail.productId;
    if(!pid) return;
    const currentItem = getItemById(pid);
    const secondItem = state.detail.mode === 'b1g1' ? getItemById(state.detail.freeProductId || pid) : null;
    if(currentItem?.unavailable || secondItem?.unavailable){
      alert(currentItem?.availabilityReason || secondItem?.availabilityReason || 'Menu ini stoknya kosong di outlet yang dipilih.');
      return;
    }
    const promoType = state.detail.mode === 'b1g1' ? 'HEMAT2' : 'SINGLE';
    const freeId = promoType === 'HEMAT2' ? Number(state.detail.freeProductId || pid) : null;
    const line = findCartLine(pid, state.detail.variant, promoType, freeId);
    const current = line?.qty || 0;
    setCartQty(pid, state.detail.variant, current + 1, promoType, freeId);
    closeDetailModal();
    showSummary();
  });

  detailModal?.addEventListener('click', (e)=>{
    if(e.target?.dataset?.close === '1') showCatalog();
  });

  window.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape' && detailModal?.classList.contains('is-open')){
      showCatalog();
    }
  });
  

  /* ========= CART RENDER ========= */
  const cartListEl = qs('#cartList');
  const rawPriceEl = qs('#rawPrice');
  const rawPriceOldEl = qs('#rawPriceOld');
  const largeFeeLabelEl = qs('#largeFeeLabel');
  const largeFeeEl = qs('#largeFee');
  const largeDiscountRowEl = qs('#largeDiscountRow');
  const largeDiscountLabelEl = qs('#largeDiscountLabel');
  const largeDiscountEl = qs('#largeDiscount');
  const feeLabelEl = qs('#feeLabel');
  const feeEl = qs('#fee');
  const totalBelanjaRowEl = qs('#totalBelanjaRow');
  const totalBelanjaLabelEl = qs('#totalBelanjaLabel');
  const totalBelanjaEl = qs('#totalBelanja');
  const totalEl = qs('#total');
  const savingEl = qs('#saving');
  const savingRow = qs('#savingRow');
  const cartAddMoreEl = qs('#cartAddMore');
  const summaryCardEl = qs('#summaryCard');

  function syncCartSectionVisibility(hasItems){
    if(cartAddMoreEl) cartAddMoreEl.hidden = !hasItems;
    if(summaryCardEl) summaryCardEl.hidden = !hasItems;
  }


  function renderCart(){
    if(!cartListEl) return;
    const hasItems = state.cart.length > 0;
    syncCartSectionVisibility(hasItems);
    cartListEl.innerHTML = '';

    if(state.cart.length===0){
      const p = document.createElement('p');
      p.className='cart-empty';
      p.textContent='Belum ada item.';
      cartListEl.appendChild(p);
    }else{
      for(const line of state.cart){
        const item = getItemById(line.productId);
        if(!item) continue;
        const pEach = priceFor(item, line.variant);
        const isHEMAT2Line = normalizePromoType(line.promoType) === 'HEMAT2';
        const freeItem = isHEMAT2Line ? (getHEMAT2FreeItem(line) || item) : item;
        const lineName = isHEMAT2Line ? getHEMAT2PairName(line, item) : item.name;
        const unitsPerPackage = getLineUnitCount(line);
        const packagePrice = isHEMAT2Line ? getHemat2PackagePrice(line, item) : pEach;
        const linePrice = packagePrice * line.qty;
        const row = document.createElement('div');
        row.className='cart-item-row';
        row.dataset.key = line.key;

        const chips = buildVariantChips(line, item);
        const b1g1Detail = isHEMAT2Line
          ? `<div class="meta">Item 2: ${safeText(freeItem.name)} • hemat ${formatIDR(HEMAT2_PACKAGE_DISCOUNT)} / paket</div>`
          : '';

        row.innerHTML = `
          <div class="cart-thumb"><img src="${safeText(item.image)}" alt="${safeText(item.name)}"></div>
          <div class="cart-item-main">
            <div class="name">${safeText(lineName)}</div>
            ${chips ? `<div class="cart-badges">${chips}</div>` : ``}
            ${b1g1Detail}
            <div class="meta">${isHEMAT2Line ? `Qty <b class="ci-qty">${line.qty}</b> paket (${line.qty * unitsPerPackage} pcs) • ${formatIDR(packagePrice)} / paket` : `Qty <b class="ci-qty">${line.qty}</b> • ${formatIDR(pEach)} / item`}</div>
          </div>
          <div class="cart-item-actions">
            <div class="cart-item-price">${formatIDR(linePrice)}</div>
            <div class="qty-pill">
              <button type="button" data-action="dec">−</button>
              <span data-role="qty">${line.qty}</span>
              <button type="button" data-action="inc">+</button>
            </div>
            <button type="button" class="cart-remove">Hapus</button>
          </div>
        `;
        cartListEl.appendChild(row);
      }
    }

   const {
  qty,
  harga,
  hargaOld,
  subtotalBase,
  largeQty,
  largeUnitFee,
  largeFee,
  largeDiscount,
  largeDiscountUnitFee,
  adminUnitFee,
  fee,
  total,
  totalBelanja,
  promoDiscount,
} = cartTotals();
    if(rawPriceEl) rawPriceEl.textContent = formatIDR(harga);

    if(rawPriceOldEl){
  if(hargaOld > harga){
    rawPriceOldEl.style.display = '';
    rawPriceOldEl.textContent = formatIDR(hargaOld);
  }else{
    rawPriceOldEl.style.display = 'none';
    rawPriceOldEl.textContent = '';
  }
}

    const totalPcsEl = qs('#cartTotalPcs');
    if(totalPcsEl) totalPcsEl.textContent = `Total Produk: ${qty} Pcs`;


    const saving = Math.max(0, promoDiscount || 0);
    if(savingEl) savingEl.textContent = formatIDR(saving);
    if(savingRow){
      savingRow.classList.toggle('has-saving', saving > 0);
      savingRow.hidden = saving <= 0;
    }

    if(largeFeeLabelEl){
  if(largeQty > 0){
    largeFeeLabelEl.textContent = `Upsize Large (${formatIDR(largeUnitFee)} x ${largeQty})`;
  }else{
    largeFeeLabelEl.textContent = 'Upsize Large';
  }
}

if(largeFeeEl) largeFeeEl.textContent = formatIDR(largeFee);

if(largeDiscountRowEl) largeDiscountRowEl.hidden = largeDiscount <= 0;
if(largeDiscountLabelEl){
  if(largeQty > 0 && largeDiscount > 0){
    largeDiscountLabelEl.textContent = `Diskon Upsize Large 50% (${formatIDR(largeDiscountUnitFee)} x ${largeQty})`;
  }else{
    largeDiscountLabelEl.textContent = 'Diskon Upsize Large 50%';
  }
}
if(largeDiscountEl) largeDiscountEl.textContent = `- ${formatIDR(largeDiscount)}`;

if(feeLabelEl){
  if(qty > 0){
    feeLabelEl.textContent = `Biaya admin (${formatIDR(adminUnitFee)} x ${qty} item)`;
  }else{
    feeLabelEl.textContent = 'Biaya admin';
  }
}

if(feeEl) feeEl.textContent = formatIDR(fee);

if(totalBelanjaRowEl) totalBelanjaRowEl.hidden = qty === 0;
if(totalBelanjaLabelEl) totalBelanjaLabelEl.textContent = 'Total Belanja';
if(totalBelanjaEl) totalBelanjaEl.textContent = formatIDR(totalBelanja);

if(totalEl) totalEl.textContent = formatIDR(total);
  }

  cartListEl?.addEventListener('click', (e)=>{
    const row = e.target.closest('.cart-item-row');
    if(!row) return;
    const key = row.dataset.key;
    const line = state.cart.find(x => x.key === key);
    if(!line) return;

    if(e.target.matches('.cart-remove')){
      setCartQty(line.productId, line.variant, 0, line.promoType, line.freeProductId);
      return;
    }
    const btn = e.target.closest('button[data-action]');
    if(!btn) return;
    const current = line.qty || 0;
    if(btn.dataset.action === 'inc') setCartQty(line.productId, line.variant, current+1, line.promoType, line.freeProductId);
    else setCartQty(line.productId, line.variant, current-1, line.promoType, line.freeProductId);
  });

  /* ========= FOOTER BAR ========= */
  const fabCart = qs('#fabCart');
  const fabCount = qs('#fabCount');
  const fabTotal = qs('#fabTotal');
  const fabBack = qs('#fabBack');
  const fabLabel = qs('#fabLabel');

  function syncFooter(){
  const { qty, total } = cartTotals();

  if(fabCount) fabCount.textContent = qty;
  if(fabTotal) fabTotal.textContent = formatIDR(total);

  const fabLine1 = qs('.fab-line1');

  if(fabCart){
    fabCart.style.opacity = '1';
    fabCart.classList.toggle('is-empty', qty === 0);
  }

  if(fabLine1){
    fabLine1.textContent = qty > 0 ? `${qty} item dalam keranjang` : 'Belum ada pesanan';
  }

  if(fabLabel){
    fabLabel.textContent = qty > 0 ? 'Lihat pesanan' : 'Tambah menu';
  }
}

  let lastCatalogScrollY = 0;
  let __pageScrollY = 0;

  /* ========= SCREEN SWITCH ========= */
  const backBtn = qs('#summaryBack');
  const btnBackToMenu = qs('#btnBackToMenu');

  function openDetailModal(){
    if(!detailModal) return;

    __pageScrollY = window.scrollY || document.documentElement.scrollTop || 0;

    document.body.style.position = 'fixed';
    document.body.style.top = `-${__pageScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';

    detailModal.classList.add('is-open');
    detailModal.setAttribute('aria-hidden','false');

    const body = detailModal.querySelector('.gf-modal__body');
    if(body) body.scrollTop = 0;

    setTimeout(()=> qs('.detail-x')?.focus(), 0);
  }

  function closeDetailModal(){
    if(!detailModal) return;

    detailModal.classList.remove('is-open');
    detailModal.setAttribute('aria-hidden','true');

    const top = document.body.style.top;
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';

    const y = Math.abs(parseInt(top || '0', 10)) || __pageScrollY || 0;
    window.scrollTo(0, y);
  }

  function showCatalog(){
    closeDetailModal();

    if(mainHeader) mainHeader.style.display='';
    screenCatalog?.classList.add('is-active');
    screenSummary?.classList.remove('is-active');

    fabCart?.classList.remove('is-summary','is-detail');
    if(fabLabel) fabLabel.textContent = 'Lihat keranjang';

    requestAnimationFrame(()=>{ window.scrollTo(0, lastCatalogScrollY || 0); });
  }

  function showDetail(){
    lastCatalogScrollY = window.scrollY || document.documentElement.scrollTop || 0;

    if(mainHeader) mainHeader.style.display='none';

    screenCatalog?.classList.add('is-active');
    screenSummary?.classList.remove('is-active');

    openDetailModal();

    fabCart?.classList.remove('is-summary');
    fabCart?.classList.add('is-detail');
    if(fabLabel) fabLabel.textContent = 'Kembali';
  }

  function showSummary(){
  if(state.cart.length === 0){
    showCatalog();
    return;
  }
  if(mainHeader) mainHeader.style.display='none';
  screenCatalog?.classList.remove('is-active');
  screenDetail?.classList.remove('is-active');
  screenSummary?.classList.add('is-active');
  fabCart?.classList.add('is-summary');
  fabCart?.classList.remove('is-detail');
  if(fabLabel) fabLabel.textContent = 'Kembali ke menu';
  window.scrollTo(0, 0);
  renderCart();
}

  fabBack?.addEventListener('click', (e)=>{
    e.preventDefault(); e.stopPropagation();
    if(screenSummary?.classList.contains('is-active')) showCatalog();
    else if(screenDetail?.classList.contains('is-active')) showCatalog();
    else showCatalog();
  });

  fabCart?.addEventListener('click', (e)=>{
    e.preventDefault();
    if(!state.selectedOutlet){
      openOutletModal(true);
      return;
    }
    if(screenCatalog?.classList.contains('is-active')) showSummary();
    else showCatalog();
  });

  backBtn?.addEventListener('click', (e)=>{ e.preventDefault(); showCatalog(); });
  btnBackToMenu?.addEventListener('click', (e)=>{ e.preventDefault(); showCatalog(); });
  detailClose?.addEventListener('click', (e)=>{ e.preventDefault(); showCatalog(); });

  /* ========= SEARCH & CHIPS ========= */
  searchEl?.addEventListener('input', ()=>{
    state.search = searchEl.value || '';
    renderCatalog();
  });
  chipsEl?.addEventListener('click', (e)=>{
    const chip = e.target.closest('.chip');
    if(!chip) return;
    state.category = chip.dataset.cat;
    qsa('.chip').forEach(c=>c.classList.toggle('is-active', c===chip));
    renderCatalog();
  });

  /* ========= FORM GUARD (badwords + basic validation) ========= */
  function debounce(fn, wait=250){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a), wait); }; }
  const BAD = new Set([
    'anjing','anjingmu','anjir','anjay','bangsat','bajingan','brengsek','kampret','kontol','memek','pepek','puki','pukimak','jancuk','asu',
    'tai','kafir','bego','goblok','tolol','idiot','bodoh','babi','titit','pelacur','jablay','keparat','ngentot','ewe','ngewe',
    'fuck','shit','bitch','asshole','bastard','dick','pussy','cunt','retard','moron','stupid'
  ]);
  function tokenize(raw=''){
    const L = (raw||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z\s]/g,' ').replace(/\s+/g,' ').trim();
    return L ? (L.match(/[a-z]{2,}/g) || []) : [];
  }
  function hasBad(raw=''){
    for(const w of tokenize(raw)){ if(BAD.has(w)) return true; }
    return false;
  }
  const reName = /^[a-zA-ZÀ-ÿ'’.\-\s]{2,}$/;
  const rePickup = /^[a-zA-Z0-9À-ÿ'’,.\-()\s]{3,}$/;
  const formEl = qs('#buyerForm');
  const btnSubmit = formEl?.querySelector('button[type="submit"]');
  const modal = qs('#badWordsModal');
  const modalBtn = qs('#badWordsClose');
(function initHidden(){
    if(!formEl) return;
    const ts = qs('#ts', formEl);
    const nonce = qs('#nonce', formEl);
    if(ts) ts.value = String(Date.now());
    if(nonce) nonce.value = Math.random().toString(36).slice(2);
  })();

  function openModal(){
    if(!modal) return;
    modal.classList.add('is-open');
    setTimeout(()=>modalBtn?.focus(), 0);
    document.documentElement.style.overflow='hidden';
    document.body.style.overflow='hidden';
  }
  function closeModal(){
    if(!modal) return;
    modal.classList.remove('is-open');
    document.documentElement.style.overflow='';
    document.body.style.overflow='';
  }
  modalBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e)=>{ if(e.target===modal) closeModal(); });
  window.addEventListener('keydown', (e)=>{ if(e.key==='Escape') closeModal(); });

  function isSpam(formEl){
    const hpVal = qs('#hpWebsite', formEl)?.value?.trim();
    const tsVal = Number(qs('#ts', formEl)?.value || 0);
    const tooFast = tsVal ? (Date.now() - tsVal < 1500) : false;
    return !!hpVal || tooFast;
  }

  function updateButtonState(){
    if(!formEl || !btnSubmit) return;

    const abusive = hasBad([formEl.buyer?.value||'', formEl.pickup?.value||''].join(' '));
    const okPH = reName.test((formEl.buyer?.value||'').trim()) &&
             rePickup.test((formEl.pickup?.value||'').trim());
    const spam = isSpam(formEl);
    const okCart = state.cart.length > 0;
    const okOutlet = !!state.selectedOutlet;
    const ok = okPH && !abusive && !spam && okCart && okOutlet;

    btnSubmit.disabled = !ok;
    if(!ok){
      btnSubmit.classList.add('locked');
      btnSubmit.textContent = !okOutlet ? 'Pilih outlet terlebih dahulu' : (!okCart ? 'Periksa Pesanan Kamu' : (abusive ? 'TIDAK BISA KIRIM PESAN!' : 'Sesuaikan Isi Data'));
    }else{
      btnSubmit.classList.remove('locked');
      btnSubmit.textContent = 'Pesan Sekarang';
    }
  }

  const onInputValidate = debounce(()=>{
    if(!formEl) return;
    const text = `${formEl.buyer?.value||''} ${formEl.pickup?.value||''}`;
    const abusive = hasBad(text);
    updateButtonState();
    if(abusive && tokenize(text).length>=1) openModal();
  }, 200);

  ['buyer','pickup'].forEach(n=>{
    const el = formEl?.elements?.[n];
    el?.addEventListener('input', onInputValidate, { passive:true });
  });

  /* ========= CLEAN MODAL ========= */
  function showCleanModal({title='Informasi', type='info', message='', primaryLink=null}={}){
    const modal = document.getElementById('sgpModal');
    if(!modal) { alert(message || title); return; }

    const titleEl = document.getElementById('sgpModalTitle');
    const msgEl   = document.getElementById('sgpModalMsg');
    const iconEl  = document.getElementById('sgpModalIcon');
    const linkEl  = document.getElementById('sgpModalPrimaryLink');

    if(titleEl) titleEl.textContent = title;
    if(msgEl)   msgEl.textContent = String(message || '');

    if(iconEl){
      iconEl.textContent = (type === 'danger') ? '⛔' : (type === 'warning' ? '⚠️' : 'ℹ️');
    }

    if(linkEl){
      if(primaryLink){
        linkEl.style.display='';
        linkEl.href = primaryLink;
      }else{
        linkEl.style.display='none';
        linkEl.href = '#';
      }
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden','false');
    document.documentElement.style.overflow='hidden';
    document.body.style.overflow='hidden';

    const close = ()=> {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden','true');
      document.documentElement.style.overflow='';
      document.body.style.overflow='';
    };

    modal.addEventListener('click', (e)=>{
      if(e.target?.dataset?.close === '1' || e.target?.closest?.('[data-close="1"]')) close();
    });

    window.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape' && modal.classList.contains('is-open')) close();
    }, { once:false });
  }
  
function buildWAMessage(payload){
  const v = {
    customerName: payload.buyer_name || '-',
    outlet: payload.pickup_location || '-',
    outletCode: payload.outlet_code || '-',
    note: String(payload.note || '').trim()
  };

  const ref = payload.referral_code || '';
  const promoLabel = String(payload.promo_label || '-');
  const t = Array.isArray(payload.items) ? payload.items : [];

  const subtotalBase = Number(payload.subtotal_base || 0);
  const totalItems = Number(payload.qty_total || 0);
  const adminFeePerItem = Number(payload.admin_fee_per_item || 0);
  const totalAdminFee = Number(payload.admin_fee || 0);
  const totalBelanja = Number(payload.total_belanja || 0);
  const promoDiscount = Number(payload.promo_discount || 0);
  const grandTotal = Number(payload.grand_total || 0);

  const menuText = t.map((C, itemIndex) => {
    const subtotal = Number(C.pd_final_price || 0) * Number(C.quantity || 0);
    const lines = [
      `*ITEM ${itemIndex + 1}*`,
      `- Nama Paket/Menu: *${C.pd_name}*`,
      `- Qty: *${C.quantity}${C.isHEMAT2 ? ` paket / ${C.pcs_total || (C.quantity * 2)} pcs` : ''}*`,
      `- Subtotal: *Rp ${subtotal.toLocaleString('id-ID')}*`
    ];

    if(C.isHEMAT2){
      lines.push(`  Item 1: *${C.b1g1_paid_name || C.pd_name}*`);
      lines.push(`  Item 2: *${C.b1g1_free_name || C.pd_name}*`);
    }

    if(!C.isNoVariant){
      lines.push(`  Sweetness: *${C.sweetness || 'Normal'}*`);
      if(!C.isLiter && C.temperature) lines.push(`  Jenis: *${C.temperature}*`);
    }

    return lines.join('\n');
  }).join('\n');

  const paymentLines = [
    `Harga: Rp ${subtotalBase.toLocaleString('id-ID')}`,
    `Admin Fee (Rp ${adminFeePerItem.toLocaleString('id-ID')} x ${totalItems} item): Rp ${totalAdminFee.toLocaleString('id-ID')}`
  ];

  if(totalBelanja > 0){
    paymentLines.push(`Total Belanja: Rp ${totalBelanja.toLocaleString('id-ID')}`);
  }
  if(promoDiscount > 0){
    paymentLines.push(`${promoLabel}: Rp ${promoDiscount.toLocaleString('id-ID')}`);
  }
  paymentLines.push(`Total Akhir: *Rp ${grandTotal.toLocaleString('id-ID')}*`);

  return [
    'Halo kak, saya ingin Pesan *Tomoro Coffee*',
    '',
    `NAMA: *${v.customerName}*`,
    `OUTLET: *${v.outlet}*`,
    `KODE OUTLET: *${v.outletCode || '-'}*`,
    `CATATAN PESANAN: *${v.note || '-'}*`,
    `KODE REFERRAL: *${(ref || '').trim() || '-'}*`,
    `ORDER ID: *${Date.now()}*`,
    '',
    'MENU:',
    menuText,
    '',
    ...paymentLines,
    '',
    'dari web BroyApps'
  ].join('\n');
}
  formEl?.addEventListener('submit', async (e)=>{
    e.preventDefault();

    if(!state.selectedOutlet){
      openOutletModal(true);
      updateButtonState();
      return;
    }

    if(state.cart.length===0){
      alert('Keranjang masih kosong.');
      updateButtonState();
      return;
    }

    const abusive = hasBad([formEl.buyer?.value||'', formEl.pickup?.value||''].join(' '));
    if(abusive){ openModal(); updateButtonState(); return; }

    const buyer = (formEl.buyer.value||'').trim();
    const pickup = (formEl.pickup.value||'').trim();
    const note = '';

    if(!reName.test(buyer) || !rePickup.test(pickup)){
    alert('Isian tidak sesuai (Nama, Pickup).');
    updateButtonState();
    return;
    }
    if(isSpam(formEl)){
      alert('Terdeteksi bot / terlalu cepat. Coba lagi dalam 2 detik.');
      updateButtonState();
      return;
    }

    const totals = cartTotals();

    const orderPayload = {
  buyer_name: buyer,
  pickup_location: pickup,
  outlet_code: state.selectedOutlet?.store_code || state.selectedOutlet?.code || '',
  note,

  promo_label: totals.promoLabel,
  promo_discount: totals.promoDiscount,

  qty_total: totals.qty,

  subtotal: totals.harga,                 // subtotal versi hitungan internal
  subtotal_base: totals.subtotalBase,     // subtotal yang tampil di ringkasan
  subtotal_old: totals.hargaOld || 0,

  total_large: totals.largeFee,
  large_qty: totals.largeQty,
  large_fee_per_item: totals.largeUnitFee,
  large_discount: totals.largeDiscount,
  large_discount_per_item: totals.largeDiscountUnitFee,

  admin_fee_per_item: totals.adminUnitFee,
  admin_fee: totals.fee,
  total_belanja: totals.totalBelanja,
  grand_total: totals.total,

  items: state.cart.map(line => {
    const item = getItemById(line.productId);
    const promoType = normalizePromoType(line.promoType);
    const unit = promoType === 'HEMAT2' ? getHemat2PackagePrice(line, item) : Number(item?.price || 0);
    const unitsPerPackage = getLineUnitCount(line);

    const sweetness =
      line.variant?.sweet === 'LESS' ? 'Less Sweet' : 'Normal';

    const freeItem = promoType === 'HEMAT2' ? (getHEMAT2FreeItem(line) || item) : item;
    const pairName = promoType === 'HEMAT2' ? getHEMAT2PairName(line, item) : (item?.name || '');

    return {
      pd_name: pairName,
      b1g1_paid_name: item?.name || '',
      b1g1_free_name: freeItem?.name || '',
      quantity: Number(line.qty || 0),
      pcs_total: Number(line.qty || 0) * unitsPerPackage,
      pd_final_price: Number(unit || 0),
      sweetness,
      temperature: line.variant?.temp === 'HOT' ? 'Hot' : 'Iced',
      size: '',
      ice: '',
      isHEMAT2: promoType === 'HEMAT2',
      isLiter: isFore1Liter(item),
      isNoVariant: isNoVariantItem(item),
      includeCentanbox: false
    };
  })
};

if(btnSubmit){
  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Mengalihkan...';
}

const waNumber = String(window.APP_CONFIG?.adminWaNumber || '').replace(/\D/g,'');
if(!waNumber){
  alert('Nomor WhatsApp admin belum diisi.');
  if(btnSubmit){
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Pesan Sekarang';
  }
  return;
}

const waText = buildWAMessage(orderPayload);
if(!waText){
  if(btnSubmit){
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Pesan Sekarang';
  }
  return;
}

openReferralModal((usedReferralCode) => {
  const finalWaText = appendReferralToWhatsappMessage(waText, usedReferralCode);
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(finalWaText)}`;

  window.open(waUrl, '_blank');
  setTimeout(() => {
    window.location.href = waUrl;
  }, 150);

  setTimeout(() => {
    state.cart = [];
    renderCart();
    syncFooter();
    updateButtonState();
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Pesan Sekarang';
    }
  }, 1200);
});

  }, true);

/* ========= INIT ========= */
async function init(){
  state.items = [];
  renderChips();
  renderHEMAT2Section();
  renderCatalogStatus('Pilih outlet terlebih dahulu', 'Customer wajib memilih outlet Tomoro sebelum memilih pesanan.');
  renderCart();
  syncFooter();
  updateButtonState();
  await ensureOutletBeforeOrdering();
}

  document.addEventListener('DOMContentLoaded', init);

})();

/* =========================================================
   PROGRAM REFERRAL SEBELUM REDIRECT KE WHATSAPP
   ========================================================= */

const REFERRAL_STORAGE_KEY = "tomoro_my_referral_code";
const REFERRAL_USED_KEY = "tomoro_used_referral_code";

function generateReferralCode(customerName = "") {
  const fullName = (customerName || "").trim();

  const firstName = fullName ? fullName.split(/\s+/)[0] : "";
  let prefix = firstName
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 4);

  if (!prefix) {
    prefix = "TOMO";
  }

  while (prefix.length < 4) {
    prefix += "X";
  }

  const storageKey = `fore_referral_code_${prefix}`;

  const savedCode = localStorage.getItem(storageKey);
  if (savedCode && savedCode.startsWith(prefix)) {
    return savedCode;
  }

  const random4Digits = Math.floor(1000 + Math.random() * 9000);
  const code = `${prefix}${random4Digits}`;

  localStorage.setItem(storageKey, code);

  // hapus kode lama versi FORE global kalau masih ada
  localStorage.removeItem("fore_my_referral_code");
  localStorage.removeItem("tomoro_my_referral_code");

  return code;
}

function getCustomerNameForReferral() {
  const selectors = [
    'input[name="customer_name"]',
    'input[name="name"]',
    'input[name="nama"]',
    '#customerName',
    '#nama',
    '#name',
    '.customer-name-input',
    'input[placeholder*="Nama"]',
    'input[placeholder*="nama"]'
  ];

  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el && el.value && el.value.trim()) {
      return el.value.trim();
    }
  }

  return "";
}

function createReferralModal() {
  if (document.getElementById("referralModal")) return;

  const style = document.createElement("style");
  style.innerHTML = `
    .referral-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.55);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 99999;
    }

    .referral-overlay.show {
      display: flex;
    }

    .referral-modal {
      width: 100%;
      max-width: 520px;
      background: #fff;
      border-radius: 18px;
      padding: 20px;
      box-shadow: 0 20px 60px rgba(0,0,0,.25);
      animation: referralFadeIn .18s ease;
    }

    @keyframes referralFadeIn {
      from { transform: translateY(16px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .referral-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .referral-title {
      font-size: 20px;
      font-weight: 700;
      margin: 0;
    }

    .referral-close {
      border: 0;
      background: transparent;
      font-size: 24px;
      cursor: pointer;
      line-height: 1;
      color: #666;
    }

    .referral-desc {
      font-size: 14px;
      color: #444;
      line-height: 1.5;
      margin-bottom: 14px;
    }

    .referral-box {
      background: #f8f8f8;
      border: 1px solid #e7e7e7;
      border-radius: 12px;
      padding: 12px;
      margin-bottom: 14px;
    }

    .referral-label {
      font-size: 12px;
      color: #666;
      margin-bottom: 6px;
    }

    .referral-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .referral-code {
      font-family: monospace;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 1px;
      color: #111;
      word-break: break-all;
    }

    .referral-copy {
      border: 1px solid #ddd;
      background: #fff;
      border-radius: 10px;
      padding: 8px 12px;
      cursor: pointer;
      font-size: 13px;
    }

    .referral-input {
      width: 100%;
      height: 46px;
      border: 1px solid #ddd;
      border-radius: 12px;
      padding: 0 14px;
      font-size: 14px;
      outline: none;
      margin-bottom: 14px;
      box-sizing: border-box;
    }

    .referral-input:focus {
      border-color: #ef7945;
      box-shadow: 0 0 0 3px rgba(31,122,61,.12);
    }

    .referral-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .referral-btn {
      height: 48px;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
    }

    .referral-btn.primary {
      border: 0;
      background: #ef7945;
      color: #fff;
    }

    .referral-btn.secondary {
      border: 1px solid #ddd;
      background: #fff;
      color: #222;
    }

    .referral-share {
      margin-top: 14px;
      font-size: 12px;
      color: #666;
      line-height: 1.5;
    }

    @media (max-width: 640px) {
      .referral-actions {
        grid-template-columns: 1fr;
      }
    }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "referralModal";
  overlay.className = "referral-overlay";
  overlay.innerHTML = `
  <div class="referral-modal">
    <div class="referral-head">
      <h2 class="referral-title">Program Referral</h2>
      <button type="button" class="referral-close" id="referralCloseBtn">&times;</button>
    </div>

    <div class="referral-desc">
      Bagikan kode referral kamu ke teman. Kamu juga bisa memasukkan kode referral teman sebelum lanjut ke WhatsApp.
    </div>

    <div class="referral-box">
      <div class="referral-label">Kode referral kamu</div>
      <div class="referral-row">
        <div class="referral-code" id="myReferralCode">-</div>
        <button type="button" class="referral-copy" id="copyReferralBtn">Copy</button>
      </div>
    </div>

    <input
      type="text"
      id="friendReferralInput"
      class="referral-input"
      placeholder="Masukkan kode referral teman (opsional)"
    />

    <div class="referral-actions">
      <button type="button" class="referral-btn primary" id="referralSendBtn">
        Lanjut ke WhatsApp
      </button>
      <button type="button" class="referral-btn secondary" id="referralSkipBtn">
        Lewati
      </button>
    </div>

    <div class="referral-share-box">
      <div class="referral-share-text" id="referralShareText"></div>
      <button type="button" class="referral-copy-text-btn" id="copyReferralTextBtn">
        Copy Teks
      </button>
    </div>
  </div>
`;

  document.body.appendChild(overlay);

  overlay.addEventListener("click", function (e) {
  if (e.target === overlay) {
    closeReferralModal();
  }
});
  document.getElementById("referralCloseBtn").addEventListener("click", closeReferralModal);

  document.getElementById("copyReferralBtn").addEventListener("click", async function () {
    const code = document.getElementById("myReferralCode").textContent.trim();
    try {
      await navigator.clipboard.writeText(code);
      this.textContent = "Copied";
      setTimeout(() => {
        this.textContent = "Copy";
      }, 1200);
    } catch (err) {
      console.error("Gagal copy kode referral:", err);
    }
  });
  document.getElementById("copyReferralTextBtn").addEventListener("click", async function () {
  const text = document.getElementById("referralShareText").textContent.trim();
  try {
    await navigator.clipboard.writeText(text);
    this.textContent = "Copied";
    setTimeout(() => {
      this.textContent = "Copy Teks";
    }, 1200);
  } catch (err) {
    console.error("Gagal copy teks referral:", err);
  }
});
}

function appendReferralToWhatsappMessage(message, usedReferralCode = "") {
  const customerName = getCustomerNameForReferral();
  const myCode = generateReferralCode(customerName);

  let extra = `\n\n*Program Referral*`;
  extra += `\nKode referral saya: ${myCode}`;

  if (usedReferralCode) {
    extra += `\nSaya memakai kode referral: ${usedReferralCode}`;
  }

  return message + extra;
}

function openReferralModal(onSubmit) {
  createReferralModal();

  const modal = document.getElementById("referralModal");
  const customerName = getCustomerNameForReferral();
  const myCode = generateReferralCode(customerName);

  document.getElementById("myReferralCode").textContent = myCode;
  document.getElementById("referralShareText").textContent = buildReferralShareText(myCode);

  const input = document.getElementById("friendReferralInput");
  input.value = localStorage.getItem(REFERRAL_USED_KEY) || "";

  const sendBtn = document.getElementById("referralSendBtn");
  const skipBtn = document.getElementById("referralSkipBtn");

  sendBtn.onclick = function () {
    const usedCode = input.value.trim().toUpperCase();

    if (usedCode) {
      localStorage.setItem(REFERRAL_USED_KEY, usedCode);
    } else {
      localStorage.removeItem(REFERRAL_USED_KEY);
    }

    closeReferralModal();
    if (typeof onSubmit === "function") {
      onSubmit(usedCode);
    }
  };

  skipBtn.onclick = function () {
    localStorage.removeItem(REFERRAL_USED_KEY);
    closeReferralModal();
    if (typeof onSubmit === "function") {
      onSubmit("");
    }
  };

  modal.classList.add("show");
}

function closeReferralModal() {
  const modal = document.getElementById("referralModal");
  if (modal) modal.classList.remove("show");
}
function buildReferralShareText(referralCode = "") {
  return `Bagikan ke teman: Promo Tomoro order di BroyApps.com/tomoro Pesan melalui web. Pakai kode: ${referralCode}`;
}
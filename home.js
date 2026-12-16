/* Нүүр хуудас: YouTube бичлэг, газрын зураг, судалгаа (Supabase) */
(function () {
  'use strict';

  /* ===== YouTube бичлэгүүд: шинээр нэмэх бол энд ID-г нэмнэ ===== */
  // https://youtu.be/XXXXXXXXXXX  ->  ID = "XXXXXXXXXXX"
  const VIDEOS = [
    { id: 'hway-Vk7La0' },
    { id: '06E26Uvr18I' },
    { id: 'l2NSSHjOXXw' },
    { id: 'K0ejEgyejPo' }
  ];

  const vgrid = document.getElementById('vgrid');
  VIDEOS.forEach((v, i) => {
    const item = document.createElement('div');
    item.className = 'vitem reveal';
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'vthumb';
    thumb.setAttribute('aria-label', 'Бичлэг ' + (i + 1) + ' тоглуулах');
    thumb.innerHTML = '<img src="https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg" alt="" loading="lazy"><span class="play">▶</span>';
    thumb.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) + '?autoplay=1&rel=0';
      f.title = 'Бичлэг ' + (i + 1);
      f.allow = 'autoplay; accelerometer; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      thumb.replaceWith(f);
    });
    const cap = document.createElement('div');
    cap.className = 'vcap';
    cap.innerHTML = '<span>Бичлэг ' + (i + 1) + '</span><a href="https://youtu.be/' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">YouTube дээр үзэх ›</a>';
    item.appendChild(thumb);
    item.appendChild(cap);
    vgrid.appendChild(item);
  });

  /* ===== Газрын зураг: Leaflet + OpenStreetMap + Nominatim ===== */
  (function () {
    const canvas = document.getElementById('map-canvas');
    if (!canvas) return;
    if (!window.L) {
      canvas.innerHTML = '<p class="map-fallback">Газрын зургийг ачаалж чадсангүй. Интернэт холболтоо шалгана уу.</p>';
      return;
    }

    const map = L.map(canvas, { scrollWheelZoom: false }).setView([47.9184, 106.9177], 12); // Улаанбаатар
    window.ntMap = map;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);
    // Хуудас гүйлгэхэд саад болохгүйн тулд зургийг дарсны дараа л хулганын дугуйгаар томруулна
    map.on('click', () => map.scrollWheelZoom.enable());
    canvas.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

    const layer = L.layerGroup().addTo(map);
    const form = document.getElementById('map-form');
    const input = document.getElementById('map-q');
    const go = document.getElementById('map-go');
    const list = document.getElementById('map-list');
    const status = document.getElementById('map-status');

    let lastRequest = 0;
    let userMarker = null;
    let bias = '106.70,48.05,107.20,47.80'; // viewbox: зүүн,дээд,баруун,доод (Улаанбаатар)
    const cache = new Map();
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    // Nominatim-ийн журам: секундэд 1-ээс илүүгүй хүсэлт, давтан хүсэлтийг кэшлэнэ
    async function geocode(q) {
      const key = q + '|' + bias;
      if (cache.has(key)) return cache.get(key);
      const wait = 1100 - (Date.now() - lastRequest);
      if (wait > 0) await sleep(wait);
      lastRequest = Date.now();
      const params = new URLSearchParams({
        q: q, format: 'jsonv2', limit: '10', countrycodes: 'mn', 'accept-language': 'mn', viewbox: bias
      });
      const res = await fetch('https://nominatim.openstreetmap.org/search?' + params);
      if (!res.ok) { const err = new Error('HTTP ' + res.status); err.status = res.status; throw err; }
      const data = await res.json();
      cache.set(key, data);
      return data;
    }

    function show(results) {
      layer.clearLayers();
      list.innerHTML = '';
      const pts = [];
      results.forEach(r => {
        const lat = parseFloat(r.lat), lon = parseFloat(r.lon);
        if (isNaN(lat) || isNaN(lon)) return;
        const parts = String(r.display_name || '').split(',');
        const title = r.name || parts[0] || 'Нэргүй газар';
        const addr = parts.slice(1).join(',').trim();

        const pop = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = title;
        pop.appendChild(strong);
        if (addr) {
          const p = document.createElement('div');
          p.textContent = addr;
          p.style.margin = '4px 0';
          pop.appendChild(p);
        }
        const link = document.createElement('a');
        link.href = 'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lon + '#map=18/' + lat + '/' + lon;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'OpenStreetMap дээр нээх';
        pop.appendChild(link);

        const marker = L.marker([lat, lon]).bindPopup(pop).addTo(layer);
        pts.push([lat, lon]);

        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        const t = document.createElement('strong');
        t.textContent = title;
        btn.appendChild(t);
        if (addr) {
          const s = document.createElement('small');
          s.textContent = addr;
          btn.appendChild(s);
        }
        btn.addEventListener('click', () => {
          if (window.innerWidth < 1024) canvas.scrollIntoView({ behavior: 'smooth', block: 'center' });
          map.setView([lat, lon], 17);
          marker.openPopup();
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
      if (pts.length === 1) map.setView(pts[0], 16);
      else if (pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 16 });
      return pts.length;
    }

    async function run(q) {
      q = q.trim();
      if (!q) return;
      go.disabled = true;
      status.textContent = 'Хайж байна…';
      try {
        const n = show(await geocode(q));
        status.textContent = n ? n + ' илэрц олдлоо.' : 'Илэрц олдсонгүй. Өөр түлхүүр үгээр оролдоно уу.';
      } catch (err) {
        console.error(err);
        status.textContent = err.status === 429
          ? 'Хэт олон хүсэлт илгээгдлээ. Түр хүлээгээд дахин оролдоно уу.'
          : 'Хайлт амжилтгүй боллоо. Интернэт холболтоо шалгана уу.';
      } finally {
        go.disabled = false;
      }
    }

    form.addEventListener('submit', e => { e.preventDefault(); run(input.value); });
    document.querySelectorAll('.chip[data-q]').forEach(chip =>
      chip.addEventListener('click', () => { input.value = chip.dataset.q; run(chip.dataset.q); }));

    document.getElementById('map-locate').addEventListener('click', () => {
      if (!navigator.geolocation) {
        status.textContent = 'Таны хөтөч байршил тодорхойлохыг дэмжихгүй байна.';
        return;
      }
      status.textContent = 'Байршил тодорхойлж байна…';
      navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude, lon = pos.coords.longitude;
        bias = [lon - 0.1, lat + 0.1, lon + 0.1, lat - 0.1].map(n => n.toFixed(4)).join(',');
        map.setView([lat, lon], 15);
        if (userMarker) userMarker.remove();
        userMarker = L.circleMarker([lat, lon], { radius: 8, color: '#ffffff', weight: 3, fillColor: '#0071e3', fillOpacity: 1 })
          .addTo(map).bindPopup('Таны байршил');
        status.textContent = 'Байршил олдлоо. Одоо "Эмнэлэг" зэрэг товчийг дарж ойролцоох газруудыг хайна уу.';
      }, () => {
        status.textContent = 'Байршлын зөвшөөрөл өгөөгүй эсвэл тодорхойлж чадсангүй.';
      }, { timeout: 10000 });
    });
  })();

  /* ===== Судалгаа (хариултыг зөвхөн энэ төхөөрөмжийн localStorage-д хадгална) ===== */
  const KEY = 'nt_survey_v1';
  const LABELS = { sleep: 'Нойр', stress: 'Стресс', move: 'Хөдөлгөөн', delay: 'Эмчид хандахаас хойш тавих' };
  const ORDER = {
    sleep: ['Хоёр хүртэл', '5-6 цаг', '7-8 цаг', '9+ цаг'],
    stress: ['Бага', 'Дунд', 'Өндөр'],
    move: ['0-1 өдөр', '2-3 өдөр', '4+ өдөр'],
    delay: ['Үгүй', 'Заримдаа', 'Ихэвчлэн']
  };
  const DISPLAY = { 'Хоёр хүртэл': '5 цагаас бага' };

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }

  /* ===== Supabase тохиргоо ===== */
  // Supabase > Project Settings > API хэсгээс авна. (anon key нь нийтэд ил байхаар зохиогдсон түлхүүр)
  const SUPABASE_URL = 'ТАНЫ_PROJECT_URL';       // жишээ: https://abcd1234.supabase.co
  const SUPABASE_ANON_KEY = 'ТАНЫ_ANON_KEY';
  const SURVEY_ID = 1;

  const sb = (window.supabase && SUPABASE_URL.startsWith('https://'))
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null; // тохируулаагүй бол энэ төхөөрөмж дээр туршилтын горимоор ажиллана

  // Нийт оноо (0–8): өдөр тутмын хэвшлийн ерөнхий үзүүлэлт, оношлогоо биш
  const SCORE = {
    sleep: { 'Хоёр хүртэл': 0, '5-6 цаг': 1, '7-8 цаг': 2, '9+ цаг': 1 },
    stress: { 'Бага': 2, 'Дунд': 1, 'Өндөр': 0 },
    move: { '0-1 өдөр': 0, '2-3 өдөр': 1, '4+ өдөр': 2 },
    delay: { 'Үгүй': 2, 'Заримдаа': 1, 'Ихэвчлэн': 0 }
  };
  const calcScore = a => Object.keys(SCORE).reduce((s, q) => s + (SCORE[q][a[q]] || 0), 0);

  async function submitSurvey(ageGroup, answersObject, score) {
    const { error } = await sb.from('responses').insert([{
      survey_id: SURVEY_ID,
      age_group: ageGroup,
      answers: answersObject,
      total_score: score
    }]);
    if (error) throw error;
  }

  async function fetchStats() {
    const { data, error } = await sb.rpc('survey_summary', { p_survey_id: SURVEY_ID });
    if (error) throw error;
    return { total: data.total, counts: { sleep: data.sleep, stress: data.stress, move: data.move, delay: data.delay } };
  }

  function localStats() {
    const all = load();
    const counts = {};
    Object.keys(ORDER).forEach(q => {
      counts[q] = {};
      all.forEach(a => { counts[q][a[q]] = (counts[q][a[q]] || 0) + 1; });
    });
    return { total: all.length, counts };
  }

  document.getElementById('survey-form').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('submit-btn');
    const status = document.getElementById('status');
    const f = new FormData(e.target);
    const answers = { sleep: f.get('sleep'), stress: f.get('stress'), move: f.get('move'), delay: f.get('delay') };
    const score = calcScore(answers);

    btn.disabled = true;
    status.textContent = 'Илгээж байна…';
    let stats = null;

    if (sb) {
      try {
        await submitSurvey(f.get('age'), answers, score);
      } catch (err) {
        console.error('Алдаа гарлаа:', err);
        status.textContent = 'Илгээж чадсангүй. Интернэт холболтоо шалгаад дахин оролдоно уу.';
        btn.disabled = false;
        return;
      }
      try { stats = await fetchStats(); } catch (err) { console.error(err); }
      status.textContent = stats ? '' : 'Хариулт хадгалагдлаа. Нэгтгэсэн дүнг одоохондоо ачаалж чадсангүй.';
    } else {
      const all = load(); all.push(answers); save(all);
      stats = localStats();
      status.textContent = 'Туршилтын горим: өгөгдлийн сан холбогдоогүй тул хариулт зөвхөн энэ төхөөрөмжид хадгалагдлаа.';
    }

    document.getElementById('score').textContent = 'Таны хэвшлийн оноо: ' + score + ' / 8';
    if (stats) {
      document.getElementById('res-title').textContent = 'Баярлалаа! Нийт ' + stats.total + ' хариултын дүнтэй харьцуулбал:';
      render(stats, answers);
    } else {
      document.getElementById('res-title').textContent = 'Судалгаанд оролцсонд баярлалаа!';
      document.getElementById('bars').innerHTML = '';
      document.getElementById('result').classList.add('show');
    }
  });

  function render(stats, mine) {
    const bars = document.getElementById('bars');
    bars.innerHTML = '';
    Object.keys(ORDER).forEach(q => {
      const counts = ORDER[q].map(o => (stats.counts[q] && stats.counts[q][o]) || 0);
      const total = stats.total || 1;
      const topIdx = ORDER[q].indexOf(mine[q]);
      const pct = Math.round(counts[topIdx] / total * 100);
      const d = document.createElement('div');
      d.className = 'bar';
      d.innerHTML = '<div class="row"><span>' + LABELS[q] + ': ' + (DISPLAY[mine[q]] || mine[q]) +
        '</span><span>' + pct + '%</span></div><div class="track"><div class="fill"></div></div>';
      bars.appendChild(d);
      requestAnimationFrame(() => requestAnimationFrame(() => d.querySelector('.fill').style.width = pct + '%'));
    });

    const tips = [];
    if (['Хоёр хүртэл', '5-6 цаг'].includes(mine.sleep)) tips.push('Нойр багатай байна. Тогтмол цагт унтах, унтахын өмнө дэлгэцээс түр хол байхыг оролдоорой.');
    if (mine.stress === 'Өндөр') tips.push('Стресс өндөр байна. Сэтгэл санааны дарамт удаан үргэлжилбэл мэргэжлийн тусламж авахыг бодоорой (доорх "Холбоос" хэсгийг үзнэ үү).');
    if (mine.move === '0-1 өдөр') tips.push('Өдөр тутмын богино алхалт ч ашигтай. Бага зэрэг хөдөлгөөнөөс эхлээрэй.');
    if (mine.delay !== 'Үгүй') tips.push('Эрүүл мэндийн шинж тэмдгийг хойш тавихгүй байх нь чухал. Санаа зовбол эмчид үзүүлээрэй.');
    document.getElementById('tip').textContent = tips.length ? tips.join(' ') : 'Сайн байна! Одоогийн хэвшлээ үргэлжлүүлээрэй.';

    const r = document.getElementById('result');
    r.classList.add('show');
    r.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
})();

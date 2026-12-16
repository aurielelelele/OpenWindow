/* Нийтлэг өвчин ба урьдчилан сэргийлэх: хайлт, ангилал, хувийн жагсаалт */
(function () {
  const list = document.getElementById('dz-list');
  if (!list) return;

  /* ---- Хайлт ба шүүлтүүр ---- */
  const items = Array.from(list.querySelectorAll('details.dz'));
  const q = document.getElementById('dz-q');
  const chips = Array.from(document.querySelectorAll('[data-dzf]'));
  const count = document.getElementById('dz-count');
  const empty = document.getElementById('dz-empty');
  let tag = 'all';

  function apply() {
    const s = q.value.trim().toLowerCase();
    let n = 0;
    items.forEach(d => {
      const okTag = tag === 'all' || (d.dataset.tags || '').split(' ').includes(tag);
      const okText = !s || d.textContent.toLowerCase().includes(s);
      const show = okTag && okText;
      d.hidden = !show;
      if (show) n++;
    });
    count.textContent = n + ' сэдэв харагдаж байна';
    empty.hidden = n !== 0;
  }

  q.addEventListener('input', apply);
  chips.forEach(c => c.addEventListener('click', () => {
    tag = c.dataset.dzf;
    chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    apply();
  }));
  document.getElementById('dz-open').addEventListener('click', () => items.forEach(d => { if (!d.hidden) d.open = true; }));
  document.getElementById('dz-close').addEventListener('click', () => items.forEach(d => { d.open = false; }));
  apply();

  /* ---- Миний урьдчилан сэргийлэх жагсаалт (зөвхөн энэ төхөөрөмжид хадгална) ---- */
  const KEY = 'nt_prevention_v1';
  const boxes = Array.from(document.querySelectorAll('#checklist input[type="checkbox"]'));
  const fill = document.getElementById('cl-fill');
  const num = document.getElementById('cl-num');
  const msg = document.getElementById('cl-msg');

  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  boxes.forEach(b => { b.checked = saved.includes(b.value); });

  function update(store) {
    const done = boxes.filter(b => b.checked);
    fill.style.width = (boxes.length ? done.length / boxes.length * 100 : 0) + '%';
    num.textContent = done.length + ' / ' + boxes.length;
    if (done.length === boxes.length) msg.textContent = 'Маш сайн! Бүх зүйлээ хийчихсэн байна.';
    else if (done.length >= boxes.length / 2) msg.textContent = 'Сайн байна. Үлдсэн зүйлсээсээ нэгээс эхэлж үзээрэй.';
    else msg.textContent = 'Нэг нэгээр нь, бага багаар эхэлье. Дарснаар тэмдэглэнэ.';
    if (store) {
      try { localStorage.setItem(KEY, JSON.stringify(done.map(b => b.value))); } catch (e) {}
    }
  }
  boxes.forEach(b => b.addEventListener('change', () => update(true)));
  document.getElementById('cl-reset').addEventListener('click', () => {
    boxes.forEach(b => { b.checked = false; });
    update(true);
  });
  update(false);
})();

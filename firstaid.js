/* Анхны тусламж: нөхцөл байдал хайх, бүгдийг нээх/хаах */
(function () {
  const list = document.getElementById('situations');
  if (!list) return;
  const items = Array.from(list.querySelectorAll('details'));
  const q = document.getElementById('fa-q');
  const count = document.getElementById('fa-count');
  const empty = document.getElementById('fa-empty');

  function apply() {
    const s = q.value.trim().toLowerCase();
    let n = 0;
    items.forEach(d => {
      const show = !s || d.textContent.toLowerCase().includes(s);
      d.hidden = !show;
      if (show) n++;
    });
    count.textContent = n + ' нөхцөл харагдаж байна';
    empty.hidden = n !== 0;
  }

  q.addEventListener('input', apply);
  document.getElementById('fa-open').addEventListener('click', () => items.forEach(d => { if (!d.hidden) d.open = true; }));
  document.getElementById('fa-close').addEventListener('click', () => items.forEach(d => { d.open = false; }));
  apply();
})();

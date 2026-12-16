/* Хоол тэжээл (tab, аминдэмийн шүүлтүүр) ба Дасгал хөдөлгөөн (тооцоолуур) */
  (function () {
    document.querySelectorAll('[role="tablist"]').forEach(list => {
      const btns = Array.from(list.querySelectorAll('[role="tab"]'));
      function select(b, focus) {
        btns.forEach(x => {
          const on = x === b;
          x.setAttribute('aria-selected', String(on));
          x.tabIndex = on ? 0 : -1;
          const p = document.getElementById(x.getAttribute('aria-controls'));
          if (p) p.hidden = !on;
        });
        if (focus) b.focus();
      }
      btns.forEach((b, i) => {
        b.addEventListener('click', () => select(b));
        b.addEventListener('keydown', e => {
          let n = null;
          if (e.key === 'ArrowRight') n = btns[(i + 1) % btns.length];
          if (e.key === 'ArrowLeft') n = btns[(i - 1 + btns.length) % btns.length];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
    });

    const fchips = Array.from(document.querySelectorAll('[data-vf]'));
    const vits = Array.from(document.querySelectorAll('.vit'));
    fchips.forEach(c => c.addEventListener('click', () => {
      const f = c.dataset.vf;
      fchips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
      vits.forEach(v => { v.hidden = f !== 'all' && !(v.dataset.tags || '').split(' ').includes(f); });
    }));

    const mod = document.getElementById('ex-mod');
    const vig = document.getElementById('ex-vig');
    if (mod && vig) {
      const fill = document.getElementById('ex-fill');
      const total = document.getElementById('ex-total');
      const msg = document.getElementById('ex-msg');
      function update() {
        const m = Math.max(0, parseFloat(mod.value) || 0);
        const v = Math.max(0, parseFloat(vig.value) || 0);
        const eq = m + 2 * v;
        fill.style.width = Math.min(100, eq / 150 * 100) + '%';
        total.textContent = Math.round(eq) + ' мин';
        if (eq >= 300) msg.textContent = 'Маш сайн! Зөвлөмжийн дээд хэмжээнд хүрлээ.';
        else if (eq >= 150) msg.textContent = 'Сайн байна! Долоо хоногийн доод зорилтод хүрлээ.';
        else msg.textContent = 'Доод зорилт 150 минут. Дахиад ' + Math.ceil(150 - eq) + ' минут дутуу байна.';
      }
      mod.addEventListener('input', update);
      vig.addEventListener('input', update);
      update();
    }
  })();

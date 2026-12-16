/* Хадгалсан загвар, үсгийн хэмжээг хуудас зурагдахаас өмнө хэрэглэнэ (гялсхийхээс сэргийлнэ) */
try {
  var t = localStorage.getItem('nt_theme');
  if (t === 'light' || t === 'cb') document.documentElement.setAttribute('data-theme', t);
  var s = parseInt(localStorage.getItem('nt_size'), 10);
  if (s >= 80 && s <= 160) document.documentElement.style.setProperty('--user-scale', s / 100);
} catch (e) {}

(async () => {
  try {
    const parts = [];
    for (let i = 0; i < 29; i++) {
      const name = 'asm/kemix-js-part-' + String(i).padStart(2, '0') + '.txt';
      const r = await fetch(name);
      if (!r.ok) throw new Error('part ' + i + ' failed');
      let t = await r.text();
      if (i < 28 && t.endsWith('\n')) t = t.slice(0, -1);
      parts.push(t);
    }
    const blob = new Blob([parts.join('')], { type: 'text/javascript' });
    const s = document.createElement('script');
    s.src = URL.createObjectURL(blob);
    document.body.appendChild(s);
  } catch (e) {
    const r = document.getElementById('root');
    if (r) r.textContent = 'تعذّر تحميل الصفحة. حدّث الصفحة أو حاول لاحقاً.';
  }
})();

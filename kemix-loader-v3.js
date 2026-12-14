(function () {
  var N = 29, LAST = 28, CONC = 6, TRIES = 5;
  var bufs = new Array(N), next = 0, failed = false;
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function getPart(i) {
    var base = 'asm/kemix-js-part-' + String(i).padStart(2, '0') + (i === LAST ? '-r2' : '') + '.txt';
    var q = '?v=3';
    if (/[?&]kxfail=1/.test(location.search)) base += '.missing';
    for (var a = 0; a < TRIES; a++) {
      try {
        var r = await fetch(a === 0 ? base + q : base + q + '&r=' + a + Date.now(), a === 0 ? {} : { cache: 'reload' });
        if (!r.ok) throw new Error('http ' + r.status);
        var b = new Uint8Array(await r.arrayBuffer());
        if (b.length < 2) throw new Error('empty');
        if (i < LAST) {
          if (b.length !== 110001 || b[b.length - 1] !== 10) throw new Error('size');
          b = b.subarray(0, b.length - 1);
        } else if (b.length !== 45003) { throw new Error('size'); }
        return b;
      } catch (e) {
        if (a === TRIES - 1) throw e;
        await sleep(400 * (a + 1));
      }
    }
  }
  async function worker() {
    while (!failed) {
      var i = next++;
      if (i >= N) return;
      try { bufs[i] = await getPart(i); } catch (e) { failed = true; throw e; }
    }
  }
  function fallback() {
    try { if (!sessionStorage.getItem('kx-fb')) { sessionStorage.setItem('kx-fb', '1'); location.replace('/legacy-home.html'); return; } } catch (e) {}
    var r = document.getElementById('root');
    if (r) r.textContent = 'تعذّر تحميل الصفحة. حدّث الصفحة أو حاول لاحقاً.';
  }
  (async function () {
    try {
      var ws = [];
      for (var k = 0; k < CONC; k++) ws.push(worker());
      await Promise.all(ws);
      var blob = new Blob(bufs, { type: 'text/javascript' });
      var s = document.createElement('script');
      s.src = URL.createObjectURL(blob);
      s.onerror = fallback;
      document.body.appendChild(s);
    } catch (e) { fallback(); }
  })();
})();

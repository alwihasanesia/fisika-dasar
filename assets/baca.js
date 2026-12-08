// Pembaca PDF per bab (PDF.js). Halaman digambar saat mendekati layar.
const R = document.getElementById('rd');
if (R) {
  const base = new URL('.', import.meta.url).href;
  const pdfjs = await import(base + 'pdfjs/pdf.min.js');
  pdfjs.GlobalWorkerOptions.workerSrc = base + 'pdfjs/pdf.worker.min.js';
  const box = R.querySelector('.pages'), info = R.querySelector('[data-info]');
  const st = R.querySelector('.rst');
  let doc, scale = 1, fit = true, pages = [], busy = new Set(), done = new Map();
  try {
    doc = await pdfjs.getDocument({ url: R.dataset.pdf, isEvalSupported: false }).promise;
  } catch (e) {
    st.textContent = 'Bacaan belum dapat dimuat. Periksa koneksi internet, lalu muat ulang halaman.';
    throw e;
  }
  st.remove();
  const first = await doc.getPage(1), v1 = first.getViewport({ scale: 1 });
  const ratio = v1.height / v1.width;
  for (let i = 1; i <= doc.numPages; i++) {
    const d = document.createElement('div'); d.className = 'pg'; d.dataset.n = i;
    d.innerHTML = '<span class="ph">Halaman ' + i + '</span>';
    box.appendChild(d); pages.push(d);
  }
  const fitScale = () => Math.min(box.clientWidth - 24, 1100) / (v1.width * 1.6);
  const cur = () => fit ? fitScale() : scale;
  const width = () => Math.round(v1.width * cur() * 1.6);
  function layout() {
    if (box.clientWidth < 60) return;
    const w = width();
    pages.forEach(d => { d.style.width = w + 'px'; d.style.height = Math.round(w * ratio) + 'px'; });
    done.clear(); pages.forEach(d => { const c = d.querySelector('canvas'); if (c) c.remove(); });
    io.disconnect(); pages.forEach(d => io.observe(d));
  }
  async function draw(d) {
    const n = +d.dataset.n, w = d.clientWidth;
    if (busy.has(n) || done.get(n) === w) return;
    busy.add(n);
    try {
      const p = await doc.getPage(n), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = p.getViewport({ scale: w / p.getViewport({ scale: 1 }).width * dpr });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      const old = d.querySelector('canvas'); if (old) old.remove();
      d.appendChild(c); done.set(n, w);
    } finally { busy.delete(n); }
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) draw(e.target); }), { root: box, rootMargin: '600px 0px' });
  const seen = new IntersectionObserver(es => {
    const vis = es.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (vis) info.textContent = 'Halaman ' + vis.target.dataset.n + ' dari ' + doc.numPages;
  }, { root: box, threshold: [0.25, 0.5, 0.75] });
  pages.forEach(d => seen.observe(d));
  info.textContent = 'Halaman 1 dari ' + doc.numPages;
  layout();
  R.querySelector('[data-z="+"]').onclick = () => { scale = Math.min(3, cur() + 0.25); fit = false; layout(); };
  R.querySelector('[data-z="-"]').onclick = () => { scale = Math.max(0.3, cur() - 0.25); fit = false; layout(); };
  R.querySelector('[data-z="fit"]').onclick = () => { fit = true; layout(); };
  R.querySelector('[data-z="fs"]').onclick = () => { const el = R; (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el); };
  let t, lw = box.clientWidth; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (box.clientWidth !== lw) { lw = box.clientWidth; if (fit || !pages[0].style.width) layout(); } }, 250); }).observe(box);
}

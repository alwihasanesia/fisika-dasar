// Formulir sertifikat Sesi 1: pratinjau, buat, unduh PDF/PNG. Gambar dari assets/sertifikat.js.
(function () {
  var $ = function (i) { return document.getElementById(i); };
  if (!$('sf')) return;
  var img = {}, siap = false, terakhir = null, t = 0;

  function muat(src) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  function data() { return { nama: $('nama').value, sekolah: $('sekolah').value, tanggal: tanggalID(new Date()) }; }
  function pratinjau() { var c = $('pv'); drawCert(c.getContext('2d'), c.width, c.height, data(), img); }

  function mulai() {
    return Promise.all([muat('assets/img/ae/sertifikat-logo.png'), muat('assets/img/ae/sertifikat-mark.png')]).then(function (r) {
      img.logo = r[0]; img.mark = r[1];
      pratinjau();
      var f = document.fonts && document.fonts.load ? ['700 40px Domine', '400 40px "Nunito Sans"', '600 40px "Nunito Sans"', '700 40px "Nunito Sans"'].map(function (x) { return document.fonts.load(x); }) : [];
      return Promise.all(f).catch(function () {});
    }).then(function () { siap = true; pratinjau(); });
  }

  function namaBerkas(n, ext) {
    var s = rapikan(n).replace(/[\\/:*?"<>|]/g, '').slice(0, 80).replace(/[.\s]+$/, '') || 'Peserta';
    return 'Sertifikat Sesi 1 - ' + s + '.' + ext;
  }
  function b64keBytes(url) {
    var b = atob(url.split(',')[1]), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function unduh(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  function buat(e) {
    e.preventDefault();
    var d = data(), err = $('err');
    if (rapikan(d.nama).length < 3) { err.textContent = 'Nama lengkap belum diisi.'; $('nama').focus(); return; }
    if (rapikan(d.sekolah).length < 2) { err.textContent = 'Asal sekolah atau instansi belum diisi.'; $('sekolah').focus(); return; }
    if (!$('tonton').checked) { err.textContent = 'Centang dulu pernyataan bahwa Bapak/Ibu sudah menonton video Sesi 1.'; $('tonton').focus(); return; }
    err.textContent = '';
    (siap ? Promise.resolve() : mulai()).then(function () {
      var W = 2480, H = 1754, c = document.createElement('canvas');
      c.width = W; c.height = H;
      drawCert(c.getContext('2d'), W, H, d, img);
      terakhir = { d: d, c: c, W: W, H: H, jpg: c.toDataURL('image/jpeg', 0.92) };
      $('hasil').src = terakhir.jpg;
      $('res').hidden = false;
      $('res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  $('nama').addEventListener('input', function () { clearTimeout(t); t = setTimeout(pratinjau, 120); });
  $('sekolah').addEventListener('input', function () { clearTimeout(t); t = setTimeout(pratinjau, 120); });
  $('sf').addEventListener('submit', buat);
  $('dpdf').addEventListener('click', function () {
    if (!terakhir) return;
    var pdf = makePdf(b64keBytes(terakhir.jpg), terakhir.W, terakhir.H, 'Sertifikat Sesi 1 - ' + rapikan(terakhir.d.nama));
    unduh(new Blob([pdf], { type: 'application/pdf' }), namaBerkas(terakhir.d.nama, 'pdf'));
  });
  $('dpng').addEventListener('click', function () {
    if (!terakhir) return;
    terakhir.c.toBlob(function (b) { if (b) unduh(b, namaBerkas(terakhir.d.nama, 'png')); }, 'image/png');
  });
  mulai();
})();

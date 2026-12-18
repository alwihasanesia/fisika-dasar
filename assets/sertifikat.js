// Gambar sertifikat dan susun PDF. Dipakai halaman dan uji node.
var NAVY = '#1B2A41', ORANGE = '#E07A2F', GRAY = '#5A6473';
var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

function tanggalID(d) { return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }

function rapikan(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

function fitText(ctx, text, weight, family, size, maxW, minSize) {
  var s = size;
  ctx.font = weight + ' ' + s + 'px "' + family + '"';
  while (ctx.measureText(text).width > maxW && s > minSize) {
    s -= 2;
    ctx.font = weight + ' ' + s + 'px "' + family + '"';
  }
  return s;
}

// Pecah teks panjang jadi paling banyak dua baris.
function duaBaris(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return [text];
  var w = text.split(' '), best = null;
  for (var i = 1; i < w.length; i++) {
    var a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
    var m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
    if (!best || m < best.m) best = { a: a, b: b, m: m };
  }
  return best ? [best.a, best.b] : [text];
}

// d: {nama, sekolah, tanggal}; img: {logo, mark}
function drawCert(ctx, W, H, d, img) {
  var u = W / 297; // piksel per mm, A4 mendatar
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Tanda air simpul ae di pojok kanan bawah
  if (img.mark) {
    var mw = 150 * u, mh = mw * img.mark.height / img.mark.width;
    ctx.globalAlpha = 0.06;
    ctx.drawImage(img.mark, W - mw + 22 * u, H - mh + 18 * u, mw, mh);
    ctx.globalAlpha = 1;
  }

  // Bingkai: pita navy di kiri, garis tipis di sekeliling
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, 14 * u, H);
  ctx.fillStyle = ORANGE;
  ctx.fillRect(14 * u, 0, 2.2 * u, H);
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 0.5 * u;
  ctx.strokeRect(24 * u, 10 * u, W - 34 * u, H - 20 * u);

  var cx = (24 * u + W - 10 * u) / 2; // tengah area isi
  var maxW = 230 * u;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Logo
  if (img.logo) {
    var lw = 78 * u, lh = lw * img.logo.height / img.logo.width;
    ctx.drawImage(img.logo, cx - lw / 2, 17 * u, lw, lh);
  }

  // Judul
  ctx.fillStyle = NAVY;
  ctx.font = '700 ' + (15 * u) + 'px "Domine"';
  ctx.fillText('Sertifikat Keikutsertaan', cx, 63 * u);
  ctx.fillStyle = ORANGE;
  ctx.fillRect(cx - 18 * u, 68 * u, 36 * u, 1.2 * u);

  ctx.fillStyle = GRAY;
  ctx.font = '400 ' + (5.6 * u) + 'px "Nunito Sans"';
  ctx.fillText('diberikan kepada', cx, 80 * u);

  // Nama
  var nama = rapikan(d.nama) || 'Nama Lengkap';
  var yS = 108 * u;
  ctx.fillStyle = NAVY;
  var ns = fitText(ctx, nama, '700', 'Domine', 13.5 * u, maxW, 9 * u);
  if (ctx.measureText(nama).width <= maxW) {
    ctx.fillText(nama, cx, 97 * u);
  } else {
    ctx.font = '700 ' + (9 * u) + 'px "Domine"';
    var bar = duaBaris(ctx, nama, maxW);
    var s2 = Math.min(fitText(ctx, bar[0], '700', 'Domine', 9 * u, maxW, 4 * u),
                      fitText(ctx, bar[1] || '', '700', 'Domine', 9 * u, maxW, 4 * u));
    ctx.font = '700 ' + s2 + 'px "Domine"';
    ctx.fillText(bar[0], cx, 91 * u);
    if (bar[1]) ctx.fillText(bar[1], cx, 91 * u + s2 * 1.12);
    yS = 110 * u;
  }

  // Sekolah / instansi
  var sek = rapikan(d.sekolah) || 'Asal sekolah atau instansi';
  ctx.fillStyle = NAVY;
  fitText(ctx, sek, '600', 'Nunito Sans', 6.6 * u, maxW, 4 * u);
  ctx.fillText(sek, cx, yS);

  // Isi
  ctx.fillStyle = '#2B3442';
  ctx.font = '400 ' + (5.4 * u) + 'px "Nunito Sans"';
  ctx.fillText('atas keikutsertaannya dalam Kelas Guru Fisika Dasar, Sesi 1:', cx, 123 * u);
  ctx.fillStyle = ORANGE;
  ctx.font = '700 ' + (7.4 * u) + 'px "Domine"';
  ctx.fillText('\u201CFisika Mulai dari Energi\u201D', cx, 134 * u);
  ctx.fillStyle = '#2B3442';
  ctx.font = '400 ' + (5.4 * u) + 'px "Nunito Sans"';
  ctx.fillText('yang diselenggarakan secara daring oleh Alwihasanesia Education.', cx, 144 * u);

  // Kaki: tanggal kiri, penerbit kanan
  var colL = 75 * u, colR = 218 * u, base = 164 * u;
  ctx.fillStyle = GRAY;
  ctx.font = '400 ' + (4.6 * u) + 'px "Nunito Sans"';
  ctx.fillText('Diterbitkan di Sukabumi,', colL, base);
  ctx.fillStyle = NAVY;
  ctx.font = '700 ' + (5.2 * u) + 'px "Nunito Sans"';
  ctx.fillText(d.tanggal, colL, base + 8 * u);

  ctx.fillStyle = GRAY;
  ctx.font = '400 ' + (4.6 * u) + 'px "Nunito Sans"';
  ctx.fillText('Penyelenggara,', colR, base);
  ctx.fillStyle = NAVY;
  ctx.font = '700 ' + (5.2 * u) + 'px "Nunito Sans"';
  ctx.fillText('Muhamad Alwi Mujahid, S.Si., M.Pd.', colR, base + 8 * u);
  ctx.fillStyle = GRAY;
  ctx.font = '400 ' + (4.4 * u) + 'px "Nunito Sans"';
  ctx.fillText('Pengampu Kelas Guru Fisika Dasar', colR, base + 14.5 * u);
  ctx.fillText('Alwihasanesia Education', colR, base + 20.5 * u);
  ctx.restore();
}

// PDF satu halaman A4 mendatar berisi satu gambar JPEG.
function makePdf(jpg, w, h, title) {
  var enc = new TextEncoder();
  var PW = 841.89, PH = 595.28;
  var parts = [], len = 0, offs = [];
  function add(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
  function obj(n, body) { offs[n] = len; add(n + ' 0 obj\n'); body(); add('\nendobj\n'); }
  var esc = function (s) { return s.replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7e]/g, '?'); };
  var content = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im0 Do Q';
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'.replace(/[^\x00-\x7f]/g, '')); // header ASCII
  obj(1, function () { add('<< /Type /Catalog /Pages 2 0 R >>'); });
  obj(2, function () { add('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'); });
  obj(3, function () { add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>'); });
  obj(4, function () { add('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream'); });
  obj(5, function () {
    add('<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n');
    add(jpg); add('\nendstream');
  });
  obj(6, function () { add('<< /Title (' + esc(title) + ') /Author (Alwihasanesia Education) /Creator (Alwihasanesia Education) >>'); });
  var xref = len;
  var x = 'xref\n0 7\n0000000000 65535 f \n';
  for (var i = 1; i <= 6; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  add(x + 'trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  var out = new Uint8Array(len), p = 0;
  parts.forEach(function (b) { out.set(b, p); p += b.length; });
  return out;
}

if (typeof module !== 'undefined') module.exports = { drawCert: drawCert, makePdf: makePdf, tanggalID: tanggalID, rapikan: rapikan };

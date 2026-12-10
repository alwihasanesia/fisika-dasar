
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{const t=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='Tersalin ✓';setTimeout(()=>b.textContent='Salin nomor',2000);}).catch(()=>{prompt('Salin nomor ini:',t);});});

(function(){
const EP=(window.FD_ENDPOINT||'').trim();
const root=document.querySelector('script[src*="assets/site.js"]').getAttribute('src').replace(/assets\/site\.js.*$/,'');
const pn=location.pathname.replace(/\/index\.html$/,'/');const page=(pn.match(/fisika-dasar(\/.*)$/)||[,pn])[1]||'/';
function send(o){if(!EP)return Promise.resolve();return fetch(EP,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}).catch(()=>{});}
const store={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// tab dan bingkai
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id===b.dataset.p));});
document.querySelectorAll('[data-load]').forEach(btn=>btn.onclick=()=>{const f=btn.closest('.frame');f.innerHTML='<iframe src="'+btn.dataset.load+'" allow="fullscreen" allowfullscreen title="'+btn.dataset.t+'"></iframe>';});
document.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{const f=document.getElementById(b.dataset.fs);if(!f.querySelector('iframe')){const l=f.querySelector('[data-load]');if(l)l.click();}const el=f.querySelector('iframe')||f;(el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el);});
// catat kunjungan (satu kali per halaman per sesi)
if(EP){try{const k='fdv'+page;if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,'1');send({jenis:'kunjungan',halaman:page,perangkat:matchMedia('(max-width:820px)').matches?'HP':'Komputer'});}}catch(e){}}
if(EP&&document.getElementById('rd')){try{const k='fdb'+page;if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,'1');send({jenis:'kunjungan',halaman:page+'baca',perangkat:matchMedia('(max-width:820px)').matches?'HP':'Komputer'});}}catch(e){}}
// gerbang unduhan
const M=document.getElementById('dlm');
function lanjut(a){const t=document.createElement('a');t.href=a.href;if(a.hasAttribute('download'))t.download=a.getAttribute('download');else t.target='_blank';document.body.appendChild(t);t.click();t.remove();}
function gerbang(a){
 M.innerHTML='<div class="mbox" role="dialog" aria-modal="true"><h3>Sebelum mengunduh</h3><p>Isi buku tamu singkat ini satu kali saja. Data hanya dipakai penulis untuk mengetahui siapa saja yang memakai buku ini dan tidak dibagikan kepada pihak lain.</p>'+
 '<div class="fld">Nama<input id="g-n" autocomplete="name" maxlength="100"></div><div class="fld">Asal sekolah<input id="g-i" autocomplete="organization" maxlength="150" placeholder="Contoh: SMP Negeri 1 Kebonpedes"></div><div class="fld">E-mail<input id="g-e" type="email" autocomplete="email" maxlength="120"></div>'+
 '<label class="chk"><input type="checkbox" id="g-c"> Saya setuju data ini disimpan oleh penulis untuk keperluan di atas.</label><div class="err" id="g-x"></div>'+
 '<div class="mact"><button class="btn o" id="g-b">Batal</button><button class="btn" id="g-s">Simpan dan unduh</button></div></div>';
 M.hidden=false;document.getElementById('g-n').focus();
 document.getElementById('g-b').onclick=()=>{M.hidden=true;};
 M.onclick=e=>{if(e.target===M)M.hidden=true;};
 document.getElementById('g-s').onclick=()=>{
  const n=document.getElementById('g-n').value.trim(),i=document.getElementById('g-i').value.trim(),em=document.getElementById('g-e').value.trim(),x=document.getElementById('g-x');
  if(n.length<2){x.textContent='Nama belum diisi.';return;}if(i.length<2){x.textContent='Asal sekolah belum diisi.';return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){x.textContent='Alamat e-mail belum benar.';return;}
  if(!document.getElementById('g-c').checked){x.textContent='Centang persetujuan terlebih dahulu.';return;}
  const reg={nama:n,sekolah:i,email:em};store.set('fd_tamu',reg);send(Object.assign({jenis:'unduhan',berkas:a.dataset.dl},reg));M.hidden=true;lanjut(a);};
}
document.querySelectorAll('a[data-dl]').forEach(a=>a.addEventListener('click',e=>{
 if(!EP)return;e.preventDefault();const reg=store.get('fd_tamu');
 if(reg){send(Object.assign({jenis:'unduhan',berkas:a.dataset.dl},reg));lanjut(a);}else gerbang(a);}));
// formulir masukan
const F=document.getElementById('fmasukan');
if(F){
 if(!EP){F.innerHTML='<p class="note">Formulir masukan sedang disiapkan.</p>';}
 const st=F.querySelectorAll('.rate label');st.forEach((l,k)=>l.onclick=()=>{st.forEach((m,j)=>m.classList.toggle('on',j<=k));F.dataset.nilai=k+1;});
 const reg=store.get('fd_tamu');if(reg&&F.nama)F.nama.value=reg.nama;
 F.onsubmit=e=>{e.preventDefault();const x=document.getElementById('m-x');
  if(F.pesan.value.trim().length<5){x.textContent='Tuliskan masukan Anda terlebih dahulu.';return;}
  send({jenis:'masukan',nama:F.nama.value,peran:F.peran.value,bab:F.bab.value,nilai:F.dataset.nilai||'',pesan:F.pesan.value}).then(()=>{F.outerHTML='<div class="ok">Terima kasih! Masukan Anda sudah terkirim kepada penulis.</div>';});};
}

// pesanan buku guru (QRIS/DANA Rp25.000)
const HARGA=25000,DANA='085862814767',WA='6285862814767';
const QRIS=(()=>{const l=document.querySelector('link[href*="assets/style.css"]');return l?new URL('qris/',l.href).href:'assets/qris/';})();
function rp(n){return 'Rp'+n.toLocaleString('id-ID');}
function salin(btn,t){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{const o=btn.textContent;btn.textContent='Tersalin ✓';setTimeout(()=>btn.textContent=o,1800);}).catch(()=>prompt('Salin:',t));}
function pesan(){
 const old=store.get('fd_pesanan');if(old&&old.kode)return bayar(old);
 const reg=store.get('fd_tamu')||{};
 M.innerHTML='<div class="mbox" role="dialog" aria-modal="true"><div class="step"><span class="on">1. Data pemesan</span><span>2. Pembayaran</span><span>3. Konfirmasi</span></div><h3>Pesan Buku Guru Daring</h3><p>Buku guru (PDF) dikirim ke WhatsApp atau e-mail Anda setelah pembayaran '+rp(HARGA)+' diperiksa penulis.</p>'+
 '<div class="fld">Nama lengkap<input id="o-n" autocomplete="name" maxlength="100"></div><div class="fld">Asal sekolah<input id="o-s" autocomplete="organization" maxlength="150" placeholder="Contoh: SMP Negeri 1 Kebonpedes"></div>'+
 '<div class="fld">E-mail<input id="o-e" type="email" autocomplete="email" maxlength="120"></div><div class="fld">Nomor WhatsApp<input id="o-w" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08…"></div>'+
 '<label class="chk"><input type="checkbox" id="o-c"> Saya memesan untuk keperluan mengajar dan tidak akan menggandakan, membagikan, atau menjual berkas buku guru ini tanpa izin penulis.</label><div class="err" id="o-x"></div>'+
 '<div class="mact"><button class="btn o" id="o-b">Batal</button><button class="btn" id="o-ok">Lanjut ke pembayaran</button></div></div>';
 M.hidden=false;const g=id=>document.getElementById(id);if(reg.nama)g('o-n').value=reg.nama;if(reg.sekolah)g('o-s').value=reg.sekolah;if(reg.email)g('o-e').value=reg.email;g('o-n').focus();
 g('o-b').onclick=()=>{M.hidden=true;};M.onclick=e=>{if(e.target===M)M.hidden=true;};
 g('o-ok').onclick=()=>{const n=g('o-n').value.trim(),s=g('o-s').value.trim(),em=g('o-e').value.trim(),w=g('o-w').value.replace(/[^0-9+]/g,''),x=g('o-x');
  if(n.length<2){x.textContent='Nama belum diisi.';return;}if(s.length<2){x.textContent='Asal sekolah belum diisi.';return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){x.textContent='Alamat e-mail belum benar.';return;}
  if(!/^(\+?62|0)8[0-9]{7,12}$/.test(w)){x.textContent='Nomor WhatsApp belum benar (contoh: 081234567890).';return;}
  if(!g('o-c').checked){x.textContent='Centang pernyataan terlebih dahulu.';return;}
  const d=new Date(),p=v=>String(v).padStart(2,'0'),kode='BG-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  const o={kode,nama:n,sekolah:s,email:em,wa:w,harga:HARGA};store.set('fd_pesanan',o);send(Object.assign({jenis:'pesanan'},o));bayar(o);};
}
function bayar(o){
 const pesanWA='Assalamu\'alaikum. Saya sudah mentransfer '+rp(HARGA)+' (QRIS/DANA) untuk Buku Guru Fisika Dasar.\nKode pesanan: '+o.kode+'\nNama: '+o.nama+'\nAsal sekolah: '+o.sekolah+'\nE-mail: '+o.email+'\nBukti transfer saya lampirkan.';
 M.innerHTML='<div class="mbox" role="dialog" aria-modal="true"><div class="step"><span>1. Data pemesan</span><span class="on">2. Pembayaran</span><span class="on">3. Konfirmasi</span></div><h3>Pembayaran</h3><p>Kode pesanan Anda: <span class="kode">'+o.kode+'</span></p>'+
 '<div class="qris"><img src="'+QRIS+'qris.png" alt="QRIS Alwihasanesia Education" width="200" height="200"><div><b>Bayar dengan QRIS</b><p>Pindai dengan aplikasi apa pun yang berlogo QRIS: DANA, GoPay, OVO, ShopeePay, LinkAja, atau m-banking. Masukkan nominal <b>'+rp(HARGA)+'</b>.</p><p class="small">Membuka di HP? Simpan gambarnya, lalu pilih <i>unggah dari galeri</i> di menu pindai aplikasi Anda.</p><a class="btn o sm" href="'+QRIS+'QRIS-Alwihasanesia.jpg" download>Simpan gambar QRIS</a><div class="small" style="margin-top:6px">a.n. Alwihasanesia Education · NMID ID1026659711539</div></div></div>'+
 '<p class="atau">atau transfer langsung ke DANA</p>'+
 '<div class="pay"><div class="r"><span>Nomor DANA</span><b>0858 6281 4767</b><button class="btn o sm" id="p-n">Salin</button></div><div class="r"><span>Jumlah</span><b>'+rp(HARGA)+'</b><button class="btn o sm" id="p-j">Salin</button></div></div>'+
 '<ol style="margin:0 0 12px;padding-left:20px;font-size:14.5px"><li>Pindai QRIS di atas, atau buka DANA, pilih <b>Kirim</b>, lalu masukkan nomor di atas.</li><li>Bayar tepat <b>'+rp(HARGA)+'</b>. Tulis kode pesanan di catatan bila ada kolomnya.</li><li>Simpan tangkapan layar bukti transfer.</li><li>Tekan tombol hijau di bawah untuk mengirim bukti melalui WhatsApp.</li></ol>'+
 '<p>Buku guru dikirim dalam bentuk PDF ke WhatsApp atau e-mail <b>'+o.email+'</b> setelah pembayaran diperiksa penulis.</p>'+
 '<div class="mact"><button class="btn o" id="p-x">Pesanan baru</button><button class="btn o" id="p-t">Tutup</button><a class="btn wa" id="p-wa" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent(pesanWA)+'">Kirim bukti via WhatsApp</a></div></div>';
 M.hidden=false;const g=id=>document.getElementById(id);
 g('p-n').onclick=()=>salin(g('p-n'),DANA);g('p-j').onclick=()=>salin(g('p-j'),String(HARGA));
 g('p-t').onclick=()=>{M.hidden=true;};M.onclick=e=>{if(e.target===M)M.hidden=true;};
 g('p-x').onclick=()=>{try{localStorage.removeItem('fd_pesanan');}catch(e){}pesan();};
}
document.querySelectorAll('[data-order]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();pesan();}));
// statistik
const S=document.getElementById('stat');
if(S){
 if(!EP){S.innerHTML='<p class="note">Statistik akan tampil setelah pencatatan diaktifkan.</p>';return;}
 fetch(EP+'?statistik=1').then(r=>r.json()).then(d=>{
  const nama={'/':'Beranda','/masukan.html':'Masukan','/statistik.html':'Statistik'};for(let i=1;i<=12;i++){const k='/bab-'+String(i).padStart(2,'0')+'/';nama[k]='Bab '+i;nama[k+'baca']='Baca Bab '+i;}
  const f=n=>Number(n).toLocaleString('id-ID');
  let h='<div class="kpi"><div><b>'+f(d.total)+'</b><span>kunjungan halaman</span></div><div><b>'+f(d.hariIni)+'</b><span>kunjungan hari ini</span></div><div><b>'+f(d.unduhan)+'</b><span>unduhan materi</span></div><div><b>'+f(d.sekolah)+'</b><span>sekolah pengunduh</span></div></div>';
  const hp=Object.entries(d.perHalaman).filter(([k])=>nama[k]).sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...hp.map(x=>x[1]));
  h+='<div class="chart"><h3>Kunjungan per halaman</h3><div class="bars">'+hp.map(([k,v])=>'<div class="row"><span>'+nama[k]+'</span><div class="tr"><div class="fl" style="width:'+(v/mx*100)+'%"></div></div><b>'+f(v)+'</b></div>').join('')+'</div></div>';
  const pad=x=>String(x).padStart(2,'0');const days=[];for(let i=29;i>=0;i--){const t=new Date(Date.now()-i*864e5);days.push(t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate()));}
  const vals=days.map(x=>d.perHari[x]||0),m2=Math.max(1,...vals),W=700,H=150,bw=W/30;
  let svg='<svg viewBox="0 0 '+W+' '+(H+24)+'" width="100%" role="img" aria-label="Kunjungan 30 hari terakhir">';
  vals.forEach((v,i)=>{const bh=v/m2*H;svg+='<rect x="'+(i*bw+2)+'" y="'+(H-bh)+'" width="'+(bw-4)+'" height="'+bh+'" rx="3" fill="#1552a3"><title>'+days[i]+': '+v+'</title></rect>';});
  [0,10,20,29].forEach(i=>{svg+='<text x="'+(i===0?2:i===29?W-2:i*bw+bw/2)+'" y="'+(H+18)+'" font-size="12" text-anchor="'+(i===0?'start':i===29?'end':'middle')+'" fill="#5a6a86">'+days[i].slice(5).split('-').reverse().join('/')+'</text>';});
  svg+='</svg>';
  h+='<div class="chart"><h3>Kunjungan 30 hari terakhir</h3>'+svg+'</div><p class="note">'+f(d.masukan)+' masukan diterima. Data diperbarui '+new Date(d.diperbarui).toLocaleString('id-ID')+'. Statistik hanya menampilkan jumlah; nama dan e-mail pengunjung tidak ditampilkan.</p>';
  S.innerHTML=h;}).catch(()=>{S.innerHTML='<p class="note">Statistik belum dapat dimuat. Coba lagi nanti.</p>';});
}
})();

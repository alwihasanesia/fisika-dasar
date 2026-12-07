
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id===b.dataset.p));});
document.querySelectorAll('[data-load]').forEach(btn=>btn.onclick=()=>{const f=btn.closest('.frame');f.innerHTML='<iframe src="'+btn.dataset.load+'" allow="fullscreen" allowfullscreen title="'+btn.dataset.t+'"></iframe>';});
document.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{const f=document.getElementById(b.dataset.fs);const i=f.querySelector('iframe');if(!i){f.querySelector('[data-load]')?.click();}const el=f.querySelector('iframe')||f;(el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el);});

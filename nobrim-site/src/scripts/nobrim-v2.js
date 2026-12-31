
// Nobrim v2: interacoes progressivas. Nenhum texto novo: elementos
// reutilizam titulos ja existentes na pagina (clonados do DOM).
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

function init() {
  if (document.body.dataset.v2) return;
  document.body.dataset.v2 = '1';
  progress(); header(); heroCanvas(); heroReveal(); marquee(); tabs(); diagram(); reveal(); spotlight(); parallax();
}
document.addEventListener('astro:page-load', init);
if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);

function progress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  const on = () => { const h = document.documentElement; const max = h.scrollHeight - h.clientHeight; bar.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`; };
  addEventListener('scroll', on, { passive: true }); on();
}
function header() {
  const el = document.querySelector('.site-header'); if (!el) return;
  const on = () => el.classList.toggle('is-condensed', scrollY > 40);
  addEventListener('scroll', on, { passive: true }); on();
}
function heroCanvas() {
  const hero = document.querySelector('.hero-section'); if (!hero) return;
  const cv = document.createElement('canvas'); cv.className = 'hero-canvas'; cv.setAttribute('aria-hidden','true');
  hero.prepend(cv);
  const ctx = cv.getContext('2d'); let w, h, pts = [], mouse = { x: -999, y: -999 }, raf;
  const N = innerWidth < 768 ? 34 : 78;
  function size() {
    const r = hero.getBoundingClientRect(); w = cv.width = r.width; h = cv.height = r.height;
    pts = Array.from({length:N}, () => ({ x: Math.random()*w, y: Math.random()*h, vx:(Math.random()-.5)*.35, vy:(Math.random()-.5)*.35, r: Math.random()*1.8+.7 }));
  }
  function draw() {
    ctx.clearRect(0,0,w,h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x<0||p.x>w) p.vx*=-1; if (p.y<0||p.y>h) p.vy*=-1;
      const dm = Math.hypot(p.x-mouse.x, p.y-mouse.y);
      if (dm < 150) { p.x += (p.x-mouse.x)/dm*.7; p.y += (p.y-mouse.y)/dm*.7; }
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fillStyle='rgba(255,138,61,.85)'; ctx.fill();
    }
    for (let i=0;i<pts.length;i++) for (let j=i+1;j<pts.length;j++) {
      const a=pts[i], b=pts[j], d=Math.hypot(a.x-b.x,a.y-b.y);
      if (d<130) { ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.strokeStyle=`rgba(140,180,240,${(1-d/130)*.34})`; ctx.lineWidth=1; ctx.stroke(); }
    }
    if (!reduced) raf = requestAnimationFrame(draw);
  }
  size(); draw();
  addEventListener('resize', () => { cancelAnimationFrame(raf); size(); draw(); });
  if (fine && !reduced) hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect(); mouse.x = e.clientX-r.left; mouse.y = e.clientY-r.top;
    hero.style.setProperty('--mx', mouse.x+'px'); hero.style.setProperty('--my', mouse.y+'px');
  });
}
function heroReveal() {
  document.querySelectorAll('.hero-section h1, .intro h1, .intro-hero h1, .content-hero h1, .page-hero h1').forEach(h1 => {
    if (h1.dataset.split) return; h1.dataset.split='1';
    const text = h1.textContent.trim(); h1.setAttribute('aria-label', text);
    setTimeout(()=>h1.classList.add('words-done'),1500);
    h1.innerHTML = text.split(/\s+/).map((wd,i)=>`<span class="wline" aria-hidden="true"><span style="--d:${i*40}ms">${wd}</span></span>`).join(' ');
  });
}
function serviceCards(){ return [...document.querySelectorAll('.services-section .services-grid .card')]; }
function marquee() {
  const hero = document.querySelector('.hero-section'); const cards = serviceCards();
  if (!hero || !cards.length || document.querySelector('.svc-marquee')) return;
  const titles = cards.map(c => c.querySelector('h3')?.textContent.trim()).filter(Boolean);
  const wrap = document.createElement('div'); wrap.className='svc-marquee'; wrap.setAttribute('aria-hidden','true');
  const track = document.createElement('div'); track.className='svc-marquee-track';
  for (let k=0;k<2;k++) { const seq=document.createElement('div'); seq.className='svc-marquee-seq';
    titles.forEach(t=>{ const s=document.createElement('span'); s.textContent=t; const d=document.createElement('i'); seq.append(s,d); });
    track.append(seq); }
  wrap.append(track); hero.after(wrap);
}
function tabs() {
  const grid = document.querySelector('.services-section .services-grid'); if (!grid || grid.dataset.tabs) return;
  const cards = serviceCards(); if (cards.length < 2) return; grid.dataset.tabs='1';
  const wrap = document.createElement('div'); wrap.className='svc-explorer';
  grid.before(wrap);
  const btns = cards.map((card,i) => {
    const title = card.querySelector('h3')?.textContent.trim() || '';
    const b = document.createElement('button'); b.type='button'; b.className='svc-tab'; b.id=`svc-tab-${i}`;
    b.setAttribute('role','tab'); b.setAttribute('aria-controls',`svc-panel-${i}`); b.setAttribute('aria-selected', i===0?'true':'false'); b.setAttribute('aria-expanded', i===0?'true':'false');
    b.tabIndex = i===0?0:-1; b.style.gridRow = String(i+1);
    b.innerHTML = `<span class="svc-tab-num">${String(i+1).padStart(2,'0')}</span><span class="svc-tab-title"></span><span class="svc-tab-arrow" aria-hidden="true"></span>`;
    b.querySelector('.svc-tab-title').textContent = title;
    card.id = `svc-panel-${i}`; card.setAttribute('role','tabpanel'); card.setAttribute('aria-labelledby', b.id);
    card.classList.add('svc-panel'); if (i>0) card.hidden = true;
    wrap.append(b, card); return b;
  });
  grid.remove();
  function select(i, focus=false) {
    btns.forEach((b,j)=>{ b.setAttribute('aria-selected', j===i?'true':'false'); b.setAttribute('aria-expanded', j===i?'true':'false'); b.tabIndex = j===i?0:-1; cards[j].hidden = j!==i; if(j===i){cards[j].classList.remove('svc-panel-in'); void cards[j].offsetWidth; cards[j].classList.add('svc-panel-in');} });
    if (focus) btns[i].focus();
  }
  btns.forEach((b,i)=>{
    b.addEventListener('click', ()=>select(i));
    b.addEventListener('mouseenter', ()=>{ if (fine && innerWidth>860) select(i); });
    b.addEventListener('keydown', e=>{
      const last = btns.length-1; let n=null;
      if (e.key==='ArrowDown'||e.key==='ArrowRight') n = i===last?0:i+1;
      if (e.key==='ArrowUp'||e.key==='ArrowLeft') n = i===0?last:i-1;
      if (e.key==='Home') n=0; if (e.key==='End') n=last;
      if (n!==null){ e.preventDefault(); select(n,true); }
    });
  });
}
function diagram() {
  const sec = document.querySelector('.services-section'); if (!sec || document.querySelector('.process-diagram')) return;
  const labels = ['PDCA','5W2H','Ishikawa','ISO 9001','BPF'];
  const d = document.createElement('div'); d.className='process-diagram'; d.setAttribute('aria-hidden','true');
  const nodes = labels.map((t,i)=>{ const x=90+i*205; return `<g class="pd-node" style="--d:${i*220}ms"><circle cx="${x}" cy="70" r="34"/><circle class="pd-core" cx="${x}" cy="70" r="5"/><text x="${x}" y="128" text-anchor="middle">${t}</text></g>`; }).join('');
  d.innerHTML = `<svg viewBox="0 0 1000 150" preserveAspectRatio="xMidYMid meet"><path class="pd-line" d="M90 70 H910"/><path class="pd-flow" d="M90 70 H910"/>${nodes}</svg>`;
  sec.querySelector('.container')?.append(d);
  new IntersectionObserver((es,o)=>es.forEach(e=>{ if(e.isIntersecting){ d.classList.add('inview'); o.disconnect(); }}),{threshold:.2}).observe(d); setTimeout(()=>d.classList.add('inview'),3500);
}
function reveal() {
  const els = document.querySelectorAll('main section, main .card:not(.svc-panel), .cta-section .container');
  els.forEach(el=>el.classList.add('reveal'));
  if (reduced) { els.forEach(el=>el.classList.add('inview')); return; }
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('inview'); io.unobserve(e.target);} }),{threshold:.12});
  els.forEach(el=>io.observe(el));
}
function spotlight() {
  if (!fine || reduced) return;
  document.querySelectorAll('.card').forEach(card=>{
    card.addEventListener('pointermove', e=>{
      const r=card.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      card.style.setProperty('--sx', x+'px'); card.style.setProperty('--sy', y+'px');
      card.style.transform = `perspective(900px) rotateX(${((y/r.height)-.5)*-4}deg) rotateY(${((x/r.width)-.5)*5}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', ()=>{ card.style.transform=''; });
  });
}
function parallax() {
  const img = document.querySelector('.hero-image-wrapper'); if (!img || reduced) return;
  const mq = matchMedia('(min-width: 861px)');
  const on=()=>{ if (!mq.matches) { img.style.transform=''; return; } const y=Math.min(scrollY,700); img.style.transform=`translateY(${y*.06}px)`; };
  addEventListener('scroll', on, {passive:true}); mq.addEventListener?.('change', on); on();
}

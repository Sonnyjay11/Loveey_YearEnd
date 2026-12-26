(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const counter = document.getElementById('counter');
  const progress = document.getElementById('progress');
  const dots = document.getElementById('dots');
  let current = 0;
  slides.forEach((_,i)=>{const d=document.createElement('i');d.className='dot'+(i===0?' active':'');dots.appendChild(d)});
  const dotEls=[...dots.children];
  function show(index){
    current=Math.max(0,Math.min(slides.length-1,index));
    slides.forEach((s,i)=>{s.classList.toggle('active',i===current)});
    dotEls.forEach((d,i)=>d.classList.toggle('active',i===current));
    counter.textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
    progress.style.width=((current+1)/slides.length*100)+'%';
    prev.disabled=current===0;
    next.textContent=current===slides.length-1?'Back to start ↺':'Next →';
    window.scrollTo({top:0,behavior:'smooth'});
  }
  prev.addEventListener('click',()=>show(current-1));
  next.addEventListener('click',()=>show(current===slides.length-1?0:current+1));
  document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)});
  let startX=0;
  document.addEventListener('touchstart',e=>{startX=e.changedTouches[0].screenX},{passive:true});
  document.addEventListener('touchend',e=>{const dx=e.changedTouches[0].screenX-startX;if(Math.abs(dx)>65)show(current+(dx<0?1:-1))},{passive:true});
  document.querySelectorAll('.photo img').forEach(img=>{
    const box=img.parentElement;
    img.addEventListener('load',()=>box.classList.add('has-image','loaded'));
    img.addEventListener('error',()=>{img.style.display='none';});
    if(img.complete&&img.naturalWidth)box.classList.add('has-image','loaded');
  });
  const target=new Date('2027-01-01T00:00:00+08:00').getTime();
  function tick(){
    let diff=Math.max(0,target-Date.now());
    const vals=[Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60];
    ['days','hours','minutes','seconds'].forEach((id,i)=>document.getElementById(id).textContent=String(vals[i]).padStart(2,'0'));
    if(diff===0)document.getElementById('countdown').innerHTML='<div class="timebox" style="min-width:190px"><b>Happy 2027!</b><small>Our next chapter starts</small></div>';
  }
  tick();setInterval(tick,1000);
  const audio=document.getElementById('song'),musicBtn=document.getElementById('musicBtn');
  const musicLabel=document.getElementById('musicLabel'),musicIcon=document.getElementById('musicIcon');
  function updateMusic(){const playing=!audio.paused;musicBtn.classList.toggle('playing',playing);musicLabel.textContent=playing?'Now playing':'Play our song';musicIcon.textContent=playing?'♫':'♪'}
  async function play(){try{await audio.play();updateMusic()}catch(e){musicLabel.textContent='Tap to play';}}
  musicBtn.addEventListener('click',()=>{if(audio.paused)play();else{audio.pause();updateMusic()}});
  // Try autoplay; most mobile browsers require the first tap before sound can begin.
  play();
  document.addEventListener('pointerdown',function firstTap(){if(audio.paused)play();document.removeEventListener('pointerdown',firstTap)},{once:true});
  audio.addEventListener('play',updateMusic);audio.addEventListener('pause',updateMusic);
  show(0);
})();


// Interactive chapter browser.
const chapterBtn = document.getElementById('chaptersBtn');
const chapterOverlay = document.getElementById('chaptersOverlay');
const chapterGrid = document.getElementById('chapterGrid');
const photoOverlay = document.getElementById('photoOverlay');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxFallback = document.getElementById('lightboxFallback');
const photoTitle = document.getElementById('photoTitle');
const photoCaption = document.getElementById('photoCaption');

function openOverlay(el){el.classList.add('open');el.setAttribute('aria-hidden','false');}
function closeOverlay(el){el.classList.remove('open');el.setAttribute('aria-hidden','true');}
const chapterNames = slides.map((slide,i)=>{
  const heading=slide.querySelector('h1,h2');
  const eyebrow=slide.querySelector('.eyebrow');
  return {i,title:heading?heading.innerText.replace(/\n/g,' '):(eyebrow?eyebrow.innerText:'Memory '+(i+1)),label:eyebrow?eyebrow.innerText:'Memory'};
});
chapterNames.forEach(item=>{
  const b=document.createElement('button');
  b.className='chapter-link';
  b.innerHTML='<small>'+String(item.i+1).padStart(2,'0')+' · '+item.label+'</small>'+item.title;
  b.addEventListener('click',()=>{show(item.i);closeOverlay(chapterOverlay);});
  chapterGrid.appendChild(b);
});
chapterBtn.addEventListener('click',()=>openOverlay(chapterOverlay));
document.getElementById('topBtn').addEventListener('click',()=>show(0));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeOverlay(document.getElementById(b.dataset.close))));
[chapterOverlay,photoOverlay].forEach(overlay=>overlay.addEventListener('click',e=>{if(e.target===overlay)closeOverlay(overlay)}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeOverlay(chapterOverlay);closeOverlay(photoOverlay)}});

// Every photo can be tapped to view it larger. Empty slots show a gentle placeholder.
document.querySelectorAll('.photo').forEach((frame,index)=>{
  frame.addEventListener('click',()=>{
    const img=frame.querySelector('img');
    const slide=frame.closest('.slide');
    const heading=slide?.querySelector('h1,h2');
    const eyebrow=slide?.querySelector('.eyebrow');
    photoTitle.textContent=heading?heading.innerText.replace(/\n/g,' '):(eyebrow?eyebrow.innerText:'A memory');
    photoCaption.textContent=frame.querySelector('.empty')?.textContent || 'A little memory worth keeping.';
    if(img && img.getAttribute('src') && img.style.display!=='none' && img.naturalWidth>0){
      lightboxImage.src=img.src;lightboxImage.style.display='block';lightboxFallback.style.display='none';
    }else{
      lightboxImage.removeAttribute('src');lightboxImage.style.display='none';lightboxFallback.style.display='block';
    }
    openOverlay(photoOverlay);
  });
});

// The progress dots are also direct navigation controls.
dotEls.forEach((dot,i)=>{dot.setAttribute('role','button');dot.setAttribute('tabindex','0');dot.setAttribute('aria-label','Go to page '+(i+1));dot.addEventListener('click',()=>show(i));dot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i)}})});

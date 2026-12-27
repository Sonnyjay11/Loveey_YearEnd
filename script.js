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
    slides.forEach((s,i)=>s.classList.toggle('active',i===current));
    dotEls.forEach((d,i)=>d.classList.toggle('active',i===current));
    counter.textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
    progress.style.width=((current+1)/slides.length*100)+'%';
    prev.disabled=current===0;
    next.textContent=current===slides.length-1?'End':'Next →';
    next.disabled=current===slides.length-1;
    window.scrollTo({top:0,behavior:'smooth'});
  }
  window.goToMemory=show;
  window.memorySlides=slides;
  prev.addEventListener('click',()=>show(current-1));
  next.addEventListener('click',()=>{if(current<slides.length-1)show(current+1)});
  document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)});
  let startX=0;
  let touchTarget=null;
  document.addEventListener('touchstart',e=>{touchTarget=e.target;startX=e.changedTouches[0].screenX},{passive:true});
  document.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].screenX-startX;
    const interactive=touchTarget?.closest('button,a,input,textarea,select,.overlay,.fireworks-stage,.photo');
    if(!interactive&&Math.abs(dx)>75)show(current+(dx<0?1:-1));
    touchTarget=null;
  },{passive:true});

  document.querySelectorAll('.photo img').forEach(img=>{
    const box=img.parentElement;
    const markLoaded=()=>{
      img.classList.add('loaded');
      box.classList.add('has-image','loaded');
      img.removeAttribute('aria-hidden');
    };
    img.addEventListener('load',markLoaded);
    img.addEventListener('error',()=>{
      img.style.display='none';
      box.classList.remove('has-image','loaded');
    });
    if(img.complete && img.naturalWidth>0) markLoaded();
    else if(!img.complete) img.decoding='async';
  });

  const target=new Date('2027-01-01T00:00:00+08:00').getTime();
  function tick(){
    const diff=Math.max(0,target-Date.now());
    const vals=[Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60];
    ['days','hours','minutes','seconds'].forEach((id,i)=>{const el=document.getElementById(id);if(el)el.textContent=String(vals[i]).padStart(2,'0')});
    if(diff===0){const cd=document.getElementById('countdown');if(cd)cd.innerHTML='<div class="timebox" style="min-width:190px"><b>Happy 2027!</b><small>Our next year starts</small></div>'}
  }
  tick();setInterval(tick,1000);

  const audio=document.getElementById('song'),musicBtn=document.getElementById('musicBtn');
  const musicLabel=document.getElementById('musicLabel'),musicIcon=document.getElementById('musicIcon');
  function updateMusic(){const playing=!audio.paused;musicBtn.classList.toggle('playing',playing);musicLabel.textContent=playing?'Now playing':'Play our song';musicIcon.textContent=playing?'♫':'♪'}
  async function play(){try{await audio.play();updateMusic()}catch(e){musicLabel.textContent='Tap to play'}}
  musicBtn.addEventListener('click',()=>{if(audio.paused)play();else{audio.pause();updateMusic()}});
  play();
  document.addEventListener('pointerdown',function firstTap(){if(audio.paused)play();document.removeEventListener('pointerdown',firstTap)},{once:true});
  audio.addEventListener('play',updateMusic);audio.addEventListener('pause',updateMusic);

  // Top-right three-line menu opens a personal memory index.
  const menuToggle=document.getElementById('menuToggle');
  const memoriesOverlay=document.getElementById('memoriesOverlay');
  const memoryGrid=document.getElementById('memoryGrid');
  const photoOverlay=document.getElementById('photoOverlay');
  const lightboxImage=document.getElementById('lightboxImage');
  const lightboxFallback=document.getElementById('lightboxFallback');
  const photoTitle=document.getElementById('photoTitle');
  const photoCaption=document.getElementById('lightboxCaption');
  function openOverlay(el){el.classList.add('open');el.setAttribute('aria-hidden','false')}
  function closeOverlay(el){el.classList.remove('open');el.setAttribute('aria-hidden','true')}
  const memories=slides.map((slide,i)=>{
    const heading=slide.querySelector('h1,h2');
    const eyebrow=slide.querySelector('.eyebrow');
    const title=heading?heading.innerText.replace(/\n/g,' '):(eyebrow?eyebrow.innerText:'Memory '+(i+1));
    const label=eyebrow?eyebrow.innerText:'Our memories';
    return {i,title,label};
  });
  memories.forEach(item=>{
    const b=document.createElement('button');
    b.className='memory-link';
    const small=document.createElement('small');
    small.textContent=String(item.i+1).padStart(2,'0')+' · '+item.label;
    b.appendChild(small);
    b.appendChild(document.createTextNode(item.title));
    b.addEventListener('click',()=>{show(item.i);closeOverlay(memoriesOverlay);menuToggle.setAttribute('aria-expanded','false')});
    memoryGrid.appendChild(b);
  });
  menuToggle.addEventListener('click',()=>{
    const isOpen=memoriesOverlay.classList.contains('open');
    if(isOpen){closeOverlay(memoriesOverlay);menuToggle.setAttribute('aria-expanded','false')}
    else{openOverlay(memoriesOverlay);menuToggle.setAttribute('aria-expanded','true')}
  });
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>{
    const target=document.getElementById(b.dataset.close);closeOverlay(target);
    if(target===memoriesOverlay)menuToggle.setAttribute('aria-expanded','false');
  }));
  [memoriesOverlay,photoOverlay].forEach(overlay=>overlay.addEventListener('click',e=>{if(e.target===overlay){closeOverlay(overlay);menuToggle.setAttribute('aria-expanded','false')}}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeOverlay(memoriesOverlay);closeOverlay(photoOverlay);menuToggle.setAttribute('aria-expanded','false')}});
  dotEls.forEach((dot,i)=>{dot.setAttribute('role','button');dot.setAttribute('tabindex','0');dot.setAttribute('aria-label','Go to page '+(i+1));dot.addEventListener('click',()=>show(i));dot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i)}})});

  // Tap any uploaded photo to see it larger.
  document.querySelectorAll('.photo').forEach(frame=>{
    frame.addEventListener('click',()=>{
      const img=frame.querySelector('img'),slide=frame.closest('.slide');
      const heading=slide?.querySelector('h1,h2'),eyebrow=slide?.querySelector('.eyebrow');
      photoTitle.textContent=heading?heading.innerText.replace(/\n/g,' '):(eyebrow?eyebrow.innerText:'A memory');
      photoCaption.textContent=frame.querySelector('.empty')?.textContent||'A memory worth keeping.';
      if(img&&img.getAttribute('src')&&img.style.display!=='none'&&img.naturalWidth>0){
        lightboxImage.src=img.src;lightboxImage.style.display='block';lightboxFallback.style.display='none';
      }else{lightboxImage.removeAttribute('src');lightboxImage.style.display='none';lightboxFallback.style.display='block'}
      openOverlay(photoOverlay);
    });
  });

  // Envelope opening reveals the letter; the first letter is the bridge into the memories.
  function connectEnvelope(buttonId,letterId,hintId,continueId){
    const envelope=document.getElementById(buttonId),letter=document.getElementById(letterId),hint=document.getElementById(hintId);
    if(!envelope||!letter)return;
    envelope.addEventListener('click',()=>{
      envelope.classList.add('opened');
      envelope.setAttribute('aria-expanded','true');
      if(hint)hint.textContent='Your letter is ready ❤️';
      window.setTimeout(()=>{letter.classList.add('revealed');letter.setAttribute('aria-hidden','false');letter.scrollIntoView({behavior:'smooth',block:'nearest'})},520);
    });
    const cont=document.getElementById(continueId);
    if(cont)cont.addEventListener('click',()=>show(current+1));
  }
  connectEnvelope('introEnvelope','introLetter','introHint','continueFromLetter');
  connectEnvelope('yearEnvelope','yearLetter','yearHint',null);

  // Interactive fireworks canvas. Touch/click launches a new burst; gentle auto-bursts keep it alive.
  document.querySelectorAll('.fireworks-canvas').forEach(canvas=>{
    const ctx=canvas.getContext('2d');
    let w=0,h=0,particles=[],rockets=[],lastAuto=0,raf=0;
    const palette=['#f6d7a8','#e9a0a0','#c7c99b','#f4eee0','#d8b5d0','#a8c6c0'];
    function resize(){
      const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
      w=Math.max(1,rect.width);h=Math.max(1,rect.height);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function burst(x,y){
      const color=palette[Math.floor(Math.random()*palette.length)];
      const count=42+Math.floor(Math.random()*24);
      for(let i=0;i<count;i++){
        const a=Math.PI*2*i/count+(Math.random()-.5)*.12,s=1.1+Math.random()*3.1;
        particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:48+Math.random()*30,max:78,size:.8+Math.random()*1.7,color});
      }
    }
    function launch(){
      rockets.push({x:w*(.18+Math.random()*.64),y:h+8,targetY:h*(.18+Math.random()*.48),speed:3.5+Math.random()*2.1});
    }
    function frame(t){
      ctx.fillStyle='rgba(18,20,20,.22)';ctx.fillRect(0,0,w,h);
      if(t-lastAuto>1700){launch();lastAuto=t}
      rockets=rockets.filter(r=>{
        r.y-=r.speed;
        ctx.beginPath();ctx.arc(r.x,r.y,2,0,Math.PI*2);ctx.fillStyle='#f3d8b4';ctx.fill();
        if(r.y<=r.targetY){burst(r.x,r.y);return false}return true;
      });
      particles=particles.filter(p=>{
        p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.vx*=.992;p.vy*=.992;p.life--;
        ctx.globalAlpha=Math.max(0,p.life/p.max);
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();
        ctx.globalAlpha=1;return p.life>0;
      });
      raf=requestAnimationFrame(frame);
    }
    function launchAt(e){
      const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left),y=(e.clientY-rect.top);
      burst(Math.max(0,Math.min(w,x)),Math.max(0,Math.min(h,y)));
    }
    canvas.addEventListener('pointerdown',launchAt);
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
    // Keep animation efficient when the slide is not visible.
    const stage=canvas.closest('.slide');
    const visibility=new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting){if(!raf)raf=requestAnimationFrame(frame)}
      else{cancelAnimationFrame(raf);raf=0}
    });
    visibility.observe(stage);
  });

  show(0);
})();
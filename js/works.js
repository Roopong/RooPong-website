(()=>{
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const filters=[...document.querySelectorAll('.filters button')];
 const cards=[...document.querySelectorAll('.features a')];
 filters.forEach((button,index)=>button.onclick=()=>{
   filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   let visible=0;
   cards.forEach(card=>{
     const finished=['case-01.html','haydn.html'].includes(card.getAttribute('href'));
     card.hidden=!!index && finished!==(index===1);
     card.classList.toggle('offset',!card.hidden && ++visible%2===0);
     if(!card.hidden && motion()) card.animate([{opacity:.35,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,delay:visible*32,fill:'backwards'});
   });
   document.querySelector('.features').classList.add('filtered');
 });
 const film=document.querySelector('.film');
 if(!film)return;
 const thumbs=lightboxTriggers.map((trigger,i)=>{
   const b=document.createElement('button');
   b.setAttribute('aria-label','跳到第 '+(i+1)+' 張');
   const image=new Image();
   image.alt='';
   image.loading='lazy';
   image.src=trigger.querySelector('img').src;
   b.append(image);
   b.onclick=()=>showLightboxImage(i);
   film.append(b);
   return b;
 });
 lightbox.addEventListener('photochange',()=>{
   lightboxMetaStep.textContent=(lightboxIndex+1)+' / '+thumbs.length;
   thumbs.forEach((b,i)=>b.setAttribute('aria-current',String(i===lightboxIndex)));
   const active=thumbs[lightboxIndex];
   film.scrollTo({left:active.offsetLeft-(film.clientWidth-active.offsetWidth)/2,behavior:motion()?'smooth':'instant'});
   if(film.contains(document.activeElement))active.focus({preventScroll:true});
   if(motion())lightboxImage.animate([{opacity:.35,transform:'scale(.985)'},{opacity:1,transform:'none'}],230);
 });
})();

// Hit-test the contained photo, excluding the surrounding letterbox.
(()=>{
 const image=document.querySelector('.lightbox-image');
 if(!image)return;
 let press=null;
 function side(e){
   const box=image.getBoundingClientRect();
   if(!image.naturalWidth)return 0;
   const scale=Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight);
   const width=image.naturalWidth*scale,height=image.naturalHeight*scale;
   const x=e.clientX-box.left-(box.width-width)/2;
   const y=e.clientY-box.top-(box.height-height)/2;
   if(x<0||x>width||y<0||y>height)return 0;
   const edge=Math.min(width*.35,Math.max(44,width*.2));
   return x<edge?-1:x>width-edge?1:0;
 }
 const cancel=()=>{press=null};
 const blocked=()=>isLightboxZoomed()||isRecentlyPinchingLightbox()||isPinchingLightbox;
 lightbox.addEventListener('pointerdown',e=>{
   cancel();
   if(e.target!==image||!e.isPrimary||e.button!==0||blocked())return;
   press={x:e.clientX,y:e.clientY,time:performance.now(),direction:side(e)};
 },true);
 lightbox.addEventListener('pointermove',e=>{
   if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>9)cancel();
   if(e.target===image&&e.pointerType==='mouse'){
     const direction=blocked()?0:side(e);
     image.style.cursor=direction<0?'w-resize':direction?'e-resize':'auto';
   }
 });
 for(const event of ['pointercancel','photochange','close','gesturestart','contextmenu','dragstart'])
   lightbox.addEventListener(event,cancel);
 lightbox.addEventListener('touchstart',e=>{if(e.touches.length>1)cancel()},{passive:true});
 // A swipe emits photochange before the compatibility click, cancelling the tap.
 image.addEventListener('click',e=>{
   const tap=press;
   cancel();
   if(!tap?.direction||blocked()||performance.now()-tap.time>650||
      Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>9||side(e)!==tap.direction)return;
   showLightboxImage(lightboxIndex+tap.direction);
 });
})();

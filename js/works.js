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

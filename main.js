const video=document.querySelector('.hero video');
if(video){
 const btn=document.querySelector('.motion'),en=document.documentElement.lang==='en',reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:700px)');
 function label(){btn.textContent=video.paused?(en?'Play clip':'Avvia clip'):'Pausa';if(en&&!video.paused)btn.textContent='Pause'}
 function prepare(){video.pause();video.src=mobile.matches?'/assets/hero-mobile.mp4':'/assets/hero.mp4';video.poster=mobile.matches?'/assets/hero-mobile.webp':'/assets/hero.webp';if(!reduce.matches)video.play().catch(label);label()}
 video.addEventListener('play',label);video.addEventListener('pause',label);btn.onclick=()=>video.paused?video.play().catch(label):video.pause();mobile.addEventListener('change',prepare);reduce.addEventListener('change',prepare);prepare()
}
for(const button of document.querySelectorAll('.player button'))button.onclick=()=>{
 const box=button.parentElement,iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+box.dataset.id+'?autoplay=1&playsinline=1';iframe.title=box.dataset.title;iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;box.replaceChildren(iframe);iframe.focus()
};

const video=document.querySelector('.hero video');
if(video){
 const btn=document.querySelector('.motion'),en=document.documentElement.lang==='en',reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function label(){btn.textContent=video.paused?(en?'Play clip':'Avvia clip'):'Pausa';if(en&&!video.paused)btn.textContent='Pause'}
 function prepare(){video.pause();if(!reduce.matches)video.play().catch(label);label()}
 video.addEventListener('play',label);video.addEventListener('pause',label);btn.onclick=()=>video.paused?video.play().catch(label):video.pause();reduce.addEventListener('change',prepare);prepare()
}
for (const button of document.querySelectorAll('.player button')) {
  const box = button.parentElement;
  const action = document.documentElement.lang === 'en' ? 'Play' : 'Riproduci';
  button.textContent = action;
  button.setAttribute('aria-label', action + ' ' + box.dataset.title);
  button.onclick = () => {
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.id + '?autoplay=1&playsinline=1';
    iframe.title = box.dataset.title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    box.replaceChildren(iframe);
    iframe.focus();
  };
}

const filmDialog = document.querySelector('#film-dialog');
if (filmDialog && typeof filmDialog.showModal === 'function') {
  const filmLink = document.querySelector('.hero .play');
  const film = filmDialog.querySelector('video');
  let resumeCover = false;

  filmLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    resumeCover = !video.paused;
    video.pause();
    filmDialog.showModal();
    if (!film.src) film.src = filmLink.href;
    film.currentTime = 0;
    film.play().catch(() => {});
  });

  filmDialog.addEventListener('close', () => {
    film.pause();
    filmLink.focus({preventScroll: true});
    if (resumeCover && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.play().catch(() => {});
    }
  });
}

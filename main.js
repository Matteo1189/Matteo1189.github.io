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

document.querySelectorAll('.whale').forEach(figure => {
  const film = figure.querySelector('video');
  const study = figure.querySelector('img');
  const caption = figure.querySelector('[aria-live]');
  const choices = figure.querySelectorAll('[data-choice]');
  function playScene() {
    film.currentTime = 0;
    film.play().catch(() => {});
  }
  choices.forEach(button => button.addEventListener('click', () => {
    const scene = button.dataset.choice;
    figure.dataset.scene = scene;
    caption.textContent = caption.dataset[scene];
    choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    study.setAttribute('aria-hidden', String(scene !== 'study'));
    film.setAttribute('aria-hidden', String(scene !== 'final'));
    if (scene === 'final') playScene();
    else film.pause();
  }));
  figure.querySelector('.whale-switch').hidden = false;
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) film.pause();
  }, {threshold:[0,.5]}).observe(film);
});

const emailContact = document.querySelector('#contatti .links a[href^="mailto:"]');
if (emailContact) {
  const en = document.documentElement.lang === 'en';
  const address = emailContact.getAttribute('href').slice(7);
  const form = document.createElement('form');
  form.id = 'contact-message';
  form.className = 'wrap contact-message';
  form.hidden = true;
  form.method = 'post';
  form.innerHTML = `
    <p>${en ? 'To' : 'Destinatario'} · <strong></strong></p>
    <label>${en ? 'Your email' : 'La tua email'} <input name="email" type="email" autocomplete="email" required></label>
    <label>${en ? 'Message' : 'Messaggio'} <textarea name="message" rows="5" required></textarea></label>
    <p>${en ? 'Sent via Formspree.' : 'Invio tramite Formspree.'} <a href="${en ? '/en/privacy/' : '/privacy/'}">Privacy</a></p>
    <button type="submit">${en ? 'Send message' : 'Invia messaggio'}</button>
    <p role="status" aria-live="polite"></p>`;
  form.querySelector('strong').textContent = address;
  form.action = 'https://formspree.io/f/mvkrkrja';
  emailContact.closest('.wrap').after(form);
  emailContact.setAttribute('aria-controls', form.id);
  emailContact.setAttribute('aria-expanded', 'false');
  emailContact.addEventListener('click', event => {
    event.preventDefault();
    form.hidden = !form.hidden;
    emailContact.setAttribute('aria-expanded', String(!form.hidden));
    if (!form.hidden) form.elements.email.focus();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const send = form.querySelector('button');
    if (send.disabled) return;
    send.disabled = true;
    const status = form.querySelector('[role="status"]');
    status.textContent = en ? 'Sending…' : 'Invio in corso…';
    try {
      const data = new FormData(form);
      const reference = crypto.randomUUID().slice(0, 8).toUpperCase();
      data.set('subject', `Portfolio · ${form.elements.email.value.trim()} · ${reference}`);
      const response = await fetch(form.action, {
        method: 'POST', headers: {Accept: 'application/json'}, body: data
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      status.textContent = en ? 'Message sent. Thank you!' : 'Messaggio inviato. Grazie!';
    } catch {
      status.textContent = en ? 'Could not confirm delivery. Your message is still here.' :
        'Invio non confermato. Il tuo messaggio è ancora qui.';
    } finally {
      send.disabled = false;
    }
  });
}

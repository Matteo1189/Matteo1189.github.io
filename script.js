'use strict';

const translations = {
  it: {
    skip: 'Vai ai progetti', nav: 'Menu', language: 'Lingua', navWork: 'Lavori',
    navAbout: 'Chi sono', navContact: 'Contatti', intro: 'Dalle riprese reali ai mondi generati con l’AI.',
    explore: 'Esplora i progetti', contact: 'Contattami', works: 'Lavori selezionati',
    prev: 'Progetto precedente', next: 'Progetto successivo', filters: 'Filtri progetti',
    gallery: 'Galleria progetti', all: 'Tutti i progetti', ai: 'Produzione AI', live: 'Riprese reali',
    hybrid: 'Produzione ibrida', advertising: 'Pubblicità', social: 'Social media', events: 'Eventi',
    story: 'Storytelling', brand: 'Contenuti di brand', play: 'Guarda il video',
    details: 'Scopri il progetto', close: 'Chiudi', previewUnavailable: 'Apri il portfolio su un sito web per riprodurre questo video qui.',
    playerError: 'Il video non è disponibile in questo momento.',
    noProjects: 'Nessun progetto per questo filtro.', loadError: 'Non è stato possibile caricare i progetti. Riprova aggiornando la pagina.',
    contribution: 'Il mio contributo', tools: 'Modelli e strumenti', skill1: 'Direzione creativa e storytelling',
    skill2: 'Riprese e montaggio', skill3: 'Produzione video con AI',
    pitch: 'Parliamo del tuo\nprossimo video.', pitchBody: 'Per colloqui, collaborazioni e progetti video.',
    mailApp: 'App di posta', copyEmail: 'Copia indirizzo', copiedEmail: 'Indirizzo copiato.',
    manualEmail: 'Puoi selezionare e copiare l’indirizzo qui sopra.',
    top: 'Torna in alto', email: 'Scrivimi via email', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', phone: 'Scrivimi su WhatsApp al numero'
  },
  en: {
    skip: 'Skip to projects', nav: 'Menu', language: 'Language', navWork: 'Work',
    navAbout: 'About', navContact: 'Contact', intro: 'From live-action footage to worlds built with AI.',
    explore: 'Explore projects', contact: 'Get in touch', works: 'Selected work',
    prev: 'Previous project', next: 'Next project', filters: 'Project filters',
    gallery: 'Project gallery', all: 'All projects', ai: 'AI Production', live: 'Live Action',
    hybrid: 'Hybrid Production', advertising: 'Advertising', social: 'Social media', events: 'Events',
    story: 'Storytelling', brand: 'Brand content', play: 'Watch video',
    details: 'Explore the project', close: 'Close', previewUnavailable: 'Open the hosted portfolio to play this video here.',
    playerError: 'This video is currently unavailable.',
    noProjects: 'No projects match this filter.', loadError: 'Projects could not be loaded. Please refresh the page.',
    contribution: 'My contribution', tools: 'Models and tools', skill1: 'Creative direction and storytelling',
    skill2: 'Shooting and editing', skill3: 'AI video production',
    pitch: 'Let’s talk about your\nnext video.', pitchBody: 'For interviews, collaborations and video projects.',
    mailApp: 'Email app', copyEmail: 'Copy address', copiedEmail: 'Email address copied.',
    manualEmail: 'You can select and copy the address above.',
    top: 'Back to top', email: 'Email me', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', phone: 'Message me on WhatsApp at'
  }
};

const $ = selector => document.querySelector(selector);
const gallery = $('#gallery');
const dialog = $('#dialog');
const dialogBody = $('#dialog-body');
const embeddedContent = document.getElementById('offline-content');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let lang = 'it';
try { if (localStorage.getItem('portfolio-language') === 'en') lang = 'en'; } catch {}
let data;
let loadFailed = false;
let filter = 'all';
let active = 0;
let cards = [];
let dialogOpener;
let currentPreview;
let drag;
let suppressClick = false;
const t = key => translations[lang][key] || key;

function element(tag, className = '', content = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}

function safeUrl(value, protocols = ['http:', 'https:']) {
  if (!value) return null;
  try {
    const url = new URL(value, document.baseURI);
    return protocols.includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function imageUrl(value) {
  return typeof value === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value)
    ? new URL(value) : safeUrl(value);
}

function youtubeId(url) {
  if (!url) return '';
  const domain = url.hostname.replace(/^(www\.|m\.)/, '');
  const [, route, id] = url.pathname.split('/');
  const candidate = domain === 'youtu.be' ? route :
    ['youtube.com', 'youtube-nocookie.com'].includes(domain) ?
      (route === 'watch' ? url.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(route) ? id : '') : '';
  return /^[\w-]{11}$/.test(candidate || '') ? candidate : '';
}

function externalLink(href, label, style = 'secondary') {
  const link = element('a', 'button ' + style, label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function showProject(project, mode, opener) {
  dialogOpener = opener;
  $('#dialog-title').textContent = project.title;
  dialogBody.replaceChildren();

  const url = safeUrl(project.video?.url);
  const id = youtubeId(url);
  if (mode === 'video' && url) {
    const vertical = project.video.ratio === '9:16' ? ' vertical' : '';
    if (id && embeddedContent) {
      const poster = element('div', 'player video-poster' + vertical);
      const cover = imageUrl(project.cover);
      if (cover) {
        const image = element('img');
        image.src = cover.href;
        image.alt = '';
        image.addEventListener('error', () => image.remove(), { once: true });
        poster.append(image);
      }
      dialogBody.append(poster, element('p', 'player-notice', t('previewUnavailable')));
    } else if (id) {
      const frame = element('iframe', 'player' + vertical);
      frame.title = project.title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&hl=' + lang;
      dialogBody.append(frame);
    } else if (project.video.type === 'mp4' || /\.(mp4|webm|ogv)$/i.test(url.pathname)) {
      const video = element('video', 'player' + vertical);
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.autoplay = true;
      video.addEventListener('error', () => video.after(element('p', '', t('playerError'))), { once: true });
      video.src = url.href;
      dialogBody.append(video);
    } else {
      dialogBody.append(element('p', 'player-notice', t('playerError')));
    }
  } else {
    dialogBody.append(element('p', '', project.description?.[lang] || ''));
    for (const [heading, value] of [['contribution', project.role?.[lang]], ['tools', project.tools]]) {
      if (!value) continue;
      const paragraph = element('p');
      paragraph.append(element('strong', '', t(heading)), document.createElement('br'), value);
      dialogBody.append(paragraph);
    }
    if (url) {
      const play = element('button', 'button primary', t('play'));
      play.type = 'button';
      play.addEventListener('click', () => showProject(project, 'video', opener));
      dialogBody.append(play);
    }
  }
  stopPreview();
  if (!dialog.open) dialog.showModal();
  else $('.close').focus();
}

$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  dialogBody.replaceChildren();
  dialogOpener?.focus({ preventScroll: true });
});

function stopPreview() {
  currentPreview?.remove();
  currentPreview = null;
}

function makeCard(project, index) {
  const card = element('article', 'card');
  const cover = element('div', 'cover');
  const image = imageUrl(project.cover);
  if (image) {
    const img = element('img');
    img.src = image.href;
    img.loading = index === 0 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.alt = '';
    img.draggable = false;
    img.addEventListener('error', () => img.remove(), { once: true });
    cover.append(img);
  }
  const preview = safeUrl(project.preview);
  if (preview) {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || reducedMotion.matches || drag || dialog.open) return;
      stopPreview();
      const video = element('video');
      currentPreview = video;
      video.src = preview.href;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('aria-hidden', 'true');
      cover.append(video);
      video.play().catch(() => { if (currentPreview === video) stopPreview(); });
    });
    card.addEventListener('pointerleave', stopPreview);
  }
  const copy = element('div', 'card-copy');
  const categories = [project.production, ...(project.tags || [])].filter(Boolean).map(t);
  if (categories.length) copy.append(element('p', 'eyebrow', categories.join(' / ')));
  copy.append(element('h3', '', project.title), element('p', '', project.short?.[lang] || ''));
  const actions = element('div', 'actions');
  for (const [label, mode, style] of [['play', 'video', 'primary'], ['details', 'details', 'secondary']]) {
    if (mode === 'video' && !safeUrl(project.video?.url)) continue;
    const button = element('button', 'button ' + style, t(label));
    button.type = 'button';
    button.setAttribute('aria-label', t(label) + ' — ' + project.title);
    button.addEventListener('click', () => showProject(project, mode, button));
    actions.append(button);
  }
  copy.append(actions);
  card.append(cover, copy);
  return card;
}

function updatePosition() {
  cards.forEach((card, index) => card.classList.toggle('active', index === active));
  $('#position').textContent = cards.length ? (active + 1) + ' / ' + cards.length : '';
  $('#prev').disabled = active <= 0;
  $('#next').disabled = active >= cards.length - 1;
}

function cardOffset(card) {
  return card.offsetLeft - cards[0].offsetLeft;
}

function goTo(index, smooth = true) {
  if (!cards.length) return;
  active = Math.max(0, Math.min(index, cards.length - 1));
  updatePosition();
  gallery.scrollTo({ left: cardOffset(cards[active]), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant' });
}

function syncScroll() {
  if (!cards.length) return;
  active = cards.reduce((nearest, card, index) =>
    Math.abs(cardOffset(card) - gallery.scrollLeft) < Math.abs(cardOffset(cards[nearest]) - gallery.scrollLeft) ? index : nearest, 0);
  updatePosition();
}

gallery.addEventListener('scroll', syncScroll, { passive: true });
$('#prev').addEventListener('click', () => goTo(active - 1));
$('#next').addEventListener('click', () => goTo(active + 1));
gallery.addEventListener('keydown', event => {
  if (event.target !== gallery) return;
  const destinations = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: cards.length - 1 };
  if (!(event.key in destinations)) return;
  event.preventDefault();
  goTo(destinations[event.key]);
});

gallery.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button, a')) return;
  drag = { id: event.pointerId, x: event.clientX, left: gallery.scrollLeft, moved: false };
});
gallery.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const delta = event.clientX - drag.x;
  if (!drag.moved && Math.abs(delta) < 7) return;
  if (!drag.moved) {
    drag.moved = true;
    gallery.setPointerCapture(event.pointerId);
    gallery.classList.add('dragging');
    stopPreview();
  }
  gallery.scrollLeft = drag.left - delta;
});
function endDrag(event) {
  if (!drag || drag.id !== event.pointerId) return;
  const moved = drag.moved;
  if (moved) syncScroll();
  drag = null;
  if (!moved) return;
  gallery.classList.remove('dragging');
  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 0);
  goTo(active);
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
gallery.addEventListener('click', event => {
  if (suppressClick) { event.preventDefault(); event.stopPropagation(); }
}, true);

function availableProjects() {
  return (data?.projects || []).filter(project => project.visible !== false).sort((a, b) => a.order - b.order);
}

function renderGallery(index = 0) {
  stopPreview();
  const projects = availableProjects().filter(project => filter === 'all' || project.production === filter);
  cards = projects.map(makeCard);
  gallery.replaceChildren(...cards);
  const status = $('#status');
  status.textContent = t(loadFailed ? 'loadError' : 'noProjects');
  status.hidden = Boolean(cards.length) || (!data && !loadFailed);
  gallery.hidden = !cards.length;
  active = 0;
  if (cards.length) goTo(index, false);
  else updatePosition();
}

function renderFilters() {
  const filters = $('#filters');
  const buttons = ['all', 'ai', 'live', 'hybrid'].map(key => {
    const button = element('button', '', t(key));
    button.type = 'button';
    button.setAttribute('aria-pressed', String(filter === key));
    button.addEventListener('click', () => {
      filter = key;
      for (const sibling of filters.children) sibling.setAttribute('aria-pressed', String(sibling === button));
      renderGallery();
    });
    return button;
  });
  filters.replaceChildren(...buttons);
}

function renderProfile() {
  if (!data) return;
  document.querySelectorAll('[data-name]').forEach(node => { node.textContent = data.name; });
  const [first, ...surname] = data.name.trim().split(/\s+/);
  const title = $('.hero h1');
  if (title.getAttribute('aria-label') !== data.name) {
    title.replaceChildren(element('span', '', first), element('span', '', surname.join(' ')));
    title.setAttribute('aria-label', data.name);
  }
  $('[data-role]').textContent = data.role;
  const biography = (data.bio?.[lang] || '').trim();
  $('#bio').replaceChildren(...biography.split(/\r?\n\s*\r?\n/).filter(Boolean)
    .map(paragraph => element('p', '', paragraph)));
  const portrait = safeUrl(data.portrait);
  if (portrait) {
    const img = $('#portrait');
    img.src = portrait.href;
    img.alt = data.name;
    img.hidden = false;
    img.onerror = () => { img.hidden = true; };
  }
  const hero = $('.hero-image');
  const featured = availableProjects().find(project => project.featured && project.cover);
  const cover = imageUrl(featured?.cover);
  if (cover) {
    hero.style.setProperty('--hero-cover', 'url(' + JSON.stringify(cover.href) + ')');
    hero.classList.add('has-cover');
  }
  const credit = $('.hero-credit');
  credit.hidden = !cover;
  credit.textContent = cover ? (lang === 'it' ? 'In apertura: ' : 'Opening image: ') + featured.title : '';
  const contacts = data.contacts || {};
  const links = $('#contact-links');
  links.replaceChildren();
  if (contacts.email && /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(contacts.email)) {
    const email = contacts.email;
    const recipient = encodeURIComponent(email);
    const options = element('details', 'email-options');
    const trigger = element('summary', 'button primary', email);
    trigger.setAttribute('aria-label', t('email') + ': ' + email);
    const panel = element('div', 'email-panel');
    const choices = element('div', 'actions');
    const app = element('a', 'button secondary', t('mailApp'));
    app.href = 'mailto:' + recipient.replace('%40', '@');
    const copy = element('button', 'button secondary', t('copyEmail'));
    copy.type = 'button';
    const address = element('p', 'email-address', email);
    const status = element('div', 'email-status');
    status.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = t('copiedEmail');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        status.textContent = t('manualEmail');
      }
    });
    choices.append(
      externalLink('https://mail.google.com/mail/?view=cm&fs=1&to=' + recipient, 'Gmail'),
      externalLink('https://outlook.live.com/mail/0/deeplink/compose?to=' + recipient, 'Outlook'),
      app,
      copy
    );
    panel.append(address, choices, status);
    options.append(trigger, panel);
    links.append(options);
  }
  if (/^\+?[\d\s()-]+$/.test(contacts.phone || '') && /\d/.test(contacts.phone)) {
    const number = contacts.phone.replace(/\D/g, '');
    const phone = externalLink('https://wa.me/' + number, contacts.phone);
    phone.setAttribute('aria-label', t('phone') + ' ' + contacts.phone);
    links.append(phone);
  }
  const whatsapp = /^\+?[\d\s()-]+$/.test(contacts.whatsapp || '')
    ? 'https://wa.me/' + contacts.whatsapp.replace(/\D/g, '') : contacts.whatsapp;
  for (const [key, value] of [['whatsapp', whatsapp], ['linkedin', contacts.linkedin]]) {
    const url = safeUrl(value);
    if (url) links.append(externalLink(url.href, t(key), links.children.length ? 'secondary' : 'primary'));
  }
}

function localize() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(node => { node.textContent = t(node.dataset.t); });
  document.querySelectorAll('[data-label]').forEach(node => node.setAttribute('aria-label', t(node.dataset.label)));
  document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
  renderFilters();
  renderGallery(active);
  renderProfile();
}

document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => {
  if (lang === button.dataset.lang) return;
  lang = button.dataset.lang;
  try { localStorage.setItem('portfolio-language', lang); } catch {}
  localize();
}));

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add('entered');
      reveal.unobserve(entry.target);
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(section => reveal.observe(section));
}

if (matchMedia('(pointer: fine)').matches) {
  const hero = $('.hero');
  hero.addEventListener('pointermove', event => {
    if (reducedMotion.matches) return;
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', ((event.clientX - rect.left) / rect.width - .5) * 18 + 'px');
    hero.style.setProperty('--my', ((event.clientY - rect.top) / rect.height - .5) * 12 + 'px');
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--mx');
    hero.style.removeProperty('--my');
  });
}

localize();
const loadContent = embeddedContent
  ? Promise.resolve().then(() => JSON.parse(embeddedContent.textContent))
  : fetch('content.json').then(response => {
      if (!response.ok) throw new Error('Content unavailable');
      return response.json();
    });
loadContent
  .then(content => { data = content; localize(); })
  .catch(() => { loadFailed = true; renderGallery(); });

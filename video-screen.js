(() => {
  const player = document.querySelector('.player');
  if (!player) return;
  const en = document.documentElement.lang === 'en';
  const stage = document.createElement('div');
  stage.className = 'video-stage';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.hidden = true;
  player.before(stage);
  stage.append(player, toggle);

  function render(expanded) {
    stage.classList.toggle('expanded', expanded);
    document.documentElement.classList.toggle('video-expanded', expanded);
    toggle.textContent = expanded
      ? (en ? 'Exit full screen' : 'Esci da schermo intero')
      : (en ? 'Full screen' : 'Schermo intero');
  }
  render(false);
  // Keep the YouTube iframe mounted so playback continues across transitions.
  const observer = new MutationObserver(() => {
    if (!player.querySelector('iframe')) return;
    toggle.hidden = false;
    observer.disconnect();
  });
  observer.observe(player, { childList: true });

  toggle.addEventListener('click', async () => {
    if (document.fullscreenElement === stage) {
      await document.exitFullscreen();
    } else if (stage.classList.contains('expanded')) {
      render(false);
    } else {
      render(true);
      if (stage.requestFullscreen && document.fullscreenEnabled) {
        try {
          await stage.requestFullscreen();
        } catch {
          // The viewport layout also works when native fullscreen is denied.
        }
      }
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) render(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.fullscreenElement) render(false);
  });
})();

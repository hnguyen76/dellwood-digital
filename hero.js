(() => {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  const scenes = hero.querySelector('.home-hero-scenes');
  const templates = [...scenes.querySelectorAll('template')];
  const controls = hero.querySelector('.home-hero-controls');
  const choices = [...controls.querySelectorAll('.home-hero-scene')];
  const playback = controls.querySelector('.home-hero-playback');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frames = [Promise.resolve(scenes.querySelector('.is-current'))];
  let activeIndex = 0;
  let nextIndex = 1;
  let selection = 0;
  let timer;
  let playing = !reducedMotion.matches;

  function loadFrame(index) {
    if (!frames[index]) {
      const frame = document.importNode(templates[index - 1].content.firstElementChild, true);
      scenes.append(frame);
      frames[index] = frame.decode().then(() => frame, () => {
        frame.remove();
        frames[index] = undefined;
        return null;
      });
    }
    return frames[index];
  }

  function scheduleRotation() {
    clearTimeout(timer);
    if (playing && !document.hidden) {
      timer = setTimeout(() => showScene(nextIndex), 6500);
    }
  }

  async function showScene(index) {
    const request = ++selection;
    nextIndex = (index + 1) % choices.length;
    const frame = await loadFrame(index);
    if (request !== selection) return;
    if (frame && index !== activeIndex) {
      scenes.querySelector('.is-current').classList.remove('is-current');
      frame.classList.add('is-current');
      choices[activeIndex].setAttribute('aria-pressed', 'false');
      choices[index].setAttribute('aria-pressed', 'true');
      activeIndex = index;
    }
    scheduleRotation();
  }

  function updatePlayback() {
    hero.classList.toggle('is-paused', !playing || document.hidden);
    playback.hidden = reducedMotion.matches;
    playback.textContent = playing ? 'Pause' : 'Play';
    playback.setAttribute('aria-label', playing ? 'Pause background animation' : 'Play background animation');
    scheduleRotation();
  }

  choices.forEach((button, index) => button.addEventListener('click', () => {
    playing = false;
    updatePlayback();
    showScene(index);
  }));

  playback.addEventListener('click', () => {
    playing = !playing;
    if (!playing) selection++;
    updatePlayback();
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      playing = false;
      selection++;
    }
    updatePlayback();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) selection++;
    updatePlayback();
  });

  controls.hidden = false;
  hero.classList.add('has-slideshow');
  updatePlayback();
})();

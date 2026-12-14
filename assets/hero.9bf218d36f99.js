(() => {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  const scenes = hero.querySelector('.home-hero-scenes');
  const templates = [...scenes.querySelectorAll('template')];
  const controls = hero.querySelector('.home-hero-controls');
  const choices = [...controls.querySelectorAll('.home-hero-scene')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frames = [Promise.resolve(scenes.querySelector('.is-current'))];
  let activeIndex = 0;
  let nextIndex = 1;
  let rotation = 0;
  let selectedByVisitor = false;
  let timer;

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
    const canAnimate = !selectedByVisitor && !reducedMotion.matches && !document.hidden;
    hero.classList.toggle('is-paused', !canAnimate);
    if (canAnimate) {
      timer = setTimeout(() => showScene(nextIndex), 6500);
    }
  }

  async function showScene(index) {
    const request = ++rotation;
    nextIndex = (index + 1) % choices.length;
    const frame = await loadFrame(index);
    if (request !== rotation) return;
    if (frame && index !== activeIndex) {
      scenes.querySelector('.is-current').classList.remove('is-current');
      frame.classList.add('is-current');
      choices[activeIndex].setAttribute('aria-pressed', 'false');
      choices[index].setAttribute('aria-pressed', 'true');
      activeIndex = index;
    }
    scheduleRotation();
  }

  function refreshMotion() {
    if (!selectedByVisitor) rotation++;
    scheduleRotation();
  }

  choices.forEach((button, index) => button.addEventListener('click', () => {
    selectedByVisitor = true;
    scheduleRotation();
    showScene(index);
  }));

  reducedMotion.addEventListener('change', refreshMotion);
  document.addEventListener('visibilitychange', refreshMotion);
  controls.hidden = false;
  hero.classList.add('has-slideshow');
  scheduleRotation();
})();

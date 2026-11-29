(() => {
  const cards = [...document.querySelectorAll('#project-catalog [data-category]')];
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const search = document.querySelector('#project-search');
  const empty = document.querySelector('#project-empty');
  let category = 'All';
  const indexed = cards.map(card => ({card, text: (card.textContent + ' ' + (card.dataset.keywords || '')).toLowerCase()}));

  function update() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    indexed.forEach(({card, text}) => {
      card.hidden = (category !== 'All' && card.dataset.category !== category)
        || !words.every(word => text.includes(word));
      if (!card.hidden) count++;
    });
    document.querySelector('#project-count').textContent = `${count} of ${cards.length} projects shown`;
    empty.hidden = count !== 0;
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    update();
  }));
  search.addEventListener('input', update);
  document.querySelector('#project-reset').addEventListener('click', () => {
    search.value = '';
    category = 'All';
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === 'All')));
    update();
    search.focus();
  });
  update();
})();

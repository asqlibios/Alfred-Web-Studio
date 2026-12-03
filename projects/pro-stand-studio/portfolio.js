(() => {
  const filters = [...document.querySelectorAll('[data-portfolio-filter]')];
  const cards = [...document.querySelectorAll('[data-project-category]')];
  filters.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.portfolioFilter;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    cards.forEach(card => { card.hidden = category !== 'الكل' && card.dataset.projectCategory !== category; });
  }));
  const views = [...document.querySelectorAll('[data-project-view]')];
  const panels = [...document.querySelectorAll('[data-project-panel]')];
  const comparison = document.querySelector('[data-compare-mount]');
  const compareButton = views.find(button => button.dataset.projectView === 'compare');

  function loadComparison() {
    if (!comparison || comparison.dataset.loading) return;
    comparison.dataset.loading = '1';
    comparison.setAttribute('aria-busy', 'true');
    const script = document.createElement('script');
    script.src = 'vendor/creative-components.js';
    script.onload = () => comparison.removeAttribute('aria-busy');
    script.onerror = () => {
      comparison.removeAttribute('aria-busy');
      if (compareButton.getAttribute('aria-pressed') === 'true') {
        const design = views.find(button => button.dataset.projectView === 'design');
        design.click();
        design.focus();
      }
      compareButton.hidden = true;
    };
    document.head.append(script);
  }
  if (compareButton && comparison) {
    compareButton.hidden = false;
    compareButton.addEventListener('pointerenter', loadComparison, {once:true});
  }
  views.forEach(button => button.addEventListener('click', () => {
    views.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    panels.forEach(panel => { panel.hidden = panel.dataset.projectPanel !== button.dataset.projectView; });
    if (button === compareButton) loadComparison();
  }));

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.download || !/(?:^|\/)(?:project-[a-z-]+|portfolio)\.html$/.test(link.getAttribute('href'))) return;
    event.preventDefault();
    const transition = document.querySelector('main').animate([{opacity:1},{opacity:.13}],{duration:145,fill:'forwards',easing:'ease-in'});
    transition.finished.then(() => location.assign(link.href), () => location.assign(link.href));
  });
})();


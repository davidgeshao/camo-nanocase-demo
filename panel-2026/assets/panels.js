/* Reusable, nested tabs. No script leaves all articles and exchanges readable. */
(() => {
  const root = document.querySelector('.event');
  const header = document.querySelector('.site-header');
  const bar = root.querySelector('.event-switch');
  const lists = [...root.querySelectorAll('[role=tablist]')];
  const tabsOf = list => [...list.querySelectorAll('[role=tab]')];
  const panelFor = tab => document.getElementById(tab.getAttribute('aria-controls'));
  const tabFor = panel => document.getElementById(panel.getAttribute('aria-labelledby'));
  const isTopic = panel => panel.classList.contains('exchange');
  const stacked = matchMedia('(max-width:700px)');
  const sideBySide = matchMedia('(min-width:961px)');
  function measure() {
    root.style.setProperty('--head', header.offsetHeight + 'px');
    root.style.setProperty('--switch', (getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0) + 'px');
    root.querySelectorAll('.topics').forEach(list => list.setAttribute('aria-orientation', (stacked.matches || sideBySide.matches) ? 'vertical' : 'horizontal'));
  }
  function select(tab) {
    tabsOf(tab.closest('[role=tablist]')).forEach(candidate => {
      const active = candidate === tab;
      candidate.tabIndex = active ? 0 : -1;
      candidate.setAttribute('aria-selected', String(active));
      panelFor(candidate).hidden = !active;
    });
  }
  function bringIntoView(panel) {
    const anchor = isTopic(panel) && !sideBySide.matches ? panel.closest('article').querySelector('.continuation') : panel;
    anchor.scrollIntoView({block:'start',behavior:'instant'});
  }
  function change(tab) {
    const panel = panelFor(tab);
    const offset = header.offsetHeight + bar.offsetHeight;
    const belowOpening = !isTopic(panel) && bar.getBoundingClientRect().top <= header.offsetHeight + 1;
    select(tab);
    if (location.hash !== '#' + panel.id) history.pushState({}, '', '#' + panel.id);
    if (belowOpening || (isTopic(panel) && (sideBySide.matches || tab.getBoundingClientRect().top < offset))) bringIntoView(panel);
  }
  function restore() {
    const id = location.hash.slice(1);
    const panel = document.getElementById(id);
    if (!id) {
      for (const list of lists) select(tabsOf(list)[0]);
      return;
    }
    if (!panel || !root.contains(panel) || panel.getAttribute('role')!=='tabpanel') return;
    const article = panel.closest('article');
    select(tabFor(article));
    select(tabFor(panel));
    requestAnimationFrame(() => {
      if(isTopic(panel)) bringIntoView(panel);
      else window.scrollTo(0,0);
    });
  }
  for (const list of lists) {
    const tabs = tabsOf(list);
    select(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    tabs.forEach((tab,index) => {
      tab.addEventListener('click', () => change(tab));
      tab.addEventListener('keydown', event => {
        const positions = {ArrowRight:1,ArrowLeft:-1};
        if (list.getAttribute('aria-orientation')==='vertical') Object.assign(positions,{ArrowDown:1,ArrowUp:-1});
        let next;
        if(event.key==='Home') next=0;
        else if(event.key==='End') next=tabs.length-1;
        else if(Object.hasOwn(positions,event.key)) next=(index+tabs.length+positions[event.key]) % tabs.length;
        else return;
        event.preventDefault();
        tabs[next].focus({preventScroll:true});
        change(tabs[next]);
      });
    });
  }
  root.classList.add('event-ready');
  measure();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(header); observer.observe(bar);
  }
  window.addEventListener('resize', measure);
  window.addEventListener('hashchange',restore);
  if (location.hash) {
    restore();
    document.fonts.ready.then(restore);
  }
})();

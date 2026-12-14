(() => {
  const header = document.querySelector('.site-header');
  const mobileMenu = header.querySelector('.mobile-menu');
  const compact = matchMedia('(max-width: 980px)');
  const menus = [...header.querySelectorAll('.section-toggle')];
  let openMenu;

  function setMenu(button) {
    if (openMenu) {
      document.getElementById(openMenu.getAttribute('aria-controls')).hidden = true;
      openMenu.setAttribute('aria-expanded', 'false');
    }
    openMenu = button;
    if (button) {
      document.getElementById(button.getAttribute('aria-controls')).hidden = false;
      button.setAttribute('aria-expanded', 'true');
    }
  }

  function setMobileMenu(open) {
    mobileMenu.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-label', open ? 'Close main menu' : 'Open main menu');
    if (!open) setMenu();
  }

  mobileMenu.addEventListener('click', () => setMobileMenu(mobileMenu.getAttribute('aria-expanded') === 'false'));
  compact.addEventListener('change', () => setMobileMenu(false));

  for (const button of menus) {
    const group = button.closest('.nav-group');
    button.addEventListener('click', () => setMenu(openMenu === button ? undefined : button));
    group.addEventListener('pointerenter', event => {
      if (!compact.matches && event.pointerType === 'mouse') setMenu(button);
    });
    group.addEventListener('pointerleave', event => {
      if (!compact.matches && event.pointerType === 'mouse' && openMenu === button && !group.contains(document.activeElement)) {
        setMenu();
      }
    });
    group.addEventListener('focusout', event => {
      if (!compact.matches && openMenu === button && !group.contains(event.relatedTarget) && !group.matches(':hover')) {
        setMenu();
      }
    });
  }
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setMobileMenu(false);
  });
  header.addEventListener('click', event => {
    // Same-page links also need to dismiss the panel before the browser scrolls.
    if (event.target.closest('.site-navigation a')) setMobileMenu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    if (openMenu) {
      const toggle = openMenu;
      setMenu();
      toggle.focus();
    } else if (mobileMenu.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      mobileMenu.focus();
    }
  });
})();

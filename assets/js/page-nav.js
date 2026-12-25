// Faculty navigation. Keep each menu's visible and accessible states in sync.
(() => {
  const menus = [
    { button: 'navHamburger', panel: 'navLinks', expandedOn: 'panel', breakpoint: 640 },
    { button: 'sectionNavToggle', panel: 'sectionNavList', expandedOn: 'nav', breakpoint: 1400 },
  ];

  for (const menu of menus) {
    const button = document.getElementById(menu.button);
    const panel = document.getElementById(menu.panel);
    const nav = button.closest('nav');
    const container = menu.expandedOn === 'nav' ? nav : panel;

    function setOpen(open) {
      container.classList.toggle('open', open);
      button.classList.toggle('open', open);
      button.setAttribute('aria-expanded', String(open));
    }

    button.addEventListener('click', () => setOpen(!container.classList.contains('open')));
    window.matchMedia('(max-width: ' + menu.breakpoint + 'px)').addEventListener('change', () => setOpen(false));
    nav.addEventListener('focusout', event => {
      if (event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
    });
    panel.addEventListener('click', event => {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', event => {
      if (!nav.contains(event.target)) setOpen(false);
    });
    nav.addEventListener('keydown', event => {
      if (event.key === 'Escape' && container.classList.contains('open')) {
        setOpen(false);
        button.focus();
      }
    });
  }

  if (!('IntersectionObserver' in window)) return;
  const links = document.querySelectorAll('.section-nav-list a[data-section]');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        const active = link.dataset.section === entry.target.id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-110px 0px -75% 0px', threshold: 0 });
  for (const link of links) {
    const section = document.getElementById(link.dataset.section);
    if (section) observer.observe(section);
  }
})();

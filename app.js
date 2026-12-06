'use strict';

// Progressive enhancement: the HTML contains all content and the complete chart.
(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 800px)');
  const video = document.querySelector('#topo video');
  // Requested continuous playback: never pause on scroll or visibility changes.
  let motionPaused = reducedMotion.matches;
  const playVideo = () => {
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.play().catch(() => {});
  };
  video.addEventListener('canplay', playVideo);
  video.addEventListener('pause', playVideo);
  window.addEventListener('pageshow', playVideo);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) playVideo();
  });
  reducedMotion.addEventListener('change', () => { motionPaused = reducedMotion.matches; });
  playVideo();

  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const closeMenu = (returnFocus = false) => {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuButton.focus();
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    nav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('header')) closeMenu();
  });
  compact.addEventListener('change', () => closeMenu());
  menuButton.hidden = false;
  root.classList.add('nav-ready');
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      const target = document.getElementById(link.hash.slice(1));
      if (nav.contains(link)) closeMenu();
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  // Menu de Produtos: abre por clique/teclado; fecha ao escolher, ao clicar fora e com Esc.
  const dropdown = document.querySelector('[data-dropdown]');
  if (dropdown) {
    const dropdownToggle = dropdown.querySelector('[data-dropdown-toggle]');
    const setDropdown = open => {
      dropdown.classList.toggle('is-open', open);
      dropdownToggle.setAttribute('aria-expanded', String(open));
    };
    dropdownToggle.addEventListener('click', () => {
      setDropdown(dropdownToggle.getAttribute('aria-expanded') !== 'true');
    });
    dropdown.querySelectorAll('[data-dropdown-menu] a').forEach(link => {
      link.addEventListener('click', () => { setDropdown(false); closeMenu(); });
    });
    document.addEventListener('click', event => {
      if (!dropdown.contains(event.target)) setDropdown(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dropdown.classList.contains('is-open')) {
        setDropdown(false);
        dropdownToggle.focus();
      }
    });
  }

  const tablist = document.querySelector('[data-tabs]');
  const tabs = Array.from(tablist.querySelectorAll('[data-tab]'));
  const panels = Array.from(document.querySelectorAll('[data-panel]'));
  const selectTab = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  };
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Frentes de atuação');
  tabs.forEach((tab, index) => {
    tab.id = `tab-${index}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `panel-${index}`);
    panels[index].id = `panel-${index}`;
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); selectTab(next, true); }
    });
  });
  selectTab(0);
  tablist.hidden = false;

  const chartButtons = Array.from(document.querySelectorAll('[data-serie-btn]'));
  const series = ['both', 'hoje', 'direcao'];
  chartButtons.forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === 0));
    button.addEventListener('click', () => {
      chartButtons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
      document.querySelectorAll('[data-serie]').forEach(polygon => {
        polygon.style.display = series[index] === 'both' || polygon.dataset.serie === series[index] ? '' : 'none';
      });
    });
  });
  document.querySelector('[data-chart-controls]').hidden = false;

  const copyButton = document.querySelector('.copy-email');
  if (navigator.clipboard && window.isSecureContext) {
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      const status = document.querySelector('#copy-status');
      try {
        await navigator.clipboard.writeText('comercial@institutomindcare.com.br');
        status.textContent = 'E-mail copiado.';
      } catch {
        status.textContent = 'Não foi possível copiar automaticamente. Selecione o endereço acima para copiá-lo.';
      }
    });
  }

  // Short entrance effects never hide content before initialization.
  if ('IntersectionObserver' in window) {
    const reveals = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (!motionPaused) entry.target.classList.add('is-revealed');
      reveals.unobserve(entry.target);
    }), { threshold: 0.08 });
    document.querySelectorAll('[data-reveal]').forEach(element => reveals.observe(element));
  }
  const progress = document.querySelector('[data-progress]');
  let frame = 0;
  const updateProgress = () => {
    frame = 0;
    const height = root.scrollHeight - window.innerHeight;
    progress.style.width = `${height > 0 ? Math.min(100, window.scrollY / height * 100) : 0}%`;
  };
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
})();

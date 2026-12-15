// Dark / Light mode. Include on EVERY page, and add <button class="theme-toggle" id="themeToggle"></button>.
(function () {
  const KEY = 'fitly_theme';

  function getSaved() {
    const pageTheme = new URLSearchParams(window.location.search).get('theme');
    if (pageTheme === 'light' || pageTheme === 'dark') return pageTheme;
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function systemPref() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light';
  }

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀' : '☾';
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  // Apply immediately (script is loaded in <head>) to avoid a flash
  apply(getSaved() || systemPref());

  function bindToggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    apply(current);
    const btn = document.getElementById('themeToggle');
    if (!btn || btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', function () {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch (e) {}
      apply(next);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindToggle);
  } else {
    bindToggle();
  }
})();

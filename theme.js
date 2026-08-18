/**
 * FOCUSFLOW THEME ENGINE
 * Instant theme persistence, smooth transitions, and multi-page sync.
 */

(function () {
  const THEME_STORAGE_KEY = 'focusflow_theme';

  // Get current theme: localStorage -> system preference -> default 'light'
  function getPreferredTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      return savedTheme;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  // Apply theme immediately to <html> and <body> to prevent flash
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.body?.classList.add('dark-theme');
    } else {
      document.body?.classList.remove('dark-theme');
    }
    updateToggleButtons(theme);
  }

  // Toggle theme
  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    // Add temporary class for smooth color transition
    document.documentElement.classList.add('theme-transitioning');
    
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    applyTheme(newTheme);

    // Broadcast toast if Auth engine is available
    if (window.FocusFlowAuth && typeof window.FocusFlowAuth.showToast === 'function') {
      const modeLabel = newTheme === 'dark' ? '🌙 Dark Mode activated' : '☀️ Light Mode activated';
      window.FocusFlowAuth.showToast(modeLabel, 'success', 2000);
    }

    setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 400);
  }

  // Update icons and state of all toggle buttons on page
  function updateToggleButtons(theme) {
    const isDark = theme === 'dark';
    const toggles = document.querySelectorAll('.theme-toggle-btn');
    toggles.forEach(btn => {
      btn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
      btn.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
      const sunIcon = btn.querySelector('.sun-icon');
      const moonIcon = btn.querySelector('.moon-icon');
      if (sunIcon && moonIcon) {
        sunIcon.style.display = isDark ? 'block' : 'none';
        moonIcon.style.display = isDark ? 'none' : 'block';
      }
    });
  }

  // Create standard toggle button markup
  function createThemeToggleMarkup() {
    const isDark = (document.documentElement.getAttribute('data-theme') || getPreferredTheme()) === 'dark';
    return `
      <button type="button" class="theme-toggle-btn" aria-label="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}" title="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}">
        <span class="theme-toggle-icon-wrap">
          <!-- Sun Icon (shown in dark mode) -->
          <svg class="sun-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display: ${isDark ? 'block' : 'none'};">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
          <!-- Moon Icon (shown in light mode) -->
          <svg class="moon-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display: ${isDark ? 'none' : 'block'};">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        </span>
      </button>
    `;
  }

  // Initial execution
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  // Expose globally
  window.FocusFlowTheme = {
    getPreferredTheme,
    applyTheme,
    toggleTheme,
    createThemeToggleMarkup,
    updateToggleButtons
  };

  // Wire up event listeners once DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getPreferredTheme());

    // Delegate click for any theme toggle button
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.theme-toggle-btn');
      if (btn) {
        e.preventDefault();
        toggleTheme();
      }
    });

    // Listen for OS system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(THEME_STORAGE_KEY)) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  });
})();

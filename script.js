/**
 * FOCUSFLOW — Premium Interactive Homepage Logic
 * Features: Interactive Task Progress, Live Focus Mode & Timer,
 * Scroll Reveal Animations, Mobile Drawer Navigation, Modal Previews.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 0. Auto-redirect to dashboard if already authenticated
  if (typeof FocusFlowAuth !== 'undefined' && FocusFlowAuth.isAuthenticated()) {
    window.location.href = 'dashboard.html';
    return;
  }

  // 1. Navigation Blur & Scroll Effect
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

  // 2. Mobile Navigation Drawer Toggle
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNavOverlay = document.querySelector('.mobile-nav-overlay');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-links a');

  function toggleMobileMenu() {
    const isOpen = mobileNavOverlay?.classList.contains('open');
    if (isOpen) {
      mobileNavOverlay?.classList.remove('open');
      mobileMenuBtn?.classList.remove('active');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    } else {
      mobileNavOverlay?.classList.add('open');
      mobileMenuBtn?.classList.add('active');
      mobileMenuBtn?.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
  }

  mobileMenuBtn?.addEventListener('click', toggleMobileMenu);
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (mobileNavOverlay?.classList.contains('open')) {
        toggleMobileMenu();
      }
    });
  });

  // 3. Hero Dashboard Interactive Task Management & Progress Calculation
  const taskRows = document.querySelectorAll('.task-row');
  const progressFill = document.querySelector('.focus-progress-fill');
  const progressPercentText = document.querySelector('.focus-progress-percent');
  const tasksCountPill = document.querySelector('.tasks-count-pill');

  function updateDashboardProgress() {
    const totalTasks = taskRows.length;
    if (totalTasks === 0) return;

    const completedTasks = document.querySelectorAll('.task-row.completed').length;
    const percentage = Math.round((completedTasks / totalTasks) * 100);

    // Update DOM smoothly
    if (progressFill) {
      progressFill.style.width = `${percentage}%`;
    }
    if (progressPercentText) {
      progressPercentText.textContent = `${percentage}%`;
    }
    if (tasksCountPill) {
      tasksCountPill.textContent = `${completedTasks}/${totalTasks} completed`;
    }
  }

  taskRows.forEach(row => {
    row.addEventListener('click', (e) => {
      // Toggle task completion
      row.classList.toggle('completed');
      updateDashboardProgress();

      // Subtle haptic indicator feedback
      row.style.transform = 'scale(0.98)';
      setTimeout(() => {
        row.style.transform = '';
      }, 100);
    });
  });

  // 4. Focus Mode & Live Focus Timer
  const focusModeToggleBtn = document.querySelector('.dash-mode-toggle');
  const aiStartFocusBtn = document.querySelector('#start-focus-btn');
  const dashboardMockup = document.querySelector('.dashboard-mockup');
  const focusTimerText = document.querySelector('#focus-timer-text');
  
  let timerInterval = null;
  let focusTimeRemaining = 25 * 60; // 25 minutes pomodoro format

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function startFocusTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (focusTimeRemaining > 0) {
        focusTimeRemaining--;
        if (focusTimerText) {
          focusTimerText.textContent = formatTime(focusTimeRemaining);
        }
      } else {
        clearInterval(timerInterval);
      }
    }, 1000);
  }

  function stopFocusTimer() {
    if (timerInterval) clearInterval(timerInterval);
  }

  function toggleFocusMode() {
    const isFocusActive = dashboardMockup?.classList.contains('focus-mode-active');
    
    if (isFocusActive) {
      dashboardMockup?.classList.remove('focus-mode-active');
      if (focusModeToggleBtn) {
        focusModeToggleBtn.classList.remove('active');
        focusModeToggleBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          Focus mode
        `;
      }
      if (aiStartFocusBtn) {
        aiStartFocusBtn.textContent = 'Start focus →';
      }
      stopFocusTimer();
    } else {
      dashboardMockup?.classList.add('focus-mode-active');
      if (focusModeToggleBtn) {
        focusModeToggleBtn.classList.add('active');
        focusModeToggleBtn.innerHTML = `
          <span class="focus-timer-pill" style="display:inline-flex;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            <span id="focus-timer-text">${formatTime(focusTimeRemaining)}</span>
          </span>
          Focus Active
        `;
      }
      if (aiStartFocusBtn) {
        aiStartFocusBtn.textContent = 'Focus Active ✓';
      }
      startFocusTimer();
    }
  }

  focusModeToggleBtn?.addEventListener('click', toggleFocusMode);
  aiStartFocusBtn?.addEventListener('click', toggleFocusMode);

  // 5. Scroll Reveal Micro-Interactions (IntersectionObserver)
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback for older browsers
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // 6. Interactive Modal Preview ("Get Started")
  const openModalBtns = document.querySelectorAll('[data-open-modal]');
  const closeModalBtns = document.querySelectorAll('[data-close-modal]');
  const modalBackdrop = document.querySelector('#preview-modal');

  function openModal() {
    modalBackdrop?.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalBackdrop?.classList.remove('active');
    document.body.style.overflow = '';
  }

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop?.classList.contains('active')) {
      closeModal();
    }
  });

  // 7. Dynamic User Authentication & Navbar Profile Dropdown
  function syncAuthNavbar() {
    if (typeof FocusFlowAuth === 'undefined') return;

    const user = FocusFlowAuth.getCurrentUser();
    const navActions = document.getElementById('nav-actions-container');
    const mobileActions = document.getElementById('mobile-nav-actions');

    if (!navActions) return;

    const themeToggleHtml = window.FocusFlowTheme ? window.FocusFlowTheme.createThemeToggleMarkup() : `
      <button type="button" class="theme-toggle-btn" aria-label="Toggle Theme" title="Toggle Light/Dark Theme">
        <span class="theme-toggle-icon-wrap">
          <svg class="sun-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display: none;">
            <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
          <svg class="moon-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display: block;">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        </span>
      </button>
    `;

    if (user) {
      // Logged in: Render user avatar, theme toggle, and dropdown menu
      navActions.innerHTML = `
        ${themeToggleHtml}
        <div class="user-profile-menu">
          <button class="user-profile-btn" id="user-profile-toggle" aria-expanded="false">
            <div class="user-avatar-pill">${user.avatar || 'FF'}</div>
            <span>${user.name}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>
          <div class="user-dropdown" id="user-dropdown-menu">
            <div class="user-dropdown-header">
              <div class="user-dropdown-name">${user.name}</div>
              <div class="user-dropdown-email">${user.email}</div>
            </div>
            <div style="padding: 6px 12px; font-size: 0.78rem; color: #10B981; font-weight: 600;">
              ⚡ ${user.workspace || 'FocusFlow Workspace'}
            </div>
            <a href="#product" class="user-dropdown-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
              <span>My Workspace</span>
            </a>
            <button type="button" class="user-dropdown-item logout-item" id="logout-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
        <button class="mobile-menu-btn" aria-label="Toggle Navigation Menu" aria-expanded="false">
          <span></span>
          <span></span>
          <span></span>
        </button>
      `;

      if (mobileActions) {
        mobileActions.innerHTML = `
          <div style="padding: 12px; background: var(--bg-card); border-radius: 12px; border: 1px solid var(--border-light); text-align: center;">
            <div style="font-weight: 700; font-size: 0.95rem;">${user.name}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">${user.email}</div>
          </div>
          <button class="btn btn-secondary logout-item" id="mobile-logout-btn" style="color:#EF4444; border-color:#FCA5A5;">
            Sign Out
          </button>
        `;
      }

      // Dropdown toggle logic
      const profileToggle = document.getElementById('user-profile-toggle');
      const dropdownMenu = document.getElementById('user-dropdown-menu');

      profileToggle?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dropdownMenu?.classList.contains('active');
        dropdownMenu?.classList.toggle('active', !isOpen);
        profileToggle?.setAttribute('aria-expanded', String(!isOpen));
      });

      document.addEventListener('click', (e) => {
        if (!dropdownMenu?.contains(e.target) && !profileToggle?.contains(e.target)) {
          dropdownMenu?.classList.remove('active');
          profileToggle?.setAttribute('aria-expanded', 'false');
        }
      });

      // Logout handler
      const handleLogout = () => {
        FocusFlowAuth.clearSession();
        FocusFlowAuth.showToast('You have signed out.', 'success');
        setTimeout(() => {
          window.location.reload();
        }, 600);
      };

      document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
      document.getElementById('mobile-logout-btn')?.addEventListener('click', handleLogout);

      // Rebind mobile toggle button
      const newMobileMenuBtn = navActions.querySelector('.mobile-menu-btn');
      newMobileMenuBtn?.addEventListener('click', toggleMobileMenu);

    } else {
      // Guest state: Ensure standard buttons + theme toggle
      navActions.innerHTML = `
        ${themeToggleHtml}
        <a href="signin.html" class="btn btn-secondary" id="nav-signin-btn">Sign in</a>
        <a href="signup.html" class="btn btn-primary btn-icon-right" id="nav-signup-btn">
          <span>Get started</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </a>
        <button class="mobile-menu-btn" aria-label="Toggle Navigation Menu" aria-expanded="false">
          <span></span>
          <span></span>
          <span></span>
        </button>
      `;

      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="signup.html" class="btn btn-primary" style="text-align:center;">Get started — it's free</a>
          <a href="signin.html" class="btn btn-secondary" style="text-align:center;">Sign in</a>
        `;
      }

      // Rebind mobile toggle button
      const newMobileMenuBtn = navActions.querySelector('.mobile-menu-btn');
      newMobileMenuBtn?.addEventListener('click', toggleMobileMenu);
    }

    if (window.FocusFlowTheme) {
      window.FocusFlowTheme.updateToggleButtons(window.FocusFlowTheme.getPreferredTheme());
    }
  }

  // Check and sync session state + pending toasts
  syncAuthNavbar();
  if (typeof FocusFlowAuth !== 'undefined') {
    FocusFlowAuth.checkAndShowPendingToast();
  }

  // Initialize calculations
  updateDashboardProgress();
});

/**
 * FOCUSFLOW APPLICATION DASHBOARD LOGIC
 * Authentication Verification, User Workspace Initialization,
 * Interactive Task Engine, Real-time Progress, and Focus Timer.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Authentication Guard — redirect to signin.html if not authenticated
  if (typeof FocusFlowAuth === 'undefined' || !FocusFlowAuth.isAuthenticated()) {
    window.location.href = 'signin.html';
    return;
  }

  // 2. Load User Profile
  const user = FocusFlowAuth.getCurrentUser();
  const userName = user?.name || localStorage.getItem('userName') || 'Friend';
  const userFirstName = userName.split(' ')[0];
  const userEmail = user?.email || localStorage.getItem('userEmail') || 'user@focusflow.io';
  const userWorkspace = user?.workspace || localStorage.getItem('userWorkspace') || `${userFirstName}'s Workspace`;
  const userAvatar = user?.avatar || userName.slice(0, 2).toUpperCase();

  // Dynamic Time-of-Day Greeting
  const hour = new Date().getHours();
  let greetingTime = 'Good morning';
  if (hour >= 12 && hour < 17) greetingTime = 'Good afternoon';
  else if (hour >= 17) greetingTime = 'Good evening';

  const greetingEl = document.getElementById('dash-greeting');
  if (greetingEl) {
    greetingEl.textContent = `${greetingTime}, ${userFirstName}`;
  }

  // Update header and sidebar user info
  document.querySelectorAll('.dyn-user-name').forEach(el => el.textContent = userName);
  document.querySelectorAll('.dyn-user-first-name').forEach(el => el.textContent = userFirstName);
  document.querySelectorAll('.dyn-user-email').forEach(el => el.textContent = userEmail);
  document.querySelectorAll('.dyn-user-workspace').forEach(el => el.textContent = userWorkspace);
  document.querySelectorAll('.dyn-user-avatar').forEach(el => el.textContent = userAvatar);

  // 3. Sign Out Functionality
  const signOutBtns = document.querySelectorAll('[data-action="signout"]');
  signOutBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      FocusFlowAuth.signOut();
    });
  });

  // 4. Interactive Tasks Management
  const TASKS_STORAGE_KEY = 'focusflow_user_tasks';
  const defaultTasks = [
    { id: 't1', title: 'Finish homepage hero', completed: true, tag: 'Design', priority: 'High' },
    { id: 't2', title: 'Improve mobile responsiveness', completed: true, tag: 'Code', priority: 'Medium' },
    { id: 't3', title: 'Add dashboard interaction', completed: true, tag: 'Frontend', priority: 'High' },
    { id: 't4', title: 'Deploy project to production', completed: false, tag: 'DevOps', priority: 'Medium' },
    { id: 't5', title: 'Review customer feedback', completed: false, tag: 'Product', priority: 'Low' }
  ];

  let currentTasks = [];
  try {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    currentTasks = saved ? JSON.parse(saved) : defaultTasks;
  } catch {
    currentTasks = defaultTasks;
  }

  const saveTasks = () => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(currentTasks));
    renderTasks();
    updateProgressStats();
  };

  const tasksListEl = document.getElementById('tasks-list-container');
  let currentFilter = 'all';

  const renderTasks = () => {
    if (!tasksListEl) return;
    tasksListEl.innerHTML = '';

    const filtered = currentTasks.filter(task => {
      if (currentFilter === 'active') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });

    if (filtered.length === 0) {
      tasksListEl.innerHTML = `
        <li style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
          No tasks found in this view.
        </li>
      `;
      return;
    }

    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'completed' : ''}`;
      li.setAttribute('data-id', task.id);
      li.innerHTML = `
        <div class="task-checkbox-custom" aria-label="Toggle task completion">
          ${task.completed ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
        </div>
        <span class="task-title-text">${task.title}</span>
        <span class="task-badge-pill">${task.tag || 'General'}</span>
        <button type="button" class="task-delete-btn" aria-label="Delete task" title="Delete task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      `;

      // Toggle Task Click
      li.addEventListener('click', (e) => {
        if (e.target.closest('.task-delete-btn')) {
          e.stopPropagation();
          currentTasks = currentTasks.filter(t => t.id !== task.id);
          saveTasks();
          FocusFlowAuth.showToast('Task removed', 'success', 1500);
          return;
        }

        task.completed = !task.completed;
        saveTasks();
      });

      tasksListEl.appendChild(li);
    });
  };

  const updateProgressStats = () => {
    const total = currentTasks.length;
    const completed = currentTasks.filter(t => t.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Update count labels
    document.querySelectorAll('.dyn-task-completed-count').forEach(el => el.textContent = `${completed}/${total}`);
    document.querySelectorAll('.dyn-task-count-text').forEach(el => el.textContent = `${completed} / ${total} tasks completed`);
    document.querySelectorAll('.dyn-task-progress-pct').forEach(el => el.textContent = `${percentage}%`);

    // Update Progress Bars
    const progressBarFill = document.getElementById('summary-progress-bar');
    if (progressBarFill) {
      progressBarFill.style.width = `${percentage}%`;
    }

    // Update Hero Focus Ring
    const heroProgressRing = document.getElementById('hero-focus-ring');
    if (heroProgressRing) {
      const radius = 34;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (percentage / 100) * circumference;
      heroProgressRing.style.strokeDasharray = `${circumference} ${circumference}`;
      heroProgressRing.style.strokeDashoffset = offset;
    }
  };

  // Add Task Form
  const addTaskForm = document.getElementById('add-task-form');
  const addTaskInput = document.getElementById('add-task-input');
  addTaskForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = addTaskInput.value.trim();
    if (!title) return;

    const newTask = {
      id: 't_' + Date.now(),
      title: title,
      completed: false,
      tag: 'Focus',
      priority: 'Medium'
    };

    currentTasks.unshift(newTask);
    saveTasks();
    addTaskInput.value = '';
    FocusFlowAuth.showToast('New task added to queue! 🎯', 'success', 2000);
  });

  // Filter Tabs
  document.querySelectorAll('.tasks-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tasks-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.getAttribute('data-filter') || 'all';
      renderTasks();
    });
  });

  // Search Filter
  const searchInput = document.getElementById('header-search-input');
  searchInput?.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase().trim();
    const items = tasksListEl?.querySelectorAll('.task-item');
    items?.forEach(item => {
      const title = item.querySelector('.task-title-text')?.textContent.toLowerCase() || '';
      item.style.display = title.includes(query) ? 'flex' : 'none';
    });
  });

  // 5. Focus Mode Timer Engine
  const focusModal = document.getElementById('focus-timer-modal');
  const focusCloseBtn = document.getElementById('focus-modal-close-btn');
  const timerDisplay = document.getElementById('focus-timer-display');
  const timerStartBtn = document.getElementById('timer-start-btn');
  const timerResetBtn = document.getElementById('timer-reset-btn');
  const timerTaskName = document.getElementById('focus-modal-task-name');
  const triggerFocusBtns = document.querySelectorAll('[data-action="open-focus-mode"]');

  let timerInterval = null;
  let timerSeconds = 25 * 60; // 25 minutes default
  let timerInitialSeconds = 25 * 60;
  let isTimerRunning = false;

  const updateTimerDisplay = () => {
    const mins = Math.floor(timerSeconds / 60);
    const secs = timerSeconds % 60;
    if (timerDisplay) {
      timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
  };

  const startTimer = () => {
    if (isTimerRunning) return;
    isTimerRunning = true;
    timerStartBtn.textContent = 'Pause';
    timerStartBtn.style.background = '#F59E0B';

    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        updateTimerDisplay();
      } else {
        pauseTimer();
        FocusFlowAuth.showToast('🎉 Focus session completed! Great momentum!', 'success', 5000);
      }
    }, 1000);
  };

  const pauseTimer = () => {
    isTimerRunning = false;
    clearInterval(timerInterval);
    if (timerStartBtn) {
      timerStartBtn.textContent = 'Start';
      timerStartBtn.style.background = '';
    }
  };

  const resetTimer = () => {
    pauseTimer();
    timerSeconds = timerInitialSeconds;
    updateTimerDisplay();
  };

  timerStartBtn?.addEventListener('click', () => {
    if (isTimerRunning) pauseTimer();
    else startTimer();
  });

  timerResetBtn?.addEventListener('click', resetTimer);

  // Preset time buttons (25m, 15m, 5m)
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mins = parseInt(btn.getAttribute('data-mins'), 10) || 25;
      timerInitialSeconds = mins * 60;
      resetTimer();
    });
  });

  const openFocusModal = (taskName) => {
    if (timerTaskName) {
      timerTaskName.textContent = taskName || 'Finish portfolio homepage';
    }
    focusModal?.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeFocusModal = () => {
    focusModal?.classList.remove('active');
    document.body.style.overflow = '';
  };

  triggerFocusBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const task = btn.getAttribute('data-task') || 'Finish portfolio homepage';
      openFocusModal(task);
    });
  });

  focusCloseBtn?.addEventListener('click', closeFocusModal);
  focusModal?.addEventListener('click', (e) => {
    if (e.target === focusModal) closeFocusModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && focusModal?.classList.contains('active')) {
      closeFocusModal();
    }
  });

  // 6. Mobile Sidebar Toggle
  const mobileSidebarToggle = document.getElementById('mobile-sidebar-toggle');
  const appSidebar = document.querySelector('.app-sidebar');
  mobileSidebarToggle?.addEventListener('click', () => {
    appSidebar?.classList.toggle('mobile-open');
  });

  document.addEventListener('click', (e) => {
    if (appSidebar?.classList.contains('mobile-open') &&
        !appSidebar.contains(e.target) &&
        !mobileSidebarToggle?.contains(e.target)) {
      appSidebar.classList.remove('mobile-open');
    }
  });

  // Initial task render & stats
  renderTasks();
  updateProgressStats();
  updateTimerDisplay();

  // Show pending toast if redirected from signin/signup
  FocusFlowAuth.checkAndShowPendingToast();
});

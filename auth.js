/**
 * FOCUSFLOW AUTHENTICATION & SESSION ENGINE
 * Provides secure credential validation, local user persistence,
 * demo profiles, toast notifications, and redirect handling.
 */

const FocusFlowAuth = (() => {
  const USERS_KEY = 'focusflow_registered_users';
  const SESSION_KEY = 'focusflow_active_session';
  const TOAST_KEY = 'focusflow_pending_toast';

  // Seed default demo user if not already present
  const seedDemoUsers = () => {
    const existing = localStorage.getItem(USERS_KEY);
    if (!existing) {
      const demoUsers = [
        {
          id: 'usr_demo_1',
          name: 'Alex Morgan',
          email: 'alex@focusflow.io',
          password: 'password123',
          workspace: 'Product Design Team',
          avatar: 'AM',
          createdAt: new Date().toISOString()
        },
        {
          id: 'usr_demo_2',
          name: 'Sarah Chen',
          email: 'sarah@focusflow.io',
          password: 'password123',
          workspace: 'Engineering Core',
          avatar: 'SC',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(USERS_KEY, JSON.stringify(demoUsers));
    }
  };

  seedDemoUsers();

  const getUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  };

  const saveUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const isAuthenticated = () => {
    return localStorage.getItem('isAuthenticated') === 'true' && !!getCurrentUser();
  };

  const getCurrentUser = () => {
    try {
      const session = localStorage.getItem(SESSION_KEY);
      if (session) return JSON.parse(session);
      
      // Fallback to explicit keys if session object was partially saved
      if (localStorage.getItem('isAuthenticated') === 'true') {
        const name = localStorage.getItem('userName') || 'User';
        const email = localStorage.getItem('userEmail') || '';
        const workspace = localStorage.getItem('userWorkspace') || `${name}'s Workspace`;
        return {
          id: 'usr_saved',
          name,
          email,
          workspace,
          avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          signedInAt: new Date().toISOString()
        };
      }
      return null;
    } catch {
      return null;
    }
  };

  const setSession = (user) => {
    const sessionData = {
      id: user.id || 'usr_' + Date.now(),
      name: user.name,
      email: user.email,
      workspace: user.workspace || `${user.name.split(' ')[0]}'s Workspace`,
      avatar: user.avatar || user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      signedInAt: new Date().toISOString()
    };

    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userName', sessionData.name);
    localStorage.setItem('userEmail', sessionData.email);
    localStorage.setItem('userWorkspace', sessionData.workspace);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    
    return sessionData;
  };

  const clearSession = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userWorkspace');
    localStorage.removeItem(SESSION_KEY);
  };

  const signOut = () => {
    clearSession();
    window.location.href = 'index.html';
  };

  const setPendingToast = (message, type = 'success') => {
    localStorage.setItem(TOAST_KEY, JSON.stringify({ message, type, timestamp: Date.now() }));
  };

  const getPendingToast = () => {
    try {
      const toast = localStorage.getItem(TOAST_KEY);
      if (toast) {
        localStorage.removeItem(TOAST_KEY);
        return JSON.parse(toast);
      }
      return null;
    } catch {
      return null;
    }
  };

  const showToast = (message, type = 'success', duration = 3500) => {
    let container = document.getElementById('focusflow-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'focusflow-toast-container';
      container.style.cssText = `
        position: fixed;
        top: 24px;
        right: 24px;
        z-index: 99999;
        display: flex;
        flex-direction: column;
        gap: 12px;
        pointer-events: none;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `auth-toast ${type}`;
    const icon = type === 'success' ? '✓' : (type === 'error' ? '✕' : 'ℹ');
    toast.innerHTML = `
      <span class="auth-toast-icon">${icon}</span>
      <span class="auth-toast-msg">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-fadeout');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  };

  const checkAndShowPendingToast = () => {
    const pending = getPendingToast();
    if (pending && (Date.now() - pending.timestamp < 10000)) {
      showToast(pending.message, pending.type);
    }
  };

  // Sign In verification
  const signIn = (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const normalizedEmail = email.trim().toLowerCase();
        const users = getUsers();
        const found = users.find(u => u.email.toLowerCase() === normalizedEmail);

        if (!found) {
          // If not in database, auto-allow realistic credentials for seamless demo flow
          if (password && password.length >= 4) {
            const rawName = normalizedEmail.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim() || 'User';
            const capitalizedName = rawName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            const newUser = {
              id: 'usr_' + Date.now(),
              name: capitalizedName,
              email: normalizedEmail,
              password: password,
              workspace: `${capitalizedName}'s Workspace`,
              avatar: capitalizedName.slice(0, 2).toUpperCase(),
              createdAt: new Date().toISOString()
            };
            users.push(newUser);
            saveUsers(users);
            const session = setSession(newUser);
            return resolve({ success: true, user: session, isNew: true });
          }
          return reject(new Error('No account found with this email. Please check your credentials or click "Get started".'));
        }

        if (found.password !== password) {
          return reject(new Error('Incorrect password. If you forgot your password, use the demo credentials below.'));
        }

        const session = setSession(found);
        resolve({ success: true, user: session });
      }, 400);
    });
  };

  // Sign Up / Get Started registration
  const signUp = (name, email, password, workspace) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const normalizedEmail = email.trim().toLowerCase();
        const trimmedName = name.trim();
        const users = getUsers();

        const existing = users.find(u => u.email.toLowerCase() === normalizedEmail);
        if (existing) {
          existing.name = trimmedName;
          existing.password = password;
          if (workspace) existing.workspace = workspace;
          saveUsers(users);
          const session = setSession(existing);
          return resolve({ success: true, user: session, existing: true });
        }

        const newUser = {
          id: 'usr_' + Date.now(),
          name: trimmedName,
          email: normalizedEmail,
          password: password,
          workspace: workspace?.trim() || `${trimmedName.split(' ')[0]}'s Workspace`,
          avatar: trimmedName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
          createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);
        const session = setSession(newUser);
        resolve({ success: true, user: session });
      }, 400);
    });
  };

  // Social login (Google / GitHub)
  const socialLogin = (provider) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const demoProfiles = {
          google: {
            name: 'Jordan Rivera',
            email: 'jordan.rivera@gmail.com',
            workspace: 'Growth Strategy',
            avatar: 'JR'
          },
          github: {
            name: 'Devon Vance',
            email: 'devon@github.com',
            workspace: 'Engineering Lab',
            avatar: 'DV'
          }
        };

        const profile = demoProfiles[provider] || {
          name: 'FocusFlow Member',
          email: `member@${provider}.com`,
          workspace: 'Personal Space',
          avatar: 'FF'
        };

        const users = getUsers();
        let user = users.find(u => u.email === profile.email);
        if (!user) {
          user = {
            id: 'usr_' + Date.now(),
            ...profile,
            password: 'oauth_social_login',
            createdAt: new Date().toISOString()
          };
          users.push(user);
          saveUsers(users);
        }

        const session = setSession(user);
        resolve({ success: true, user: session, provider });
      }, 400);
    });
  };

  return {
    signIn,
    signUp,
    signOut,
    socialLogin,
    isAuthenticated,
    getCurrentUser,
    clearSession,
    setPendingToast,
    showToast,
    checkAndShowPendingToast
  };
})();

// Attach globally
window.FocusFlowAuth = FocusFlowAuth;

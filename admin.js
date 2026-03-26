/* ============================================================
   Swipies AI — Admin Panel JS
   Frontend-only version for backend integration.

   BACKEND NOTES:
   1) Replace demo/localStorage logic with real API calls.
   2) Keep response shape similar to the objects below.
   3) If landing/index.html already has its own login endpoint,
      point AUTH.login to the same backend route.
   ============================================================ */

   const APP_CONFIG = {
    API_BASE: '/api',
    AUTH: {
      login: '/auth/login',
      session: '/auth/session',
      logout: '/auth/logout',
    },
    ENDPOINTS: {
      dashboard: '/admin/dashboard',
      videos: '/admin/videos',
      tutorials: '/admin/tutorials',
      analytics: '/admin/analytics',
      clicks: '/admin/clicks',
      timings: '/admin/timings',
      logs: '/admin/logs',
    },
    STORAGE: {
      token: 'swipies_admin_token',
      videos: 'swipies_videos',
      tutorials: 'swipies_tutorials',
      logs: 'swipies_logs',
    },
    DEMO_AUTH: {
      username: 'admin',
      password: 'admin123',
    },
  };
  
  const PAGE_TITLES = {
    dashboard: 'Dashboard',
    videos: 'Video Manager',
    tutorials: 'Tutorials',
    analytics: 'Analytics',
    clicks: 'Click Tracking',
    timings: 'Time on Page',
    logs: 'Action Logs',
  };
  
  const charts = {};
  let appBooted = false;
  let currentAdmin = 'Administrator';
  let deleteHandler = null;
  let toastTimer = null;
  
  /* ============================
     AUTH
     ============================ */
  function getToken() {
    return sessionStorage.getItem(APP_CONFIG.STORAGE.token);
  }
  
  function setToken(token) {
    sessionStorage.setItem(APP_CONFIG.STORAGE.token, token);
  }
  
  function clearToken() {
    sessionStorage.removeItem(APP_CONFIG.STORAGE.token);
  }
  
  function showLogin() {
    document.getElementById('loginScreen')?.classList.remove('hidden');
    document.getElementById('app')?.classList.add('hidden');
  }
  
  function showApp() {
    document.getElementById('loginScreen')?.classList.add('hidden');
    document.getElementById('app')?.classList.remove('hidden');
  
    if (!appBooted) {
      initApp();
      appBooted = true;
    }
  
    refreshAll();
  }
  
  function showLoginError(message) {
    const errorBox = document.getElementById('loginError');
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
  }
  
  function hideLoginError() {
    document.getElementById('loginError')?.classList.add('hidden');
  }
  
  async function loginWithBackend(username, password) {
    // Backend developers:
    // Expected response example:
    // { token: 'jwt_here', user: { name: 'Owner', role: 'admin' } }
    const response = await fetch(`${APP_CONFIG.API_BASE}${APP_CONFIG.AUTH.login}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
  
    if (!response.ok) {
      throw new Error('Backend login failed');
    }
  
    return response.json();
  }
  
  async function doLogin() {
    const username = document.getElementById('loginUser')?.value.trim() || '';
    const password = document.getElementById('loginPass')?.value || '';
  
    hideLoginError();
  
    if (!username || !password) {
      showLoginError('Username and password are required.');
      return;
    }
  
    try {
      // If backend exists, use real login.
      if (window.location.protocol.startsWith('http')) {
        try {
          const result = await loginWithBackend(username, password);
          setToken(result.token || 'backend_token');
          currentAdmin = result?.user?.name || username;
          updateAdminBadge(result?.user?.name || username, result?.user?.role || 'Admin');
          addLog('Login', `${username} logged in via backend auth`);
          showApp();
          toast('Logged in successfully');
          return;
        } catch (backendError) {
          // Fallback to demo login only when backend is not connected yet.
          console.warn('Backend login is not available yet. Using demo login.', backendError);
        }
      }
  
      if (
        username === APP_CONFIG.DEMO_AUTH.username &&
        password === APP_CONFIG.DEMO_AUTH.password
      ) {
        setToken('demo_token_xyz');
        currentAdmin = 'Administrator';
        updateAdminBadge('Administrator', 'Super Admin');
        addLog('Login', 'Administrator logged in with demo credentials');
        showApp();
        toast('Logged in successfully');
        return;
      }
  
      showLoginError('Invalid credentials. Try again.');
    } catch (error) {
      console.error(error);
      showLoginError('Login failed. Please try again.');
    }
  }
  
  function doLogout() {
    clearToken();
    showLogin();
    toast('Logged out successfully');
  }
  
  function checkSession() {
    if (getToken()) {
      showApp();
    } else {
      showLogin();
    }
  }
  
  /* ============================
     APP INIT
     ============================ */
  function initApp() {
    attachGlobalListeners();
    updateAdminBadge(currentAdmin, 'Super Admin');
    renderDashboard();
  }
  
  function attachGlobalListeners() {
    ['loginUser', 'loginPass'].forEach((id) => {
      document.getElementById(id)?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          doLogin();
        }
      });
    });
  
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        ['videoModal', 'tutModal', 'confirmModal'].forEach((id) => {
          document.getElementById(id)?.classList.add('hidden');
        });
      }
    });
  }
  
  function updateAdminBadge(name, role) {
    const nameEl = document.querySelector('.admin-name');
    const roleEl = document.querySelector('.admin-role');
    const avatarEl = document.querySelector('.admin-avatar');
  
    if (nameEl) nameEl.textContent = name || 'Administrator';
    if (roleEl) roleEl.textContent = role || 'Admin';
    if (avatarEl) avatarEl.textContent = (name || 'A').charAt(0).toUpperCase();
  }
  
  /* ============================
     DATA STORE
     Frontend demo store only.
     Backend devs can replace the whole block with API fetchers.
     ============================ */
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.warn(`Failed to parse localStorage key: ${key}`, error);
      return fallback;
    }
  }
  
  function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  
  let videos = readStorage(APP_CONFIG.STORAGE.videos, null) || [
    { id: 1, title: 'How to Build Your Own Personal AI', desc: 'Learn the basics of setting up your account.', url: 'https://www.youtube.com/watch?v=hVew7fePeTk', thumb: '', order: 1, status: 'active' },
    { id: 2, title: 'Building a Voice-Enabled AI Assistant', desc: 'Add voice capabilities to your AI assistant.', url: 'https://www.youtube.com/watch?v=hVew7fePeTk', thumb: '', order: 2, status: 'active' },
    { id: 3, title: 'How to connect AI to Telegram', desc: 'Connect AI to Telegram bot through Swipies AI.', url: 'https://www.youtube.com/watch?v=XQGU42kfP7A', thumb: '', order: 3, status: 'active' },
    { id: 4, title: 'How to Add AI to an Android App', desc: 'Add AI to an Android app through Swipies AI.', url: 'https://www.youtube.com/watch?v=_FS8015g4PI', thumb: '', order: 4, status: 'active' },
    { id: 5, title: 'Add AI to Your Website in 12 Minutes', desc: 'Connect AI to any website using simple tools.', url: 'https://www.youtube.com/watch?v=jYAtGC36fWM', thumb: '', order: 5, status: 'active' },
    { id: 6, title: 'Presentation and Demo (EN)', desc: 'Swipies AI business model overview.', url: 'https://www.youtube.com/watch?v=50nTQn0LuSg', thumb: '', order: 6, status: 'active' },
    { id: 7, title: 'Presentation and Demo (UZ)', desc: 'Swipies AI taqdimot va biznes modeli.', url: 'https://www.youtube.com/watch?v=FBPJ_FOx3XM', thumb: '', order: 7, status: 'hidden' },
  ];
  
  let tutorials = readStorage(APP_CONFIG.STORAGE.tutorials, null) || [
    { id: 1, title: 'Getting Started with Swipies AI', text: 'Step-by-step first tutorial.', url: 'https://youtu.be/hVew7fePeTk', img: '', order: 1, status: 'active' },
    { id: 2, title: 'Advanced Customization', text: 'Deep-dive into model configuration.', url: 'https://youtu.be/XQGU42kfP7A', img: '', order: 2, status: 'active' },
    { id: 3, title: 'Integrate with Your Website', text: 'Embed your AI into any website.', url: 'https://youtu.be/jYAtGC36fWM', img: '', order: 3, status: 'hidden' },
  ];
  
  let actionLogs = readStorage(APP_CONFIG.STORAGE.logs, []);
  
  function saveVideos() {
    writeStorage(APP_CONFIG.STORAGE.videos, videos);
  }
  
  function saveTutorials() {
    writeStorage(APP_CONFIG.STORAGE.tutorials, tutorials);
  }
  
  function saveLogs() {
    writeStorage(APP_CONFIG.STORAGE.logs, actionLogs);
  }
  
  function addLog(action, details) {
    actionLogs.unshift({
      ts: new Date().toISOString(),
      admin: currentAdmin || 'admin',
      action,
      details,
    });
  
    if (actionLogs.length > 300) {
      actionLogs = actionLogs.slice(0, 300);
    }
  
    saveLogs();
  }
  
  /* ============================
     NAVIGATION
     ============================ */
  function navigate(target, event) {
    if (event) event.preventDefault();
  
    const page = typeof target === 'string' ? target : target?.dataset?.page;
    if (!page) return;
  
    document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));
    document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');
  
    document.querySelectorAll('.page').forEach((section) => section.classList.remove('active'));
    document.getElementById(`page-${page}`)?.classList.add('active');
  
    const title = PAGE_TITLES[page] || page;
    const pageTitleEl = document.getElementById('pageTitle');
    if (pageTitleEl) pageTitleEl.textContent = title;
  
    document.getElementById('sidebar')?.classList.remove('open');
    renderPage(page);
  }
  
  function renderPage(page) {
    switch (page) {
      case 'dashboard':
        renderDashboard();
        break;
      case 'videos':
        renderVideos();
        break;
      case 'tutorials':
        renderTutorials();
        break;
      case 'analytics':
        renderAnalytics();
        break;
      case 'clicks':
        renderClicks();
        break;
      case 'timings':
        renderTimings();
        break;
      case 'logs':
        renderLogs();
        break;
      default:
        break;
    }
  }
  
  function getActivePage() {
    const activePage = document.querySelector('.page.active');
    return activePage ? activePage.id.replace('page-', '') : 'dashboard';
  }
  
  function refreshAll() {
    renderPage(getActivePage());
  }
  
  function toggleSidebar() {
    document.getElementById('sidebar')?.classList.toggle('open');
  }
  
  /* ============================
     CHART HELPERS
     ============================ */
  const GRID_COLOR = 'rgba(255,255,255,.07)';
  const GRADIENT_COLORS = ['#6366f1', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#3b82f6'];
  
  if (window.Chart) {
    Chart.defaults.color = '#9ca3af';
    Chart.defaults.font = { family: 'Inter' };
  }
  
  function destroyChart(id) {
    if (charts[id]) {
      charts[id].destroy();
      delete charts[id];
    }
  }
  
  function makeGradient(ctx, color) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, `${color}88`);
    gradient.addColorStop(1, `${color}00`);
    return gradient;
  }
  
  function getSelectedRange() {
    return document.getElementById('globalRange')?.value || '7';
  }
  
  function getRangeLabels() {
    const range = getSelectedRange();
    if (range === 'today') return ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
    if (range === '30' || range === 'all') return lastNDates(30);
    return lastNDates(7);
  }
  
  function lastNDates(length) {
    return Array.from({ length }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (length - 1 - index));
      return date.toLocaleDateString('en', { month: 'short', day: 'numeric' });
    });
  }
  
  function generateSeries(length, min, max) {
    return Array.from({ length }, (_, index) => {
      const wave = Math.sin(index / 2.5) * (max - min) * 0.18;
      const trend = index * ((max - min) / (length * 2.6));
      return Math.round(min + trend + wave + ((index % 3) * 17));
    });
  }
  
  /* ============================
     DASHBOARD
     ============================ */
  function renderDashboard() {
    const labels = getRangeLabels();
    const visitsSeries = generateSeries(labels.length, 850, 3800);
    const usersSeries = generateSeries(labels.length, 240, 1200);
  
    updateStat('s-users', usersSeries[usersSeries.length - 1].toLocaleString());
    updateStat('s-visits', visitsSeries[visitsSeries.length - 1].toLocaleString());
    updateStat('s-avgtime', '1m 42s');
    updateStat('s-bounce', '42%');
  
    destroyChart('visitsChart');
    const canvas = document.getElementById('visitsChart');
    if (canvas && window.Chart) {
      const ctx = canvas.getContext('2d');
      charts.visitsChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Visits',
            data: visitsSeries,
            borderColor: '#6366f1',
            backgroundColor: makeGradient(ctx, '#6366f1'),
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: '#6366f1',
          }],
        },
        options: {
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: GRID_COLOR } },
            y: { grid: { color: GRID_COLOR } },
          },
        },
      });
    }
  
    renderTopButtonsWidget();
    renderRecentEventsWidget();
    renderLastVideosWidget();
  }
  
  function updateStat(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }
  
  function renderTopButtonsWidget() {
    const container = document.getElementById('topBtnsWidget');
    if (!container) return;
  
    const data = getClickData().slice(0, 5);
    const max = Math.max(...data.map((item) => item.count));
  
    container.innerHTML = `
      <div class="mini-list">
        ${data
          .map(
            (item) => `
              <div class="progress-row">
                <div class="progress-label"><span>${item.id}</span><span>${item.count}</span></div>
                <div class="progress-track"><div class="progress-fill" style="width:${Math.round((item.count / max) * 100)}%"></div></div>
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  }
  
  function renderRecentEventsWidget() {
    const container = document.getElementById('recentEventsWidget');
    if (!container) return;
  
    const colors = {
      button_click: '#6366f1',
      page_open: '#10b981',
      video_play: '#ec4899',
      scroll: '#f59e0b',
      form_submit: '#8b5cf6',
    };
  
    const events = [
      { type: 'button_click', detail: '#getstarted clicked on /', time: '2 min ago' },
      { type: 'page_open', detail: '/tutorials opened', time: '5 min ago' },
      { type: 'video_play', detail: 'Video #3 played', time: '8 min ago' },
      { type: 'form_submit', detail: 'Contact form submitted', time: '12 min ago' },
      { type: 'scroll', detail: '75% scroll depth on /', time: '15 min ago' },
    ];
  
    container.innerHTML = events
      .map(
        (item) => `
          <div class="event-item">
            <div class="event-dot" style="background:${colors[item.type] || '#6366f1'}"></div>
            <div>
              <div class="event-type">${item.type.replaceAll('_', ' ')}</div>
              <div class="event-meta">${item.detail} · ${item.time}</div>
            </div>
          </div>
        `,
      )
      .join('');
  }
  
  function renderLastVideosWidget() {
    const container = document.getElementById('lastVideosWidget');
    if (!container) return;
  
    const items = [...videos]
      .sort((a, b) => a.order - b.order)
      .slice(0, 5)
      .map(
        (video) => `
          <div class="mini-item">
            <span>${escapeHtml(trimText(video.title, 38))}</span>
            <span class="badge badge-${video.status}">${video.status}</span>
          </div>
        `,
      )
      .join('');
  
    container.innerHTML = `<div class="mini-list">${items}</div>`;
  }
  
  /* ============================
     VIDEO MANAGER
     ============================ */
  function renderVideos() {
    const tbody = document.getElementById('videoTbody');
    if (!tbody) return;
  
    const query = (document.getElementById('videoSearch')?.value || '').toLowerCase();
    const filtered = [...videos]
      .filter((video) => video.title.toLowerCase().includes(query) || video.desc.toLowerCase().includes(query))
      .sort((a, b) => a.order - b.order);
  
    tbody.innerHTML = filtered.length
      ? filtered
          .map((video) => {
            const youtubeId = extractYouTubeId(video.url);
            const thumbSrc = video.thumb || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg` : '');
  
            return `
              <tr>
                <td style="width:70px;text-align:center;">
                  <div style="display:flex;flex-direction:column;gap:2px;align-items:center;">
                    <button class="btn-icon" onclick="moveVideo(${video.id}, -1)" title="Move up">▲</button>
                    <span style="font-size:.8rem;color:var(--text-muted);">${video.order}</span>
                    <button class="btn-icon" onclick="moveVideo(${video.id}, 1)" title="Move down">▼</button>
                  </div>
                </td>
                <td class="thumb-cell">
                  ${thumbSrc
                    ? `<img src="${thumbSrc}" alt="${escapeHtml(video.title)}" loading="lazy" onerror="this.parentNode.innerHTML='<div class=thumb-placeholder>🎬</div>'">`
                    : '<div class="thumb-placeholder">🎬</div>'}
                </td>
                <td><strong>${escapeHtml(video.title)}</strong></td>
                <td style="max-width:240px;color:var(--text-muted);font-size:.82rem;">${escapeHtml(trimText(video.desc, 90))}</td>
                <td><span class="badge badge-${video.status}">${video.status}</span></td>
                <td>
                  <div class="action-btns">
                    <button class="btn-icon" onclick="openVideoModal(${video.id})" title="Edit">✏️</button>
                    <button class="btn-icon" onclick="toggleVideoStatus(${video.id})" title="Toggle status">👁</button>
                    <button class="btn-icon danger" onclick="confirmDelete('video', ${video.id})" title="Delete">🗑</button>
                  </div>
                </td>
              </tr>
            `;
          })
          .join('')
      : '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-muted);">No videos found</td></tr>';
  }
  
  function openVideoModal(id = null) {
    const modal = document.getElementById('videoModal');
    if (!modal) return;
  
    modal.classList.remove('hidden');
  
    if (id) {
      const video = videos.find((item) => item.id === id);
      if (!video) return;
  
      document.getElementById('videoModalTitle').textContent = 'Edit Video';
      document.getElementById('v-id').value = video.id;
      document.getElementById('v-title').value = video.title;
      document.getElementById('v-desc').value = video.desc;
      document.getElementById('v-url').value = video.url;
      document.getElementById('v-thumb').value = video.thumb;
      document.getElementById('v-order').value = video.order;
      document.getElementById('v-status').value = video.status;
      return;
    }
  
    document.getElementById('videoModalTitle').textContent = 'Add Video';
    document.getElementById('v-id').value = '';
    document.getElementById('v-title').value = '';
    document.getElementById('v-desc').value = '';
    document.getElementById('v-url').value = '';
    document.getElementById('v-thumb').value = '';
    document.getElementById('v-order').value = videos.length + 1;
    document.getElementById('v-status').value = 'active';
  }
  
  function saveVideo() {
    const id = Number(document.getElementById('v-id').value || 0);
    const title = document.getElementById('v-title').value.trim();
    const desc = document.getElementById('v-desc').value.trim();
    const url = document.getElementById('v-url').value.trim();
    const thumb = document.getElementById('v-thumb').value.trim();
    const order = Math.max(1, Number(document.getElementById('v-order').value || videos.length + 1));
    const status = document.getElementById('v-status').value;
  
    if (!title) return toast('Title is required', 'error');
    if (!url) return toast('YouTube URL is required', 'error');
  
    const payload = { title, desc, url, thumb, order, status };
  
    // Backend developers:
    // POST   /admin/videos      -> create video
    // PUT    /admin/videos/:id  -> update video
    // Body shape should match "payload" above.
    if (id) {
      const index = videos.findIndex((item) => item.id === id);
      videos[index] = { ...videos[index], ...payload };
      addLog('Update Video', `${title} updated`);
    } else {
      const newId = Math.max(0, ...videos.map((item) => item.id)) + 1;
      videos.push({ id: newId, ...payload });
      addLog('Create Video', `${title} added`);
    }
  
    normalizeOrder(videos);
    saveVideos();
    closeModal('videoModal');
    refreshAll();
    toast('Video saved successfully');
  }
  
  function moveVideo(id, direction) {
    const list = [...videos].sort((a, b) => a.order - b.order);
    const index = list.findIndex((item) => item.id === id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= list.length) return;
  
    [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
    videos = normalizeOrder(list);
    saveVideos();
    renderVideos();
    addLog('Reorder Video', `Video order changed for ID ${id}`);
  }
  
  function toggleVideoStatus(id) {
    const video = videos.find((item) => item.id === id);
    if (!video) return;
    video.status = video.status === 'active' ? 'hidden' : 'active';
    saveVideos();
    renderVideos();
    addLog('Toggle Video Status', `${video.title} set to ${video.status}`);
    toast(`Video is now ${video.status}`);
  }
  
  /* ============================
     TUTORIALS MANAGER
     ============================ */
  function renderTutorials() {
    const tbody = document.getElementById('tutTbody');
    if (!tbody) return;
  
    const query = (document.getElementById('tutSearch')?.value || '').toLowerCase();
    const filtered = [...tutorials]
      .filter((tutorial) => tutorial.title.toLowerCase().includes(query) || tutorial.text.toLowerCase().includes(query))
      .sort((a, b) => a.order - b.order);
  
    tbody.innerHTML = filtered.length
      ? filtered
          .map(
            (tutorial) => `
              <tr>
                <td style="width:70px;text-align:center;">${tutorial.order}</td>
                <td>
                  <strong>${escapeHtml(tutorial.title)}</strong>
                  <div style="color:var(--text-muted);font-size:.82rem;margin-top:.25rem;">${escapeHtml(trimText(tutorial.text, 90))}</div>
                </td>
                <td><a href="${escapeHtml(tutorial.url)}" target="_blank" rel="noopener noreferrer">Open video</a></td>
                <td><span class="badge badge-${tutorial.status}">${tutorial.status}</span></td>
                <td>
                  <div class="action-btns">
                    <button class="btn-icon" onclick="openTutModal(${tutorial.id})" title="Edit">✏️</button>
                    <button class="btn-icon" onclick="toggleTutorialStatus(${tutorial.id})" title="Toggle status">👁</button>
                    <button class="btn-icon danger" onclick="confirmDelete('tutorial', ${tutorial.id})" title="Delete">🗑</button>
                  </div>
                </td>
              </tr>
            `,
          )
          .join('')
      : '<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text-muted);">No tutorials found</td></tr>';
  }
  
  function openTutModal(id = null) {
    const modal = document.getElementById('tutModal');
    if (!modal) return;
  
    modal.classList.remove('hidden');
  
    if (id) {
      const tutorial = tutorials.find((item) => item.id === id);
      if (!tutorial) return;
  
      document.getElementById('tutModalTitle').textContent = 'Edit Tutorial';
      document.getElementById('t-id').value = tutorial.id;
      document.getElementById('t-title').value = tutorial.title;
      document.getElementById('t-text').value = tutorial.text;
      document.getElementById('t-url').value = tutorial.url;
      document.getElementById('t-img').value = tutorial.img;
      document.getElementById('t-order').value = tutorial.order;
      document.getElementById('t-status').value = tutorial.status;
      return;
    }
  
    document.getElementById('tutModalTitle').textContent = 'Add Tutorial';
    document.getElementById('t-id').value = '';
    document.getElementById('t-title').value = '';
    document.getElementById('t-text').value = '';
    document.getElementById('t-url').value = '';
    document.getElementById('t-img').value = '';
    document.getElementById('t-order').value = tutorials.length + 1;
    document.getElementById('t-status').value = 'active';
  }
  
  function saveTutorial() {
    const id = Number(document.getElementById('t-id').value || 0);
    const title = document.getElementById('t-title').value.trim();
    const text = document.getElementById('t-text').value.trim();
    const url = document.getElementById('t-url').value.trim();
    const img = document.getElementById('t-img').value.trim();
    const order = Math.max(1, Number(document.getElementById('t-order').value || tutorials.length + 1));
    const status = document.getElementById('t-status').value;
  
    if (!title) return toast('Tutorial title is required', 'error');
  
    const payload = { title, text, url, img, order, status };
  
    // Backend developers:
    // POST   /admin/tutorials      -> create tutorial
    // PUT    /admin/tutorials/:id  -> update tutorial
    if (id) {
      const index = tutorials.findIndex((item) => item.id === id);
      tutorials[index] = { ...tutorials[index], ...payload };
      addLog('Update Tutorial', `${title} updated`);
    } else {
      const newId = Math.max(0, ...tutorials.map((item) => item.id)) + 1;
      tutorials.push({ id: newId, ...payload });
      addLog('Create Tutorial', `${title} added`);
    }
  
    normalizeOrder(tutorials);
    saveTutorials();
    closeModal('tutModal');
    refreshAll();
    toast('Tutorial saved successfully');
  }
  
  function toggleTutorialStatus(id) {
    const tutorial = tutorials.find((item) => item.id === id);
    if (!tutorial) return;
    tutorial.status = tutorial.status === 'active' ? 'hidden' : 'active';
    saveTutorials();
    renderTutorials();
    addLog('Toggle Tutorial Status', `${tutorial.title} set to ${tutorial.status}`);
    toast(`Tutorial is now ${tutorial.status}`);
  }
  
  /* ============================
     ANALYTICS
     ============================ */
  function renderAnalytics() {
    renderCountryChart();
    renderDeviceChart();
    renderDauChart();
  }
  
  function renderCountryChart() {
    destroyChart('countryChart');
    const canvas = document.getElementById('countryChart');
    if (!canvas || !window.Chart) return;
  
    charts.countryChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['USA', 'India', 'Uzbekistan', 'Germany', 'UK', 'Canada'],
        datasets: [{
          label: 'Users',
          data: [5400, 3200, 2100, 1200, 980, 870],
          backgroundColor: GRADIENT_COLORS,
          borderRadius: 8,
        }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'transparent' } },
          y: { grid: { color: GRID_COLOR } },
        },
      },
    });
  }
  
  function renderDeviceChart() {
    destroyChart('deviceChart');
    const canvas = document.getElementById('deviceChart');
    if (!canvas || !window.Chart) return;
  
    charts.deviceChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Desktop', 'Mobile', 'Tablet'],
        datasets: [{
          data: [52, 41, 7],
          backgroundColor: ['#6366f1', '#ec4899', '#10b981'],
          borderColor: 'transparent',
        }],
      },
      options: {
        plugins: { legend: { position: 'bottom', labels: { padding: 16 } } },
        cutout: '62%',
      },
    });
  }
  
  function renderDauChart() {
    destroyChart('dauChart');
    const canvas = document.getElementById('dauChart');
    if (!canvas || !window.Chart) return;
  
    const ctx = canvas.getContext('2d');
    charts.dauChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: lastNDates(30),
        datasets: [{
          label: 'Daily Active Users',
          data: generateSeries(30, 400, 1200),
          borderColor: '#ec4899',
          backgroundColor: makeGradient(ctx, '#ec4899'),
          borderWidth: 2,
          fill: true,
          tension: 0.35,
          pointRadius: 0,
        }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: GRID_COLOR }, ticks: { maxTicksLimit: 8 } },
          y: { grid: { color: GRID_COLOR } },
        },
      },
    });
  }
  
  /* ============================
     CLICK TRACKING
     ============================ */
  function getClickData() {
    return [
      { id: '#getstarted', count: 412, page: '/' },
      { id: '#freeTrial', count: 305, page: '/' },
      { id: '#demo', count: 287, page: '/' },
      { id: '#login', count: 214, page: '/' },
      { id: '#pricing-cta', count: 198, page: '/pricing' },
      { id: '#startBuild', count: 163, page: '/' },
      { id: '#getStarted', count: 142, page: '/tutorials' },
      { id: '#apply-fe', count: 88, page: '/team' },
    ];
  }
  
  function renderClicks() {
    renderTopButtonsChart();
    renderClicksByPageChart();
    renderClicksPerDayChart();
  
    const tbody = document.getElementById('clicksTableBody');
    if (!tbody) return;
  
    tbody.innerHTML = getClickData()
      .map(
        (item) => `
          <tr>
            <td><code style="color:#a5b4fc;">${item.id}</code></td>
            <td><strong>${item.count}</strong></td>
            <td>${item.page}</td>
            <td style="color:var(--text-muted);">${randomDate()}</td>
          </tr>
        `,
      )
      .join('');
  }
  
  function renderTopButtonsChart() {
    destroyChart('topBtnsChart');
    const canvas = document.getElementById('topBtnsChart');
    if (!canvas || !window.Chart) return;
  
    const clickData = getClickData().slice(0, 6);
    charts.topBtnsChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: clickData.map((item) => item.id),
        datasets: [{
          label: 'Clicks',
          data: clickData.map((item) => item.count),
          backgroundColor: GRADIENT_COLORS,
          borderRadius: 8,
        }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'transparent' } },
          y: { grid: { color: GRID_COLOR } },
        },
      },
    });
  }
  
  function renderClicksByPageChart() {
    destroyChart('clicksByPageChart');
    const canvas = document.getElementById('clicksByPageChart');
    if (!canvas || !window.Chart) return;
  
    charts.clicksByPageChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['/', '/tutorials', '/pricing', '/team'],
        datasets: [{
          data: [1621, 487, 312, 88],
          backgroundColor: ['#6366f1', '#ec4899', '#8b5cf6', '#10b981'],
          borderColor: 'transparent',
        }],
      },
      options: {
        plugins: { legend: { position: 'bottom', labels: { padding: 16 } } },
        cutout: '60%',
      },
    });
  }
  
  function renderClicksPerDayChart() {
    destroyChart('clicksPerDayChart');
    const canvas = document.getElementById('clicksPerDayChart');
    if (!canvas || !window.Chart) return;
  
    const ctx = canvas.getContext('2d');
    charts.clicksPerDayChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: lastNDates(7),
        datasets: [{
          label: 'Clicks',
          data: generateSeries(7, 200, 620),
          backgroundColor: '#6366f188',
          borderColor: '#6366f1',
          borderWidth: 1,
          borderRadius: 4,
        }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'transparent' } },
          y: { grid: { color: GRID_COLOR } },
        },
      },
    });
  }
  
  /* ============================
     TIME ON PAGE
     ============================ */
  const timingData = [
    { page: '/', avg: 32, sessions: 3214 },
    { page: '/tutorials', avg: 128, sessions: 1840 },
    { page: '/pricing', avg: 18, sessions: 920 },
    { page: '/team', avg: 22, sessions: 310 },
    { page: '/terms', avg: 14, sessions: 84 },
  ];
  
  function renderTimings() {
    destroyChart('timeChart');
    const canvas = document.getElementById('timeChart');
    if (canvas && window.Chart) {
      charts.timeChart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: timingData.map((item) => item.page),
          datasets: [{
            label: 'Avg Time (sec)',
            data: timingData.map((item) => item.avg),
            backgroundColor: ['#6366f1', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b'],
            borderRadius: 8,
          }],
        },
        options: {
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: 'transparent' } },
            y: { grid: { color: GRID_COLOR }, title: { display: true, text: 'Seconds' } },
          },
        },
      });
    }
  
    const tbody = document.getElementById('timingsTbody');
    if (!tbody) return;
  
    tbody.innerHTML = timingData
      .map((item, index) => {
        const trend = index % 2 === 0 ? '<span style="color:#34d399;">↑ +5%</span>' : '<span style="color:#f87171;">↓ -3%</span>';
        return `
          <tr>
            <td><code style="color:#a5b4fc;">${item.page}</code></td>
            <td><strong>${formatDuration(item.avg)}</strong></td>
            <td style="color:var(--text-muted);">${item.sessions.toLocaleString()}</td>
            <td>${trend}</td>
          </tr>
        `;
      })
      .join('');
  }
  
  /* ============================
     ACTION LOGS
     ============================ */
  function renderLogs() {
    const tbody = document.getElementById('logsTbody');
    if (!tbody) return;
  
    const query = (document.getElementById('logSearch')?.value || '').toLowerCase();
    const filtered = actionLogs.filter((log) => {
      const action = (log.action || '').toLowerCase();
      const details = (log.details || '').toLowerCase();
      const admin = (log.admin || '').toLowerCase();
      return action.includes(query) || details.includes(query) || admin.includes(query);
    });
  
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:2rem;color:var(--text-muted);">No logs yet</td></tr>';
      return;
    }
  
    tbody.innerHTML = filtered
      .map(
        (log) => `
          <tr>
            <td style="color:var(--text-muted);font-size:.8rem;white-space:nowrap;">${new Date(log.ts).toLocaleString()}</td>
            <td><span class="badge badge-active">${escapeHtml(log.admin)}</span></td>
            <td><strong>${escapeHtml(log.action)}</strong></td>
            <td style="color:var(--text-muted);font-size:.85rem;">${escapeHtml(log.details)}</td>
          </tr>
        `,
      )
      .join('');
  }
  
  /* ============================
     MODALS / DELETE
     ============================ */
  function closeModal(id, event) {
    if (event && event.target !== document.getElementById(id)) return;
    document.getElementById(id)?.classList.add('hidden');
  }
  
  function confirmDelete(type, id) {
    const modal = document.getElementById('confirmModal');
    const message = document.getElementById('confirmMsg');
    if (!modal || !message) return;
  
    message.textContent = `Are you sure you want to delete this ${type}? This action cannot be undone.`;
  
    deleteHandler = () => {
      if (type === 'video') {
        const video = videos.find((item) => item.id === id);
        videos = videos.filter((item) => item.id !== id);
        normalizeOrder(videos);
        saveVideos();
        addLog('Delete Video', `${video?.title || 'Video'} deleted`);
      }
  
      if (type === 'tutorial') {
        const tutorial = tutorials.find((item) => item.id === id);
        tutorials = tutorials.filter((item) => item.id !== id);
        normalizeOrder(tutorials);
        saveTutorials();
        addLog('Delete Tutorial', `${tutorial?.title || 'Tutorial'} deleted`);
      }
  
      closeModal('confirmModal');
      refreshAll();
      toast(`${type} deleted`);
    };
  
    document.getElementById('confirmOkBtn').onclick = deleteHandler;
    modal.classList.remove('hidden');
  }
  
  /* ============================
     EXPORTS
     ============================ */
  function exportCSV(type = 'analytics') {
    let rows = [];
    let filename = 'analytics_export.csv';
  
    if (type === 'clicks') {
      rows = [['Button ID', 'Click Count', 'Page', 'Last Clicked'], ...getClickData().map((item) => [item.id, item.count, item.page, randomDate()])];
      filename = 'clicks_export.csv';
    } else if (type === 'videos') {
      rows = [['ID', 'Title', 'Description', 'URL', 'Order', 'Status'], ...videos.map((item) => [item.id, item.title, item.desc, item.url, item.order, item.status])];
      filename = 'videos_export.csv';
    } else if (type === 'tutorials') {
      rows = [['ID', 'Title', 'Text', 'URL', 'Image', 'Order', 'Status'], ...tutorials.map((item) => [item.id, item.title, item.text, item.url, item.img, item.order, item.status])];
      filename = 'tutorials_export.csv';
    } else {
      rows = [['Page', 'Avg Time (sec)', 'Sessions'], ...timingData.map((item) => [item.page, item.avg, item.sessions])];
      filename = 'analytics_export.csv';
    }
  
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
  
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  
    toast('CSV exported');
    addLog('Export CSV', filename);
  }
  
  /* ============================
     HELPERS
     ============================ */
  function normalizeOrder(list) {
    list
      .sort((a, b) => a.order - b.order)
      .forEach((item, index) => {
        item.order = index + 1;
      });
    return list;
  }
  
  function extractYouTubeId(url) {
    const match = url?.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : null;
  }
  
  function trimText(text, maxLength) {
    const safeText = text || '';
    return safeText.length > maxLength ? `${safeText.slice(0, maxLength)}…` : safeText;
  }
  
  function escapeHtml(value) {
    return String(value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }
  
  function randomDate() {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 7));
    return date.toLocaleDateString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  
  function formatDuration(seconds) {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const restSeconds = seconds % 60;
    return `${minutes}m ${restSeconds}s`;
  }
  
  function toast(message, type = 'success') {
    const el = document.getElementById('toast');
    if (!el) return;
  
    el.textContent = `${type === 'error' ? '❌' : '✅'} ${message}`;
    el.style.borderColor = type === 'error' ? 'rgba(239,68,68,.3)' : 'rgba(99,102,241,.3)';
    el.classList.remove('hidden');
  
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 3000);
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    checkSession();
  });
  
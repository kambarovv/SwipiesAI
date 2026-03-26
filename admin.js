/* ============================================================
   Swipies AI — Admin Panel JS
   Frontend-only mock. Backend devs: swap API_BASE endpoints
   for real data. All localStorage state is demo-only.
   ============================================================ */

   const API_BASE = '/api'; // Replace with your real backend URL

   /* ============================
      AUTH
      ============================ */
   const DEMO_USER = 'admin';
   const DEMO_PASS = 'admin123';
   
   function checkSession() {
     const token = sessionStorage.getItem('swipies_admin_token');
     if (token) showApp();
     else showLogin();
   }
   
   function showLogin() {
     document.getElementById('loginScreen').classList.remove('hidden');
     document.getElementById('app').classList.add('hidden');
   }
   
   function showApp() {
     document.getElementById('loginScreen').classList.add('hidden');
     document.getElementById('app').classList.remove('hidden');
     initApp();
   }
   
   function doLogin() {
     const user = document.getElementById('loginUser').value.trim();
     const pass = document.getElementById('loginPass').value;
     const err  = document.getElementById('loginError');
   
     // Demo check — replace with real JWT call:
     // fetch(`${API_BASE}/auth/login`, { method:'POST', body: JSON.stringify({user,pass}) })
     if (user === DEMO_USER && pass === DEMO_PASS) {
       sessionStorage.setItem('swipies_admin_token', 'demo_token_xyz');
       err.classList.add('hidden');
       addLog('Login', `Admin logged in from browser`);
       showApp();
     } else {
       err.classList.remove('hidden');
     }
   }
   
   function doLogout() {
     sessionStorage.removeItem('swipies_admin_token');
     showLogin();
     toast('Logged out successfully');
   }
   
   // Allow Enter key on login
   document.addEventListener('DOMContentLoaded', () => {
     ['loginUser','loginPass'].forEach(id => {
       document.getElementById(id)?.addEventListener('keydown', e => {
         if (e.key === 'Enter') doLogin();
       });
     });
     checkSession();
   });
   
   /* ============================
      NAVIGATION
      ============================ */
   const PAGE_TITLES = {
     dashboard: 'Dashboard',
     videos:    'Video Manager',
     tutorials: 'Tutorials',
     analytics: 'Analytics',
     clicks:    'Click Tracking',
     timings:   'Time on Page',
     logs:      'Action Logs',
   };
   
   function navigate(el) {
     event.preventDefault();
     const page = el.dataset.page;
     // Active nav
     document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
     el.classList.add('active');
     // Show page
     document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
     document.getElementById('page-' + page)?.classList.add('active');
     document.getElementById('pageTitle').textContent = PAGE_TITLES[page] || page;
     // Close sidebar on mobile
     document.getElementById('sidebar').classList.remove('open');
     // Render page data
     switch (page) {
       case 'dashboard': renderDashboard(); break;
       case 'videos':    renderVideos();    break;
       case 'tutorials': renderTutorials(); break;
       case 'analytics': renderAnalytics(); break;
       case 'clicks':    renderClicks();    break;
       case 'timings':   renderTimings();   break;
       case 'logs':      renderLogs();      break;
     }
   }
   
   function toggleSidebar() {
     document.getElementById('sidebar').classList.toggle('open');
   }
   
   function refreshAll() { /* re-render current page with new range */ }
   
   /* ============================
      INIT APP
      ============================ */
   function initApp() {
     renderDashboard();
   }
   
   /* ============================
      MOCK DATA STORES
      (Replace with real API calls)
      ============================ */
   
   let videos = JSON.parse(localStorage.getItem('swipies_videos') || 'null') || [
     { id:1, title:'How to Build Your Own Personal AI',       desc:'Learn the basics of setting up your account.',       url:'https://www.youtube.com/watch?v=hVew7fePeTk', thumb:'', order:1, status:'active' },
     { id:2, title:'Building a Voice-Enabled AI Assistant',   desc:'Add voice capabilities to your AI assistant.',       url:'https://www.youtube.com/watch?v=hVew7fePeTk', thumb:'', order:2, status:'active' },
     { id:3, title:'How to connect AI to Telegram',           desc:'Connect AI to telegram bot through Swipies AI.',     url:'https://www.youtube.com/watch?v=XQGU42kfP7A',  thumb:'', order:3, status:'active' },
     { id:4, title:'How to Add AI to an Android App',         desc:'Add AI to an Android App through Swipies AI.',       url:'https://www.youtube.com/watch?v=_FS8015g4PI',  thumb:'', order:4, status:'active' },
     { id:5, title:'Add AI to Your Website in 12 Minutes',    desc:'Connect AI to any website using simple tools.',      url:'https://www.youtube.com/watch?v=jYAtGC36fWM',  thumb:'', order:5, status:'active' },
     { id:6, title:'Presentation and Demo (EN)',              desc:'Swipies AI business model overview.',                url:'https://www.youtube.com/watch?v=50nTQn0LuSg',  thumb:'', order:6, status:'active' },
     { id:7, title:'Presentation and Demo (UZ)',              desc:'Swipies AI taqdimot va biznes modeli.',              url:'https://www.youtube.com/watch?v=FBPJ_FOx3XM',  thumb:'', order:7, status:'hidden' },
   ];
   
   let tutorials = JSON.parse(localStorage.getItem('swipies_tutorials') || 'null') || [
     { id:1, title:'Getting Started with Swipies AI',   text:'Step-by-step first tutorial.',                  url:'https://youtu.be/hVew7fePeTk', img:'', order:1, status:'active' },
     { id:2, title:'Advanced Customization',            text:'Deep-dive into model configuration.',           url:'https://youtu.be/XQGU42kfP7A', img:'', order:2, status:'active' },
     { id:3, title:'Integrate with Your Website',       text:'Embed your AI into any website.',               url:'https://youtu.be/jYAtGC36fWM', img:'', order:3, status:'hidden' },
   ];
   
   let actionLogs = JSON.parse(localStorage.getItem('swipies_logs') || '[]');
   
   function saveVideos() { localStorage.setItem('swipies_videos', JSON.stringify(videos)); }
   function saveTutorials() { localStorage.setItem('swipies_tutorials', JSON.stringify(tutorials)); }
   function saveLogs() { localStorage.setItem('swipies_logs', JSON.stringify(actionLogs)); }
   
   function addLog(action, details) {
     actionLogs.unshift({ ts: new Date().toISOString(), admin: 'admin', action, details });
     if (actionLogs.length > 200) actionLogs.pop();
     saveLogs();
   }
   
   /* ============================
      CHARTS REGISTRY
      ============================ */
   const charts = {};
   
   function destroyChart(id) {
     if (charts[id]) { charts[id].destroy(); delete charts[id]; }
   }
   
   const CHART_DEFAULTS = {
     color: '#9ca3af',
     font: { family: 'Inter' },
   };
   
   Chart.defaults.color = CHART_DEFAULTS.color;
   Chart.defaults.font  = CHART_DEFAULTS.font;
   
   const GRID_COLOR = 'rgba(255,255,255,.07)';
   const GRADIENT_COLORS = ['#6366f1','#ec4899','#8b5cf6','#10b981','#f59e0b','#3b82f6'];
   
   function makeGradient(ctx, color1, color2) {
     const g = ctx.createLinearGradient(0, 0, 0, 300);
     g.addColorStop(0, color1 + '88');
     g.addColorStop(1, color1 + '00');
     return g;
   }
   
   function last7Days() {
     return Array.from({length:7}, (_,i) => {
       const d = new Date(); d.setDate(d.getDate() - (6-i));
       return d.toLocaleDateString('en',{month:'short',day:'numeric'});
     });
   }
   
   function last30Days() {
     return Array.from({length:30}, (_,i) => {
       const d = new Date(); d.setDate(d.getDate() - (29-i));
       return d.toLocaleDateString('en',{month:'short',day:'numeric'});
     });
   }
   
   function randArr(n, min, max) {
     return Array.from({length:n}, () => Math.floor(Math.random()*(max-min)+min));
   }
   
   /* ============================
      DASHBOARD
      ============================ */
   function renderDashboard() {
     // Visits chart
     destroyChart('visitsChart');
     const vc = document.getElementById('visitsChart');
     if (vc) {
       const ctx = vc.getContext('2d');
       charts.visitsChart = new Chart(ctx, {
         type: 'line',
         data: {
           labels: last7Days(),
           datasets: [{
             label: 'Visits',
             data: randArr(7, 800, 4000),
             borderColor: '#6366f1',
             backgroundColor: makeGradient(ctx, '#6366f1', '#6366f100'),
             borderWidth: 2,
             fill: true,
             tension: .4,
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
   
     // Top buttons widget
     const topBtns = document.getElementById('topBtnsWidget');
     if (topBtns) {
       const data = [
         { label:'#getstarted', count:412 },
         { label:'#freeTrial',  count:305 },
         { label:'#demo',       count:287 },
         { label:'#login',      count:214 },
         { label:'#pricing-cta',count:198 },
       ];
       const max = data[0].count;
       topBtns.innerHTML = '<div class="mini-list">' + data.map(d => `
         <div class="progress-row">
           <div class="progress-label"><span>${d.label}</span><span>${d.count}</span></div>
           <div class="progress-track"><div class="progress-fill" style="width:${Math.round(d.count/max*100)}%"></div></div>
         </div>`).join('') + '</div>';
     }
   
     // Recent events
     const re = document.getElementById('recentEventsWidget');
     if (re) {
       const evColors = { button_click:'#6366f1', page_open:'#10b981', video_play:'#ec4899', scroll:'#f59e0b' };
       const evts = [
         { type:'button_click', detail:'#getstarted on /',        time:'2 min ago' },
         { type:'page_open',    detail:'/tutorials opened',       time:'5 min ago' },
         { type:'video_play',   detail:'Video #3 played',         time:'8 min ago' },
         { type:'button_click', detail:'#demo on /pricing',       time:'12 min ago' },
         { type:'scroll',       detail:'75% scroll on /',         time:'15 min ago' },
         { type:'page_open',    detail:'/ opened',                time:'18 min ago' },
       ];
       re.innerHTML = evts.map(e => `
         <div class="event-item">
           <div class="event-dot" style="background:${evColors[e.type]||'#6366f1'}"></div>
           <div>
             <div class="event-type">${e.type.replace('_',' ')}</div>
             <div class="event-meta">${e.detail} · ${e.time}</div>
           </div>
         </div>`).join('');
     }
   
     // Last videos
     const lv = document.getElementById('lastVideosWidget');
     if (lv) {
       lv.innerHTML = '<div class="mini-list">' + videos.slice(0,5).map(v => `
         <div class="mini-item">
           <span>${v.title.substring(0,38)}${v.title.length>38?'…':''}</span>
           <span class="badge badge-${v.status}">${v.status}</span>
         </div>`).join('') + '</div>';
     }
   }
   
   /* ============================
      VIDEO MANAGER
      ============================ */
   function renderVideos() {
     const q   = (document.getElementById('videoSearch')?.value || '').toLowerCase();
     const tbody = document.getElementById('videoTbody');
     if (!tbody) return;
   
     const filtered = videos.filter(v =>
       v.title.toLowerCase().includes(q) || v.desc.toLowerCase().includes(q)
     ).sort((a,b) => a.order - b.order);
   
     tbody.innerHTML = filtered.length ? filtered.map(v => {
       const eid = extractYTId(v.url);
       const thumbSrc = v.thumb || (eid ? `https://img.youtube.com/vi/${eid}/mqdefault.jpg` : '');
       return `
       <tr>
         <td style="width:60px;text-align:center">
           <div style="display:flex;flex-direction:column;gap:2px;align-items:center">
             <button class="btn-icon" onclick="moveVideo(${v.id},-1)" title="Move up">▲</button>
             <span style="font-size:.8rem;color:var(--text-muted)">${v.order}</span>
             <button class="btn-icon" onclick="moveVideo(${v.id},1)" title="Move down">▼</button>
           </div>
         </td>
         <td class="thumb-cell">${thumbSrc
           ? `<img src="${thumbSrc}" alt="" loading="lazy" onerror="this.parentNode.innerHTML='<div class=thumb-placeholder>🎬</div>'">`
           : '<div class="thumb-placeholder">🎬</div>'}</td>
         <td><strong>${escHtml(v.title)}</strong></td>
         <td style="max-width:220px;color:var(--text-muted);font-size:.82rem">${escHtml(v.desc.substring(0,80))}${v.desc.length>80?'…':''}</td>
         <td><span class="badge badge-${v.status}">${v.status}</span></td>
         <td>
           <div class="action-btns">
             <button class="btn-icon" onclick="openVideoModal(${v.id})" title="Edit">✏️</button>
             <button class="btn-icon" onclick="toggleVideoStatus(${v.id})" title="Toggle status">👁</button>
             <button class="btn-icon danger" onclick="confirmDelete('video', ${v.id})" title="Delete">🗑</button>
           </div>
         </td>
       </tr>`;
     }).join('')
     : '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text-muted)">No videos found</td></tr>';
   }
   
   function extractYTId(url) {
     const m = url?.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
     return m ? m[1] : null;
   }
   
   function openVideoModal(id) {
     const modal = document.getElementById('videoModal');
     modal.classList.remove('hidden');
   
     if (id) {
       const v = videos.find(x => x.id === id);
       if (!v) return;
       document.getElementById('videoModalTitle').textContent = 'Edit Video';
       document.getElementById('v-id').value    = v.id;
       document.getElementById('v-title').value = v.title;
       document.getElementById('v-desc').value  = v.desc;
       document.getElementById('v-url').value   = v.url;
       document.getElementById('v-thumb').value = v.thumb;
       document.getElementById('v-order').value = v.order;
       document.getElementById('v-status').value= v.status;
     } else {
       document.getElementById('videoModalTitle').textContent = 'Add Video';
       document.getElementById('v-id').value    = '';
       document.getElementById('v-title').value = '';
       document.getElementById('v-desc').value  = '';
       document.getElementById('v-url').value   = '';
       document.getElementById('v-thumb').value = '';
       document.getElementById('v-order').value = videos.length + 1;
       document.getElementById('v-status').value= 'active';
     }
   }
   
   function saveVideo() {
     const id     = document.getElementById('v-id').value;
     const title  = document.getElementById('v-title').value.trim();
     const url    = document.getElementById('v-url').value.trim();
   
     if (!title) return toast('Title is required', 'error');
     if (!url)   return toast('YouTube URL is required', 'error');
   
     const data = {
       title,
       desc:   document.getElementById('v-desc').value.trim(),
       url,
       thumb:  document.getElementById('v-thumb').value.trim(),
       order:  parseInt(document.getElementById('v-order').value) || videos.length + 1,
       status: document.getElementById('v-status').value,
     };
   
     // TODO: replace with API call
     // fetch(`${API_BASE}/videos${id?`/${id}`:''}`, { method: id?'PUT':'POST', body: JSON.stringify(data) })
   
     if (id) {
       const idx = videos.findIndex(v => v.id === parseInt(id));
       if (idx > -1) {
         const oldOrder = videos[idx].order;
         const newOrder = data.order;
         if (oldOrder !== newOrder) {
           // Shift other videos to make room for the new position
           videos.forEach(v => {
             if (v.id === parseInt(id)) return;
             if (newOrder < oldOrder) {
               // Moving up: push down videos between newOrder and oldOrder-1
               if (v.order >= newOrder && v.order < oldOrder) v.order += 1;
             } else {
               // Moving down: pull up videos between oldOrder+1 and newOrder
               if (v.order > oldOrder && v.order <= newOrder) v.order -= 1;
             }
           });
         }
         videos[idx] = { ...videos[idx], ...data };
         addLog('Edit Video', `"${title}" updated`);
       }
     } else {
       const newId = Date.now();
       // Shift all videos at or after the chosen order down by 1
       videos.forEach(v => { if (v.order >= data.order) v.order += 1; });
       videos.push({ id: newId, ...data });
       addLog('Add Video', `"${title}" added`);
     }
   
     saveVideos();
     closeModal('videoModal');
     renderVideos();
     toast(id ? 'Video updated!' : 'Video added!');
   }
   
   function toggleVideoStatus(id) {
     const v = videos.find(x => x.id === id);
     if (!v) return;
     v.status = v.status === 'active' ? 'hidden' : 'active';
     saveVideos();
     renderVideos();
     addLog('Toggle Video', `"${v.title}" set to ${v.status}`);
     toast(`Video ${v.status === 'active' ? 'shown' : 'hidden'}`);
   }
   
   function moveVideo(id, dir) {
     const sorted = [...videos].sort((a,b) => a.order - b.order);
     const idx = sorted.findIndex(v => v.id === id);
     const swapIdx = idx + dir;
     if (swapIdx < 0 || swapIdx >= sorted.length) return;
     [sorted[idx].order, sorted[swapIdx].order] = [sorted[swapIdx].order, sorted[idx].order];
     saveVideos();
     renderVideos();
   }
   
   /* ============================
      TUTORIALS MANAGER
      ============================ */
   function renderTutorials() {
     const q     = (document.getElementById('tutSearch')?.value || '').toLowerCase();
     const tbody = document.getElementById('tutTbody');
     if (!tbody) return;
   
     const filtered = tutorials.filter(t =>
       t.title.toLowerCase().includes(q) || t.text.toLowerCase().includes(q)
     ).sort((a,b) => a.order - b.order);
   
     tbody.innerHTML = filtered.length ? filtered.map(t => `
       <tr>
         <td style="width:60px;text-align:center">
           <div style="display:flex;flex-direction:column;gap:2px;align-items:center">
             <button class="btn-icon" onclick="moveTut(${t.id},-1)">▲</button>
             <span style="font-size:.8rem;color:var(--text-muted)">${t.order}</span>
             <button class="btn-icon" onclick="moveTut(${t.id},1)">▼</button>
           </div>
         </td>
         <td><strong>${escHtml(t.title)}</strong><div style="font-size:.78rem;color:var(--text-muted);margin-top:.2rem">${escHtml((t.text||'').substring(0,60))}${(t.text||'').length>60?'…':''}</div></td>
         <td style="font-size:.8rem;color:var(--text-muted)">${t.url ? `<a href="${t.url}" target="_blank" style="color:var(--primary)">▶ Watch</a>` : '—'}</td>
         <td><span class="badge badge-${t.status}">${t.status}</span></td>
         <td>
           <div class="action-btns">
             <button class="btn-icon" onclick="openTutModal(${t.id})">✏️</button>
             <button class="btn-icon" onclick="toggleTutStatus(${t.id})">👁</button>
             <button class="btn-icon danger" onclick="confirmDelete('tutorial', ${t.id})">🗑</button>
           </div>
         </td>
       </tr>`).join('')
     : '<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text-muted)">No tutorials found</td></tr>';
   }
   
   function openTutModal(id) {
     const modal = document.getElementById('tutModal');
     modal.classList.remove('hidden');
   
     if (id) {
       const t = tutorials.find(x => x.id === id);
       if (!t) return;
       document.getElementById('tutModalTitle').textContent = 'Edit Tutorial';
       document.getElementById('t-id').value    = t.id;
       document.getElementById('t-title').value = t.title;
       document.getElementById('t-text').value  = t.text;
       document.getElementById('t-url').value   = t.url;
       document.getElementById('t-img').value   = t.img;
       document.getElementById('t-order').value = t.order;
       document.getElementById('t-status').value= t.status;
     } else {
       document.getElementById('tutModalTitle').textContent = 'Add Tutorial';
       ['t-id','t-title','t-text','t-url','t-img'].forEach(id => document.getElementById(id).value = '');
       document.getElementById('t-order').value  = tutorials.length + 1;
       document.getElementById('t-status').value = 'active';
     }
   }
   
   function saveTutorial() {
     const id    = document.getElementById('t-id').value;
     const title = document.getElementById('t-title').value.trim();
     if (!title) return toast('Title is required', 'error');
   
     const data = {
       title,
       text:   document.getElementById('t-text').value.trim(),
       url:    document.getElementById('t-url').value.trim(),
       img:    document.getElementById('t-img').value.trim(),
       order:  parseInt(document.getElementById('t-order').value) || tutorials.length + 1,
       status: document.getElementById('t-status').value,
     };
   
     // TODO: fetch(`${API_BASE}/tutorials${id?`/${id}`:''}`, { method:id?'PUT':'POST', body:JSON.stringify(data) })
   
     if (id) {
       const idx = tutorials.findIndex(t => t.id === parseInt(id));
       if (idx > -1) {
         const oldOrder = tutorials[idx].order;
         const newOrder = data.order;
         if (oldOrder !== newOrder) {
           tutorials.forEach(t => {
             if (t.id === parseInt(id)) return;
             if (newOrder < oldOrder) {
               if (t.order >= newOrder && t.order < oldOrder) t.order += 1;
             } else {
               if (t.order > oldOrder && t.order <= newOrder) t.order -= 1;
             }
           });
         }
         tutorials[idx] = { ...tutorials[idx], ...data };
         addLog("Edit Tutorial", `"${title}" updated`);
       }
     } else {
       tutorials.forEach(t => { if (t.order >= data.order) t.order += 1; });
       tutorials.push({ id: Date.now(), ...data });
       addLog("Add Tutorial", `"${title}" added`);
     }
   
     saveTutorials();
     closeModal('tutModal');
     renderTutorials();
     toast(id ? 'Tutorial updated!' : 'Tutorial added!');
   }
   
   function toggleTutStatus(id) {
     const t = tutorials.find(x => x.id === id);
     if (!t) return;
     t.status = t.status === 'active' ? 'hidden' : 'active';
     saveTutorials();
     renderTutorials();
     toast(`Tutorial ${t.status === 'active' ? 'shown' : 'hidden'}`);
   }
   
   function moveTut(id, dir) {
     const sorted = [...tutorials].sort((a,b) => a.order - b.order);
     const idx = sorted.findIndex(t => t.id === id);
     const swapIdx = idx + dir;
     if (swapIdx < 0 || swapIdx >= sorted.length) return;
     [sorted[idx].order, sorted[swapIdx].order] = [sorted[swapIdx].order, sorted[idx].order];
     saveTutorials();
     renderTutorials();
   }
   
   /* ============================
      ANALYTICS
      ============================ */
   function renderAnalytics() {
     // Country chart
     destroyChart('countryChart');
     const cc = document.getElementById('countryChart');
     if (cc) {
       charts.countryChart = new Chart(cc, {
         type: 'bar',
         data: {
           labels: ['Uzbekistan','Russia','USA','Kazakhstan','Germany','Turkey','Ukraine'],
           datasets: [{
             label: 'Users',
             data: [4821, 3200, 2100, 1800, 980, 750, 620],
             backgroundColor: GRADIENT_COLORS,
             borderRadius: 6,
           }],
         },
         options: {
           indexAxis: 'y',
           plugins: { legend: { display:false } },
           scales: {
             x: { grid: { color: GRID_COLOR } },
             y: { grid: { color: 'transparent' } },
           },
         },
       });
     }
   
     // Device chart
     destroyChart('deviceChart');
     const dc = document.getElementById('deviceChart');
     if (dc) {
       charts.deviceChart = new Chart(dc, {
         type: 'doughnut',
         data: {
           labels: ['Mobile','Desktop','Tablet'],
           datasets: [{
             data: [54, 38, 8],
             backgroundColor: ['#6366f1','#ec4899','#8b5cf6'],
             borderColor: 'transparent',
             hoverOffset: 6,
           }],
         },
         options: {
           plugins: {
             legend: { position: 'bottom', labels: { padding: 20 } },
           },
           cutout: '65%',
         },
       });
     }
   
     // DAU chart
     destroyChart('dauChart');
     const dau = document.getElementById('dauChart');
     if (dau) {
       const ctx = dau.getContext('2d');
       charts.dauChart = new Chart(ctx, {
         type: 'line',
         data: {
           labels: last30Days(),
           datasets: [{
             label: 'DAU',
             data: randArr(30, 400, 1200),
             borderColor: '#ec4899',
             backgroundColor: makeGradient(ctx, '#ec4899', '#ec489900'),
             borderWidth: 2, fill: true, tension: .4, pointRadius: 0,
           }],
         },
         options: {
           plugins: { legend: { display:false } },
           scales: {
             x: { grid: { color: GRID_COLOR }, ticks: { maxTicksLimit: 8 } },
             y: { grid: { color: GRID_COLOR } },
           },
         },
       });
     }
   }
   
   /* ============================
      CLICK TRACKING
      ============================ */
   const clickData = [
     { id:'#getstarted', count:412, page:'/' },
     { id:'#freeTrial',  count:305, page:'/' },
     { id:'#demo',       count:287, page:'/' },
     { id:'#login',      count:214, page:'/' },
     { id:'#pricing-cta',count:198, page:'/pricing' },
     { id:'#startBuild', count:163, page:'/' },
     { id:'#getStarted', count:142, page:'/tutorials' },
     { id:'#apply-fe',   count: 88, page:'/team' },
   ];
   
   function renderClicks() {
     // Top buttons chart
     destroyChart('topBtnsChart');
     const tc = document.getElementById('topBtnsChart');
     if (tc) {
       charts.topBtnsChart = new Chart(tc, {
         type: 'bar',
         data: {
           labels: clickData.slice(0,6).map(d => d.id),
           datasets: [{
             label: 'Clicks',
             data: clickData.slice(0,6).map(d => d.count),
             backgroundColor: GRADIENT_COLORS,
             borderRadius: 6,
           }],
         },
         options: {
           plugins: { legend: { display:false } },
           scales: {
             x: { grid: { color:'transparent' } },
             y: { grid: { color: GRID_COLOR } },
           },
         },
       });
     }
   
     // Clicks by page
     destroyChart('clicksByPageChart');
     const bpc = document.getElementById('clicksByPageChart');
     if (bpc) {
       charts.clicksByPageChart = new Chart(bpc, {
         type: 'doughnut',
         data: {
           labels: ['/','  /tutorials','  /pricing','  /team'],
           datasets: [{
             data: [1621, 487, 312, 88],
             backgroundColor: ['#6366f1','#ec4899','#8b5cf6','#10b981'],
             borderColor: 'transparent',
             hoverOffset: 6,
           }],
         },
         options: {
           plugins: { legend: { position:'bottom', labels: { padding:16 } } },
           cutout: '60%',
         },
       });
     }
   
     // Clicks per day
     destroyChart('clicksPerDayChart');
     const cpd = document.getElementById('clicksPerDayChart');
     if (cpd) {
       const ctx = cpd.getContext('2d');
       charts.clicksPerDayChart = new Chart(ctx, {
         type: 'bar',
         data: {
           labels: last7Days(),
           datasets: [{
             label: 'Clicks',
             data: randArr(7, 200, 600),
             backgroundColor: '#6366f188',
             borderColor: '#6366f1',
             borderWidth: 1,
             borderRadius: 4,
           }],
         },
         options: {
           plugins: { legend: { display:false } },
           scales: {
             x: { grid: { color:'transparent' } },
             y: { grid: { color: GRID_COLOR } },
           },
         },
       });
     }
   
     // Table
     const tbody = document.getElementById('clicksTableBody');
     if (tbody) {
       tbody.innerHTML = clickData.map(d => `
         <tr>
           <td><code style="color:#a5b4fc">${d.id}</code></td>
           <td><strong>${d.count}</strong></td>
           <td>${d.page}</td>
           <td style="color:var(--text-muted)">${randomDate()}</td>
         </tr>`).join('');
     }
   }
   
   /* ============================
      TIME ON PAGE
      ============================ */
   const timingData = [
     { page:'/',           avg:32,   sessions:3214 },
     { page:'/tutorials',  avg:128,  sessions:1840 },
     { page:'/pricing',    avg:18,   sessions: 920 },
     { page:'/team',       avg:22,   sessions: 310 },
     { page:'/terms',      avg:14,   sessions:  84 },
   ];
   
   function renderTimings() {
     destroyChart('timeChart');
     const tc = document.getElementById('timeChart');
     if (tc) {
       charts.timeChart = new Chart(tc, {
         type: 'bar',
         data: {
           labels: timingData.map(d => d.page),
           datasets: [{
             label: 'Avg Time (sec)',
             data: timingData.map(d => d.avg),
             backgroundColor: ['#6366f1','#ec4899','#8b5cf6','#10b981','#f59e0b'],
             borderRadius: 6,
           }],
         },
         options: {
           plugins: { legend: { display:false } },
           scales: {
             x: { grid: { color:'transparent' } },
             y: { grid: { color: GRID_COLOR }, title: { display:true, text:'Seconds' } },
           },
         },
       });
     }
   
     const tbody = document.getElementById('timingsTbody');
     if (tbody) {
       tbody.innerHTML = timingData.map(d => {
         const trend = Math.random() > .5 ? '<span style="color:#34d399">↑ +5%</span>' : '<span style="color:#f87171">↓ -3%</span>';
         return `<tr>
           <td><code style="color:#a5b4fc">${d.page}</code></td>
           <td><strong>${fmtTime(d.avg)}</strong></td>
           <td style="color:var(--text-muted)">${d.sessions.toLocaleString()}</td>
           <td>${trend}</td>
         </tr>`;
       }).join('');
     }
   }
   
   function fmtTime(sec) {
     if (sec < 60) return `${sec}s`;
     const m = Math.floor(sec/60), s = sec%60;
     return `${m}m ${s}s`;
   }
   
   /* ============================
      LOGS
      ============================ */
   function renderLogs() {
     const q     = (document.getElementById('logSearch')?.value || '').toLowerCase();
     const tbody = document.getElementById('logsTbody');
     if (!tbody) return;
   
     const filtered = actionLogs.filter(l =>
       l.action.toLowerCase().includes(q) ||
       l.details.toLowerCase().includes(q) ||
       l.admin.toLowerCase().includes(q)
     );
   
     if (!filtered.length) {
       tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:2rem;color:var(--text-muted)">No logs yet</td></tr>';
       return;
     }
   
     tbody.innerHTML = filtered.map(l => `
       <tr>
         <td style="color:var(--text-muted);font-size:.8rem;white-space:nowrap">${new Date(l.ts).toLocaleString()}</td>
         <td><span class="badge badge-active">${l.admin}</span></td>
         <td><strong>${l.action}</strong></td>
         <td style="color:var(--text-muted);font-size:.85rem">${escHtml(l.details)}</td>
       </tr>`).join('');
   }
   
   /* ============================
      MODALS
      ============================ */
   function closeModal(id, e) {
     if (e && e.target !== document.getElementById(id)) return;
     document.getElementById(id)?.classList.add('hidden');
   }
   
   // Close on Escape key
   document.addEventListener('keydown', e => {
     if (e.key === 'Escape') {
       ['videoModal','tutModal','confirmModal'].forEach(id => {
         document.getElementById(id)?.classList.add('hidden');
       });
     }
   });
   
   let _deleteCallback = null;
   
   function confirmDelete(type, id) {
     const modal = document.getElementById('confirmModal');
     document.getElementById('confirmMsg').textContent =
       `Are you sure you want to delete this ${type}? This action cannot be undone.`;
     _deleteCallback = () => {
       if (type === 'video') {
         const v = videos.find(x => x.id === id);
         videos = videos.filter(x => x.id !== id);
         saveVideos();
         renderVideos();
         addLog('Delete Video', `"${v?.title}" deleted`);
         toast('Video deleted');
       } else if (type === 'tutorial') {
         const t = tutorials.find(x => x.id === id);
         tutorials = tutorials.filter(x => x.id !== id);
         saveTutorials();
         renderTutorials();
         addLog('Delete Tutorial', `"${t?.title}" deleted`);
         toast('Tutorial deleted');
       }
       closeModal('confirmModal');
     };
     document.getElementById('confirmOkBtn').onclick = _deleteCallback;
     modal.classList.remove('hidden');
   }
   
   /* ============================
      EXPORT CSV
      ============================ */
   function exportCSV(type) {
     let rows, filename;
   
     if (type === 'clicks') {
       rows = [['Button ID','Click Count','Page','Date'], ...clickData.map(d => [d.id, d.count, d.page, randomDate()])];
       filename = 'clicks_export.csv';
     } else {
       rows = [['Page','Avg Time (sec)','Sessions'], ...timingData.map(d => [d.page, d.avg, d.sessions])];
       filename = 'analytics_export.csv';
     }
   
     const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
     const blob = new Blob([csv], { type:'text/csv' });
     const a = document.createElement('a');
     a.href = URL.createObjectURL(blob);
     a.download = filename;
     a.click();
     toast('CSV exported!');
     addLog('Export CSV', filename);
   }
   
   /* ============================
      HELPERS
      ============================ */
   function escHtml(str) {
     return (str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
   }
   
   function randomDate() {
     const d = new Date();
     d.setDate(d.getDate() - Math.floor(Math.random()*7));
     return d.toLocaleDateString('en', { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
   }
   
   let toastTimer;
   function toast(msg, type='success') {
     const el = document.getElementById('toast');
     el.textContent = (type === 'error' ? '❌ ' : '✅ ') + msg;
     el.style.borderColor = type === 'error' ? 'rgba(239,68,68,.3)' : 'rgba(99,102,241,.3)';
     el.classList.remove('hidden');
     clearTimeout(toastTimer);
     toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
   }
/* ============================================================
   Second Brain — Floating Island Vault App
   Clean Multi-Vault + Daily Tasks + Notes + Safe + Weekly Report
   ============================================================ */

(() => {
  'use strict';

  const STORE_KEY = 'nexus_vault_store_v2';
  const LEGACY_KEY = 'nexus_vault_state_v1';
  const CATEGORIES = ['Projects', 'Research', 'Ideas', 'Conversations', 'Reflections', 'Knowledge Base'];
  const FOLDER_TO_CAT = { Projects: 'Projects', Resources: 'Research', Inbox: 'Ideas', Areas: 'Knowledge Base', Archive: 'Reflections' };

  const todayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return todayStr(d); };
  const shortDate = (s) => parseDate(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const getMonday = (s) => { const d = parseDate(s); const day = d.getDay(); d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day)); return todayStr(d); };
  const weekDates = (mon) => Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const isoWeek = (mon) => {
    const d = parseDate(mon), t = new Date(d.valueOf()); t.setDate(t.getDate() - ((d.getDay() + 6) % 7) + 3);
    const ft = new Date(t.getFullYear(), 0, 4);
    return `${t.getFullYear()}-W${String(1 + Math.round(((t - ft) / 86400000 - 3 + ((ft.getDay() + 6) % 7)) / 7)).padStart(2, '0')}`;
  };
  const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const safeUrl = (u) => { try { const p = new URL(u, location.href); return /^https?:|^mailto:/.test(p.protocol) ? p.href : '#'; } catch { return '#'; } };
  const debounce = (fn, ms = 220) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const download = (name, text, mime = 'text/plain;charset=utf-8') => {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type: mime }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  // Web Crypto AES-256-GCM
  const hasCrypto = () => !!(window.crypto && window.crypto.subtle);
  const toB64 = (b) => btoa(String.fromCharCode(...b));
  const fromB64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function getKey(pass, salt) {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function encryptJson(obj, pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const buf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await getKey(pass, salt), new TextEncoder().encode(JSON.stringify(obj)));
    return { salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(buf)) };
  }
  async function decryptJson(payload, pass) {
    const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(payload.iv) }, await getKey(pass, fromB64(payload.salt)), fromB64(payload.data));
    return JSON.parse(new TextDecoder().decode(buf));
  }

  function normalizeNote(n) {
    const cat = CATEGORIES.includes(n.category) ? n.category : (FOLDER_TO_CAT[n.folder] || 'Knowledge Base');
    return { id: n.id || uid('n'), title: n.title || 'Untitled', category: cat, source: n.source || '', tags: Array.isArray(n.tags) ? n.tags : [], pinned: !!n.pinned, createdAt: n.createdAt || todayStr(), updatedAt: n.updatedAt || todayStr(), body: n.body || '' };
  }
  function normalizeData(d) {
    return {
      settings: { name: '', theme: 'dark', ...(d?.settings || {}) },
      tasks: Array.isArray(d?.tasks) ? d.tasks : [],
      habits: Array.isArray(d?.habits) ? d.habits : [],
      habitLogs: d?.habitLogs || {},
      journals: d?.journals || {},
      notes: (Array.isArray(d?.notes) ? d.notes : []).map(normalizeNote),
      vault: { encrypted: false, payload: null, items: [], ...(d?.vault || {}) },
      weeklyReflections: d?.weeklyReflections || {}
    };
  }

  function createSeedData(template = 'starter') {
    const t = todayStr(), d1 = addDays(t, -1), d2 = addDays(t, -2), d3 = addDays(t, -3);
    if (template === 'blank') return normalizeData({});
    return normalizeData({
      tasks: [
        { id: uid('t'), title: 'Plan top 3 priorities', date: t, done: true, priority: 'high', category: 'Work', minutes: 15, notes: '' },
        { id: uid('t'), title: '45-min deep focus session', date: t, done: false, priority: 'high', category: 'Learning', minutes: 45, notes: '' },
        { id: uid('t'), title: '30-min walk or exercise', date: t, done: false, priority: 'medium', category: 'Health', minutes: 30, notes: '' },
        { id: uid('t'), title: 'Review Weekly Report', date: d1, done: true, priority: 'medium', category: 'Personal', minutes: 20, notes: '' },
        { id: uid('t'), title: 'Read 20 pages', date: d2, done: true, priority: 'low', category: 'Learning', minutes: 30, notes: '' }
      ],
      habits: [{ id: 'h1', name: 'Deep Work' }, { id: 'h2', name: 'Exercise' }, { id: 'h3', name: 'Reading' }, { id: 'h4', name: 'Water (2L)' }],
      habitLogs: { [t]: { h1: true, h4: true }, [d1]: { h1: true, h2: true, h3: true, h4: true }, [d2]: { h1: true, h3: true, h4: true } },
      journals: { [t]: { mood: 'good', energy: 4, wins: 'Organized my Floating Island Vault.', gratitude: '' } },
      notes: [
        { id: 'n_otter', title: 'Otter', category: 'Ideas', source: 'Meeting Transcript', pinned: true, tags: ['ideas'], createdAt: d1, updatedAt: t, body: '# Meeting Transcript · Otter\n\nKey ideas captured.\n\nLinked: [[Granol]], [[Research]]' },
        { id: 'n_granol', title: 'Granol', category: 'Conversations', source: 'Meeting Transcript', pinned: true, tags: ['team'], createdAt: d2, updatedAt: d1, body: '# Meeting Transcript · Granol\n\nFollow-up notes.\n\nSee [[Figma]] and [[Research]].' },
        { id: 'n_apple', title: 'Research', category: 'Knowledge Base', source: 'Apple Notes', pinned: false, tags: ['research'], createdAt: d3, updatedAt: t, body: '# Apple Notes · Research\n\nSynthesized insights.\n\nLinked: [[Otter]]' },
        { id: 'n_reel', title: 'IG Reel', category: 'Research', source: 'Video Transcript', pinned: false, tags: ['video'], createdAt: d2, updatedAt: t, body: '# Video Transcript · IG Reel\n\nInspiration notes.' },
        { id: 'n_figma', title: 'Figma', category: 'Projects', source: 'Workbench', pinned: false, tags: ['design'], createdAt: d3, updatedAt: d1, body: '# Workbench · Figma\n\nProject milestones.' },
        { id: 'n_ref', title: 'Sunday Reflection', category: 'Reflections', source: 'Journal', pinned: false, tags: ['weekly'], createdAt: t, updatedAt: t, body: '# Sunday Reflection\n\nWeekly wins and lessons.' }
      ],
      vault: { encrypted: false, payload: null, items: [{ id: uid('v'), title: 'Personal Goals', category: 'Goals', content: 'Consistent daily progress.', updatedAt: t }] }
    });
  }

  function makeVault({ name, description = '', template = 'blank', data = null }) {
    return { id: uid('vault'), name: name.trim() || 'Untitled Vault', role: description.trim(), createdAt: todayStr(), data: data ? normalizeData(data) : createSeedData(template) };
  }

  function loadStore() {
    try {
      const r2 = localStorage.getItem(STORE_KEY);
      if (r2) {
        const p = JSON.parse(r2);
        if (p?.profiles?.length) {
          p.profiles.forEach(x => { x.data = normalizeData(x.data); });
          if (!p.profiles.some(x => x.id === p.activeProfileId)) p.activeProfileId = p.profiles[0].id;
          p.globalSettings = { autoFloat: true, ...(p.globalSettings || {}) };
          return p;
        }
      }
      const r1 = localStorage.getItem(LEGACY_KEY);
      if (r1) {
        const v = makeVault({ name: 'Personal Vault', data: JSON.parse(r1) });
        const s = { version: 2, activeProfileId: v.id, globalSettings: { autoFloat: true }, profiles: [v] };
        localStorage.setItem(STORE_KEY, JSON.stringify(s)); return s;
      }
    } catch {}
    const v = makeVault({ name: 'Personal Vault', description: 'Main Island', template: 'starter' });
    const s = { version: 2, activeProfileId: v.id, globalSettings: { autoFloat: true }, profiles: [v] };
    localStorage.setItem(STORE_KEY, JSON.stringify(s)); return s;
  }

  let store = loadStore();
  let activeVault = store.profiles.find(p => p.id === store.activeProfileId) || store.profiles[0];
  let state = activeVault.data;
  let selDate = todayStr(), selMonday = getMonday(todayStr());
  let taskFilter = 'all', activeCategory = 'All', panelNotesCat = 'All';
  let selectedNodeId = null, inspPreview = false, activePanel = null;
  let safePass = null, safeCache = null;

  const scene = new window.SecondBrain3D(
    document.getElementById('worldCanvas'),
    document.getElementById('nodeLabelsLayer'),
    document.getElementById('worldTooltip'),
    { onSelectNode: (id) => openInspector(id) }
  );

  const isSafeLocked = () => state.vault.encrypted && safeCache === null;
  const getSafeItems = () => state.vault.encrypted ? (safeCache || []) : (state.vault.items || []);
  const wikiLinks = (txt) => { const o = [], r = /\[\[([^\[\]]+)\]\]/g; let m; while ((m = r.exec(txt || ''))) { const t = m[1].split('|')[0].trim(); if (t) o.push(t); } return [...new Set(o)]; };

  let dbConnected = false;
  let dbMeta = null;

  function renderDbStatus() {
    const badge = document.getElementById('dbStatusBadge');
    const info = document.getElementById('dbInfoText');
    const bBtn = document.getElementById('dbBackupNowBtn');
    const sBtn = document.getElementById('dbSyncNowBtn');
    const dBtn = document.getElementById('dbDownloadBtn');
    if (!badge || !info) return;
    if (dbConnected && dbMeta) {
      const kb = ((dbMeta.sizeBytes || 0) / 1024).toFixed(1);
      const c = dbMeta.counts || {};
      badge.textContent = 'SQLite Connected';
      badge.style.color = 'var(--success)';
      info.innerHTML = `Saving directly to <code>${esc(dbMeta.relativePath || 'database/vault.db')}</code> (${kb} KB) — ${c.vaults || 0} vault(s), ${c.notes || 0} note(s), ${c.tasks || 0} task(s).`;
      bBtn.disabled = false; sBtn.disabled = false; dBtn.disabled = false;
    } else {
      badge.textContent = 'Browser Mode';
      badge.style.color = 'var(--warning)';
      info.innerHTML = `Currently saving in browser <code>localStorage</code>. To save to a real SQLite database file on disk (<code>database/vault.db</code>), double-click <code>Start-Vault.bat</code>.`;
      bBtn.disabled = true; sBtn.disabled = true; dBtn.disabled = true;
    }
  }

  async function refreshBackupsList() {
    const el = document.getElementById('dbBackupsList');
    if (!el || !dbConnected) return;
    try {
      const res = await fetch('/api/backups', { cache: 'no-store' });
      const data = await res.json();
      const list = (data.backups || []).slice(0, 6);
      el.innerHTML = list.length
        ? `<strong>Recent disk backups (<code>database/backups/</code>):</strong> ` + list.map(f => `${esc(f.name)} (${(f.sizeBytes/1024).toFixed(1)} KB)`).join(' · ')
        : 'No disk backups yet — click "Save Disk Backup" to create a snapshot.';
    } catch {}
  }

  const pushStoreToDb = debounce(async () => {
    if (!dbConnected) return;
    try {
      const res = await fetch('/api/store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(store)
      });
      if (res.ok) {
        dbMeta = await res.json();
        renderDbStatus();
      }
    } catch {
      dbConnected = false;
      renderDbStatus();
    }
  }, 250);

  async function pushStoreNow() {
    if (!dbConnected) return;
    const res = await fetch('/api/store', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(store)
    });
    if (res.ok) {
      dbMeta = await res.json();
      renderDbStatus();
    }
  }

  async function initLocalDatabase() {
    if (location.protocol === 'file:') {
      renderDbStatus();
      return;
    }
    try {
      const h = await fetch('/api/health', { cache: 'no-store' });
      if (!h.ok) throw new Error('offline');
      dbMeta = await h.json();
      dbConnected = true;

      const sRes = await fetch('/api/store', { cache: 'no-store' });
      const sJson = await sRes.json();
      if (sJson.ok && !sJson.empty && sJson.store?.profiles?.length) {
        store = sJson.store;
        store.profiles.forEach(p => { p.data = normalizeData(p.data); });
        activeVault = store.profiles.find(p => p.id === store.activeProfileId) || store.profiles[0];
        state = activeVault.data;
        store.globalSettings = { autoFloat: true, ...(store.globalSettings || {}) };
        localStorage.setItem(STORE_KEY, JSON.stringify(store));
        applyTheme();
        syncUI();
      } else {
        // First run: seed database/vault.db with current vaults
        await pushStoreNow();
      }
      renderDbStatus();
      refreshBackupsList();
    } catch {
      dbConnected = false;
      renderDbStatus();
    }
  }

  function saveStore() {
    activeVault.data = state;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { toast('Storage full.'); }
    syncUI();
    pushStoreToDb();
  }
  async function saveSafe(items) {
    if (state.vault.encrypted) {
      if (!safePass) return toast('Unlock safe first.');
      safeCache = items; state.vault.payload = await encryptJson(items, safePass); state.vault.items = [];
    } else state.vault.items = items;
    saveStore();
  }
  function computeEdges() {
    const edges = [], seen = new Set(), byT = new Map(state.notes.map(n => [n.title.toLowerCase(), n]));
    state.notes.forEach(n => wikiLinks(n.body).forEach(t => {
      const tg = byT.get(t.toLowerCase());
      if (tg && tg.id !== n.id) { const k = [n.id, tg.id].sort().join('|'); if (!seen.has(k)) { seen.add(k); edges.push({ from: n.id, to: tg.id }); } }
    }));
    return edges;
  }

  function applyTheme() {
    const theme = state.settings.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    scene.setTheme(theme);
    scene.setAutoFloat(store.globalSettings?.autoFloat !== false);
    const design = window.SB_DESIGNS?.[store.globalSettings?.design] ? store.globalSettings.design : 'study';
    scene.setDesign(design);
    const dMeta = window.SB_DESIGNS?.[design];
    if (dMeta) {
      document.getElementById('hudDesignIcon').textContent = dMeta.icon;
      document.getElementById('hudDesignLabel').textContent = dMeta.label;
    }
    document.querySelectorAll('[data-design]').forEach(b => b.classList.toggle('active', b.dataset.design === design));
    document.getElementById('modeNightBtn').classList.toggle('active', theme !== 'light');
    document.getElementById('modeDayBtn').classList.toggle('active', theme === 'light');
    document.getElementById('orbitOnBtn').classList.toggle('active', store.globalSettings?.autoFloat !== false);
    document.getElementById('orbitOffBtn').classList.toggle('active', store.globalSettings?.autoFloat === false);
  }
  function syncUI() {
    const pend = state.tasks.filter(t => t.date === todayStr() && !t.done).length;
    document.getElementById('hudVaultName').textContent = activeVault.name;
    document.getElementById('hudNodeCount').textContent = `${state.notes.length} nodes`;
    document.getElementById('dockTaskBadge').textContent = pend;
    document.getElementById('dockSafeDot').classList.toggle('locked', isSafeLocked());
    document.getElementById('settingsVaultName').textContent = activeVault.name;
    document.getElementById('tasksVaultSub').textContent = activeVault.name;
    scene.syncData(state.notes, computeEdges());
  }
  function switchVault(id) {
    const next = store.profiles.find(p => p.id === id); if (!next) return;
    activeVault.data = state; safePass = null; safeCache = null; selectedNodeId = null;
    store.activeProfileId = next.id; activeVault = next; state = activeVault.data = normalizeData(activeVault.data);
    closeInspector(); document.getElementById('hudVaultMenu').style.display = 'none';
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
    applyTheme(); syncUI(); if (activePanel) renderPanel(activePanel);
    toast(`Opened "${activeVault.name}"`, 'ok');
  }

  function toast(msg, type = '') {
    const el = document.createElement('div'); el.className = `toast ${type}`; el.textContent = msg;
    document.getElementById('toasts').appendChild(el); setTimeout(() => el.remove(), 2400);
  }
  function openModal(title, html, onMount) {
    document.getElementById('modalTitle').textContent = title;
    const b = document.getElementById('modalBody'); b.innerHTML = html;
    document.getElementById('appModal').style.display = 'flex';
    if (onMount) onMount(b);
  }
  const closeModal = () => { document.getElementById('appModal').style.display = 'none'; };

  function renderMd(md) {
    let s = esc(md || '').replace(/```([\s\S]*?)```/g, (_, c) => `<pre><code>${c.trim()}</code></pre>`);
    const fmt = (l) => l.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, tx, u) => `<a href="${safeUrl(u)}" target="_blank" rel="noopener">${tx}</a>`)
      .replace(/\[\[([^\[\]]+)\]\]/g, (_, inner) => { const tg = inner.split('|')[0].trim(); return `<span class="wikilink" data-wl="${esc(tg)}">${esc(tg)}</span>`; });
    return s.split('\n').map(l => /^##\s/.test(l) ? `<h2>${fmt(l.slice(3))}</h2>` : /^#\s/.test(l) ? `<h1>${fmt(l.slice(2))}</h1>` : /^[-*]\s/.test(l) ? `<li>${fmt(l.slice(2))}</li>` : l.trim() ? `<p>${fmt(l)}</p>` : '').join('');
  }

  function renderCategoryBar() {
    const bar = document.getElementById('hudCategories');
    bar.innerHTML = ['All', ...CATEGORIES].map(cat => {
      const m = window.SB_CATEGORIES[cat];
      return `<button class="cat-pill ${activeCategory === cat ? 'active' : ''}" data-cat="${esc(cat)}" style="--cat-color:${m ? m.color : 'var(--text)'}">${m ? '<span class="cdot"></span>' : ''}<span>${cat}</span></button>`;
    }).join('');
    bar.querySelectorAll('.cat-pill').forEach(b => b.addEventListener('click', () => { activeCategory = b.dataset.cat; scene.setActiveCategory(activeCategory); renderCategoryBar(); }));
  }

  // Create / Edit Vault Modal
  function openVaultModal(editId = null) {
    const ex = editId ? store.profiles.find(p => p.id === editId) : null;
    openModal(ex ? 'Rename Vault' : 'Create New Vault', `
      <form id="vForm" class="stack-gap">
        <div class="field"><label>Vault Name</label><input type="text" id="vfName" value="${esc(ex?.name || '')}" placeholder="e.g. Work, Study, Personal" required /></div>
        <div class="field"><label>Description (optional)</label><input type="text" id="vfDesc" value="${esc(ex?.role || '')}" placeholder="Short description" /></div>
        ${ex ? '' : `<div class="field"><label>Start With</label><select id="vfTpl"><option value="blank">Empty Vault (fresh start)</option><option value="starter">Starter Island (sample nodes &amp; tasks)</option></select></div>`}
        <div class="row-between" style="margin-top:6px;"><span></span><div class="row-gap"><button type="button" class="btn btn-secondary" id="vfCancel">Cancel</button><button type="submit" class="btn btn-primary">${ex ? 'Save' : 'Create Vault'}</button></div></div>
      </form>
    `, (body) => {
      body.querySelector('#vfName').focus();
      body.querySelector('#vfCancel').addEventListener('click', closeModal);
      body.querySelector('#vForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = body.querySelector('#vfName').value.trim(), desc = body.querySelector('#vfDesc').value.trim();
        if (!name) return;
        if (ex) { ex.name = name; ex.role = desc; localStorage.setItem(STORE_KEY, JSON.stringify(store)); syncUI(); closeModal(); if (activePanel === 'vaults') renderVaultsPanel(); toast('Vault updated.', 'ok'); }
        else { const nv = makeVault({ name, description: desc, template: body.querySelector('#vfTpl').value }); store.profiles.push(nv); closeModal(); switchVault(nv.id); }
      });
    });
  }

  // Inspector
  function openInspector(id) {
    const n = state.notes.find(x => x.id === id); if (!n) return;
    selectedNodeId = n.id; scene.setSelectedNode(n.id); scene.focusNode(n.id);
    const catSel = document.getElementById('inspCategory');
    catSel.innerHTML = CATEGORIES.map(c => `<option ${n.category === c ? 'selected' : ''}>${c}</option>`).join('');
    document.getElementById('inspCatBadge').textContent = `${window.SB_CATEGORIES[n.category].icon} ${n.category}`;
    document.getElementById('inspTitle').value = n.title;
    document.getElementById('inspSource').value = n.source || '';
    document.getElementById('inspTags').value = n.tags.join(', ');
    document.getElementById('inspContent').value = n.body || '';
    document.getElementById('inspPinBtn').style.opacity = n.pinned ? '1' : '0.45';
    document.getElementById('inspModeBtn').textContent = inspPreview ? 'Edit' : 'Preview';
    const ta = document.getElementById('inspContent'), pr = document.getElementById('inspPreview');
    if (inspPreview) { ta.style.display = 'none'; pr.style.display = 'block'; pr.innerHTML = renderMd(n.body); pr.querySelectorAll('[data-wl]').forEach(el => el.addEventListener('click', () => openOrCreate(el.dataset.wl))); }
    else { ta.style.display = 'block'; pr.style.display = 'none'; }
    const out = wikiLinks(n.body), inc = state.notes.filter(o => o.id !== n.id && wikiLinks(o.body).some(t => t.toLowerCase() === n.title.toLowerCase()));
    document.getElementById('inspLinksCount').textContent = `${inc.length + out.length}`;
    const lEl = document.getElementById('inspLinksList');
    lEl.innerHTML = [...inc.map(x => `<button class="link-chip" data-j="${esc(x.id)}">← ${esc(x.title)}</button>`), ...out.map(t => `<button class="link-chip" data-o="${esc(t)}">→ ${esc(t)}</button>`)].join('') || `<span class="muted" style="font-size:11.5px;">Use Connect or [[Title]].</span>`;
    lEl.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => openInspector(b.dataset.j)));
    lEl.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => openOrCreate(b.dataset.o)));
    document.getElementById('nodeInspector').style.display = 'flex';
  }
  function closeInspector() { selectedNodeId = null; scene.setSelectedNode(null); document.getElementById('nodeInspector').style.display = 'none'; }
  function openOrCreate(title) {
    const f = state.notes.find(n => n.title.toLowerCase() === title.toLowerCase());
    if (f) return openInspector(f.id);
    const n = normalizeNote({ title, category: 'Ideas', body: `# ${title}\n\n` });
    state.notes.unshift(n); saveStore(); openInspector(n.id);
  }

  function openAddNodeModal() {
    openModal('Add Node', `<form id="anForm" class="stack-gap">
      <div class="field"><label>Title</label><input type="text" id="anT" required placeholder="Note title..." /></div>
      <div class="grid-2">
        <div class="field"><label>Category</label><select id="anC">${CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="field"><label>Source (optional)</label><input type="text" id="anS" placeholder="e.g. Apple Notes" /></div>
      </div>
      <div class="field"><label>Tags</label><input type="text" id="anTg" placeholder="comma separated" /></div>
      <div class="field"><label>Notes</label><textarea id="anB" rows="4"></textarea></div>
      <label class="inline-lbl"><input type="checkbox" id="anP" /> Pin with Saturn ring</label>
      <div class="row-between"><span></span><button type="submit" class="btn btn-primary">Add to Island</button></div>
    </form>`, (body) => {
      body.querySelector('#anForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const n = normalizeNote({ title: body.querySelector('#anT').value.trim(), category: body.querySelector('#anC').value, source: body.querySelector('#anS').value.trim(), tags: body.querySelector('#anTg').value.split(',').map(x => x.trim()).filter(Boolean), pinned: body.querySelector('#anP').checked, body: body.querySelector('#anB').value });
        state.notes.unshift(n); saveStore(); closeModal(); openInspector(n.id); toast('Node added!', 'ok');
      });
    });
  }
  function openConnectModal() {
    if (state.notes.length < 2) return toast('Add at least 2 nodes first.');
    const opts = state.notes.map(n => `<option value="${esc(n.id)}">${esc(n.title)}</option>`).join('');
    openModal('Connect Nodes', `<form id="cf" class="stack-gap"><select id="cfA">${opts}</select><select id="cfB">${opts}</select><button type="submit" class="btn btn-primary">Connect</button></form>`, (body) => {
      body.querySelector('#cfB').selectedIndex = 1;
      body.querySelector('#cf').addEventListener('submit', (e) => {
        e.preventDefault();
        const a = state.notes.find(n => n.id === body.querySelector('#cfA').value), b = state.notes.find(n => n.id === body.querySelector('#cfB').value);
        if (!a || !b || a.id === b.id) return toast('Choose two different nodes.');
        if (!wikiLinks(a.body).some(t => t.toLowerCase() === b.title.toLowerCase())) a.body = `${a.body.trim()}\n\nConnected: [[${b.title}]]`.trim();
        saveStore(); closeModal(); openInspector(a.id); toast('Connected!', 'ok');
      });
    });
  }

  // Panels
  function openPanel(name) {
    activePanel = name;
    scene.setPaused(true);
    document.getElementById('panelBackdrop').style.display = 'flex';
    document.querySelectorAll('.ptab').forEach(b => b.classList.toggle('active', b.dataset.panel === name));
    document.querySelectorAll('.panel-view').forEach(v => v.classList.toggle('active', v.id === `panel-${name}`));
    renderPanel(name);
  }
  const closePanel = () => { activePanel = null; document.getElementById('panelBackdrop').style.display = 'none'; scene.setPaused(false); };
  function renderPanel(n) {
    if (n === 'tasks') renderTasks();
    if (n === 'notes') renderNotesPanel();
    if (n === 'safe') renderSafe();
    if (n === 'report') renderReport();
    if (n === 'vaults') renderVaultsPanel();
  }

  const habitStreak = (id, d = todayStr()) => { let s = 0, c = d; if (!state.habitLogs[c]?.[id]) c = addDays(c, -1); while (state.habitLogs[c]?.[id]) { s++; c = addDays(c, -1); } return s; };
  function renderTasks() {
    document.getElementById('taskDateInput').value = selDate;
    const all = state.tasks.filter(t => t.date === selDate);
    const list = all.filter(t => taskFilter === 'all' || (taskFilter === 'pending' ? !t.done : t.done));
    const done = all.filter(t => t.done).length, mins = all.filter(t => t.done).reduce((s, t) => s + (Number(t.minutes) || 0), 0);
    const pct = all.length ? Math.round((done / all.length) * 100) : 0;
    document.getElementById('dayProgText').textContent = `${done}/${all.length} done (${pct}%)`;
    document.getElementById('dayMinText').textContent = `${mins} min`;
    document.getElementById('dayProgFill').style.width = `${pct}%`;

    const el = document.getElementById('taskList');
    el.innerHTML = list.length ? list.map(t => `<div class="task-item ${t.done ? 'done' : ''}">
      <button class="check-btn ${t.done ? 'checked' : ''}" data-tg="${esc(t.id)}">✓</button>
      <div style="flex:1;min-width:0;"><div class="ti-title">${esc(t.title)}</div><div class="row-wrap" style="margin-top:2px;"><span class="pill pill-${t.priority}">${t.priority}</span><span class="pill">${esc(t.category)}</span>${t.minutes ? `<span class="pill">${t.minutes}m</span>` : ''}</div></div>
      <button class="icon-btn-sm" data-ed="${esc(t.id)}">✎</button>
      <button class="icon-btn-sm danger" data-dl="${esc(t.id)}">🗑</button>
    </div>`).join('') : `<div class="card-soft muted">No tasks for ${shortDate(selDate)}.</div>`;
    el.querySelectorAll('[data-tg]').forEach(b => b.addEventListener('click', () => { const t = state.tasks.find(x => x.id === b.dataset.tg); if (t) { t.done = !t.done; saveStore(); renderTasks(); } }));
    el.querySelectorAll('[data-ed]').forEach(b => b.addEventListener('click', () => {
      const t = state.tasks.find(x => x.id === b.dataset.ed); if (!t) return;
      openModal('Edit Task', `<form id="etF" class="stack-gap"><input id="etT" value="${esc(t.title)}" required /><div class="grid-2"><input type="date" id="etD" value="${esc(t.date)}" /><input type="number" id="etM" value="${Number(t.minutes)||0}" /><select id="etP"><option value="high" ${t.priority==='high'?'selected':''}>High</option><option value="medium" ${t.priority==='medium'?'selected':''}>Medium</option><option value="low" ${t.priority==='low'?'selected':''}>Low</option></select><select id="etC">${['Work','Personal','Learning','Health','Finance'].map(c=>`<option ${t.category===c?'selected':''}>${c}</option>`).join('')}</select></div><button class="btn btn-primary" type="submit">Save</button></form>`, (body) => {
        body.querySelector('#etF').addEventListener('submit', (e) => { e.preventDefault(); t.title = body.querySelector('#etT').value.trim(); t.date = body.querySelector('#etD').value || t.date; t.minutes = Number(body.querySelector('#etM').value)||0; t.priority = body.querySelector('#etP').value; t.category = body.querySelector('#etC').value; saveStore(); closeModal(); renderTasks(); });
      });
    }));
    el.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => { state.tasks = state.tasks.filter(x => x.id !== b.dataset.dl); saveStore(); renderTasks(); }));

    const hl = document.getElementById('habitList');
    hl.innerHTML = state.habits.map(h => { const on = !!state.habitLogs[selDate]?.[h.id]; return `<div class="habit-item ${on?'done':''}" data-hb="${esc(h.id)}"><span>${on?'✓':'○'} ${esc(h.name)}</span><span class="muted" style="font-size:11.5px;">${habitStreak(h.id, selDate)}d</span></div>`; }).join('') || `<span class="muted">No habits yet.</span>`;
    hl.querySelectorAll('[data-hb]').forEach(r => r.addEventListener('click', () => { if (!state.habitLogs[selDate]) state.habitLogs[selDate] = {}; state.habitLogs[selDate][r.dataset.hb] = !state.habitLogs[selDate][r.dataset.hb]; saveStore(); renderTasks(); }));

    const j = state.journals[selDate] || { mood: '', energy: 3, wins: '', gratitude: '' };
    document.querySelectorAll('#moodRow button').forEach(b => b.classList.toggle('active', b.dataset.mood === j.mood));
    document.getElementById('energyInput').value = j.energy || 3; document.getElementById('energyVal').textContent = j.energy || 3;
    document.getElementById('winsInput').value = j.wins || ''; document.getElementById('gratitudeInput').value = j.gratitude || '';
  }

  function renderNotesPanel() {
    const q = document.getElementById('panelNotesSearch').value.toLowerCase().trim();
    const ce = document.getElementById('panelNotesCats');
    ce.innerHTML = ['All', ...CATEGORIES].map(c => `<button class="fpill ${panelNotesCat===c?'active':''}" data-nc="${esc(c)}">${c}</button>`).join('');
    ce.querySelectorAll('[data-nc]').forEach(b => b.addEventListener('click', () => { panelNotesCat = b.dataset.nc; renderNotesPanel(); }));
    const g = document.getElementById('panelNotesGrid');
    const items = state.notes.filter(n => (panelNotesCat==='All'||n.category===panelNotesCat) && (!q || `${n.title} ${n.source} ${n.body} ${n.tags.join(' ')}`.toLowerCase().includes(q)));
    g.innerHTML = items.map(n => `<div class="mini-card"><div class="row-between"><strong>${n.pinned?'📌 ':''}${esc(n.title)}</strong><span class="pill">${esc(n.category)}</span></div><div class="mini-card-body">${esc((n.body||'').slice(0,120))}</div><button class="btn btn-secondary btn-sm" data-fo="${esc(n.id)}">Focus on Island →</button></div>`).join('') || `<span class="muted">No notes.</span>`;
    g.querySelectorAll('[data-fo]').forEach(b => b.addEventListener('click', () => { closePanel(); openInspector(b.dataset.fo); }));
  }

  function renderSafe() {
    const locked = isSafeLocked();
    document.getElementById('safeGate').style.display = locked ? 'block' : 'none';
    document.getElementById('safeOpen').style.display = locked ? 'none' : 'block';
    const act = document.getElementById('safeActions');
    if (locked) { act.innerHTML = ''; return; }
    if (state.vault.encrypted) {
      act.innerHTML = `<button class="btn btn-secondary btn-sm" id="lockNowBtn">Lock</button><button class="btn btn-danger btn-sm" id="removeLockBtn">Disable Lock</button>`;
      document.getElementById('safeNoticeText').textContent = 'Encrypted with AES-256-GCM.';
      document.getElementById('enableLockBtn').style.display = 'none';
      document.getElementById('lockNowBtn').addEventListener('click', () => { safePass = null; safeCache = null; renderSafe(); syncUI(); });
      document.getElementById('removeLockBtn').addEventListener('click', () => { if (!confirm('Remove lock?')) return; state.vault.items = [...(safeCache||[])]; state.vault.encrypted = false; state.vault.payload = null; safePass = null; safeCache = null; saveStore(); renderSafe(); });
    } else {
      act.innerHTML = ''; document.getElementById('safeNoticeText').textContent = 'Safe is open. Enable passphrase lock anytime.'; document.getElementById('enableLockBtn').style.display = 'inline-flex';
    }
    const q = document.getElementById('safeSearchInput').value.toLowerCase().trim();
    const items = getSafeItems().filter(x => !q || `${x.title} ${x.content}`.toLowerCase().includes(q));
    const g = document.getElementById('safeGrid');
    g.innerHTML = items.map(it => `<div class="mini-card"><div class="row-between"><strong>${esc(it.title)}</strong><span class="pill">${esc(it.category)}</span></div><div class="mini-card-body">${esc(it.content)}</div><div class="row-between" style="margin-top:auto;"><small class="muted">${esc(it.updatedAt||'')}</small><div class="row-gap"><button class="btn btn-secondary btn-sm" data-sc="${esc(it.id)}">Copy</button><button class="icon-btn-sm danger" data-sd="${esc(it.id)}">🗑</button></div></div></div>`).join('') || `<span class="muted">No items yet.</span>`;
    g.querySelectorAll('[data-sc]').forEach(b => b.addEventListener('click', () => { const it = items.find(x => x.id === b.dataset.sc); if (it) navigator.clipboard?.writeText(it.content).then(() => toast('Copied.', 'ok')); }));
    g.querySelectorAll('[data-sd]').forEach(b => b.addEventListener('click', async () => { await saveSafe(getSafeItems().filter(x => x.id !== b.dataset.sd)); renderSafe(); }));
  }

  function computeWeek(mon) {
    const dates = weekDates(mon), set = new Set(dates);
    const names = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const tasks = state.tasks.filter(t => set.has(t.date)), done = tasks.filter(t => t.done), pending = tasks.filter(t => !t.done);
    const pct = tasks.length ? Math.round((done.length/tasks.length)*100) : 0, mins = done.reduce((s,t) => s+(Number(t.minutes)||0), 0);
    let best = null; dates.forEach((d,i) => { const c = tasks.filter(t=>t.date===d&&t.done).length; if (c>0 && (!best||c>best.c)) best = {name:names[i],c}; });
    const cats = {}; tasks.forEach(t => { if (!cats[t.category]) cats[t.category]={tot:0,done:0}; cats[t.category].tot++; if (t.done) cats[t.category].done++; });
    const slots = state.habits.length*7; let hDone = 0; state.habits.forEach(h => dates.forEach(d => { if (state.habitLogs[d]?.[h.id]) hDone++; }));
    return { mon, sun: dates[6], dates, weekId: isoWeek(mon), tasks, done, pending, pct, mins, best, cats, hDone, slots, hPct: slots?Math.round((hDone/slots)*100):0 };
  }
  function renderReport() {
    const r = computeWeek(selMonday);
    document.getElementById('reportRange').textContent = `${activeVault.name} · ${r.weekId} (${shortDate(r.mon)} – ${shortDate(r.sun)})`;
    document.getElementById('reportStats').innerHTML = `<div class="stat-box"><small>Completion</small><strong>${r.pct}%</strong><small>${r.done.length}/${r.tasks.length}</small></div><div class="stat-box"><small>Focus</small><strong>${(r.mins/60).toFixed(1)}h</strong><small>${r.mins}m</small></div><div class="stat-box"><small>Habits</small><strong>${r.hPct}%</strong><small>${r.hDone}/${r.slots}</small></div><div class="stat-box"><small>Unfinished</small><strong>${r.pending.length}</strong><small>Carry-over</small></div>`;
    document.getElementById('bestDayTxt').textContent = r.best ? `Best day: ${r.best.name} (${r.best.c})` : '';
    const ds = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], rows = r.dates.map((d,i) => { const dt = state.tasks.filter(t=>t.date===d); const ok = dt.filter(t=>t.done).length; return {l:ds[i], ok, pend:dt.length-ok, tot:dt.length}; });
    const maxV = Math.max(4, ...rows.map(x=>x.tot)), W=640, H=180, pB=26, pT=16;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="180">`;
    rows.forEach((x,i) => { const slot=W/7, bw=40, cx=slot*i+slot/2, dh=(x.ok/maxV)*(H-pT-pB), ph=(x.pend/maxV)*(H-pT-pB); if(x.ok) svg+=`<rect x="${cx-bw/2}" y="${H-pB-dh}" width="${bw}" height="${dh}" rx="4" fill="#34d399"/>`; if(x.pend) svg+=`<rect x="${cx-bw/2}" y="${H-pB-dh-ph}" width="${bw}" height="${ph}" rx="4" fill="#8b5cf6" opacity="0.45"/>`; svg+=`<text x="${cx}" y="${H-7}" text-anchor="middle" font-size="11.5" fill="var(--muted)">${x.l}</text>`; });
    document.getElementById('reportChart').innerHTML = svg + '</svg>';
    document.getElementById('reportCategories').innerHTML = Object.entries(r.cats).map(([c,v]) => { const p = Math.round((v.done/v.tot)*100); return `<div><div class="row-between" style="font-size:12px;"><strong>${esc(c)}</strong><span>${v.done}/${v.tot} (${p}%)</span></div><div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div></div>`; }).join('') || `<span class="muted">No tasks.</span>`;
    document.getElementById('reportPending').innerHTML = r.pending.map(t => `<div class="task-item"><span class="pill pill-${t.priority}">${t.priority}</span><span style="flex:1;">${esc(t.title)}</span></div>`).join('') || `<span class="muted">None!</span>`;
    const dl = ['M','T','W','T','F','S','S'];
    document.getElementById('reportHabits').innerHTML = state.habits.length ? `<table class="habit-matrix"><thead><tr><th>Habit</th>${dl.map(d=>`<th>${d}</th>`).join('')}<th>Score</th></tr></thead><tbody>${state.habits.map(h=>{const c=r.dates.filter(d=>state.habitLogs[d]?.[h.id]).length; return `<tr><td>${esc(h.name)}</td>${r.dates.map(d=>`<td><span class="hdot ${state.habitLogs[d]?.[h.id]?'done':''}">${state.habitLogs[d]?.[h.id]?'✓':'·'}</span></td>`).join('')}<td><strong>${c}/7</strong></td></tr>`;}).join('')}</tbody></table>` : `<span class="muted">No habits yet.</span>`;
    const wr = state.weeklyReflections[selMonday] || {};
    document.getElementById('weekWins').value = wr.wins||''; document.getElementById('weekBlockers').value = wr.blockers||'';
    document.getElementById('weekLessons').value = wr.lessons||''; document.getElementById('weekGoals').value = wr.nextGoals||'';
  }
  const reportMd = (mon) => { const r = computeWeek(mon), wr = state.weeklyReflections[mon]||{}; return [`# Weekly Report — ${activeVault.name} (${r.weekId})`, `Period: ${r.mon} to ${r.sun}`, `- Tasks: ${r.done.length}/${r.tasks.length} (${r.pct}%)`, `- Focus: ${(r.mins/60).toFixed(1)}h`, `- Habits: ${r.hDone}/${r.slots} (${r.hPct}%)`, '', `## Wins\n${wr.wins||''}`, `## Challenges\n${wr.blockers||''}`, `## Lessons\n${wr.lessons||''}`, `## Next Week\n${wr.nextGoals||''}`].join('\n'); };

  function renderVaultsPanel() {
    const g = document.getElementById('vaultsGrid');
    g.innerHTML = store.profiles.map(v => {
      const act = v.id === activeVault.id;
      return `<div class="mini-card ${act?'active':''}"><div class="row-between"><strong>${esc(v.name)}</strong>${act?'<span class="pill">Active</span>':''}</div><div class="muted" style="font-size:12px;">${v.data.notes.length} notes · ${v.data.tasks.length} tasks · ${v.data.habits.length} habits</div><div class="row-wrap" style="margin-top:auto;">${act?'<button class="btn btn-secondary btn-sm" data-vo="1">View Island</button>':`<button class="btn btn-primary btn-sm" data-vs="${esc(v.id)}">Switch</button>`}<button class="btn btn-secondary btn-sm" data-ve="${esc(v.id)}">Rename</button><button class="btn btn-secondary btn-sm" data-vx="${esc(v.id)}">Export</button>${store.profiles.length>1?`<button class="btn btn-danger btn-sm" data-vd="${esc(v.id)}">Delete</button>`:''}</div></div>`;
    }).join('') + `<button class="mini-card vault-add" id="gridNewVaultBtn"><strong>+ Create New Vault</strong><span class="muted" style="font-size:12px;">Separate island, notes &amp; tasks</span></button>`;
    g.querySelector('#gridNewVaultBtn').addEventListener('click', () => openVaultModal(null));
    g.querySelectorAll('[data-vo]').forEach(b => b.addEventListener('click', closePanel));
    g.querySelectorAll('[data-vs]').forEach(b => b.addEventListener('click', () => switchVault(b.dataset.vs)));
    g.querySelectorAll('[data-ve]').forEach(b => b.addEventListener('click', () => openVaultModal(b.dataset.ve)));
    g.querySelectorAll('[data-vx]').forEach(b => b.addEventListener('click', () => { const v = store.profiles.find(x => x.id === b.dataset.vx); if (v) download(`vault-${v.name.replace(/\s+/g,'-')}.json`, JSON.stringify({nexusProfile:v},null,2), 'application/json'); }));
    g.querySelectorAll('[data-vd]').forEach(b => b.addEventListener('click', () => { const v = store.profiles.find(x => x.id === b.dataset.vd); if (!v||store.profiles.length<=1||!confirm(`Delete "${v.name}"?`)) return; store.profiles = store.profiles.filter(x => x.id !== v.id); if (store.activeProfileId===v.id) switchVault(store.profiles[0].id); else { localStorage.setItem(STORE_KEY, JSON.stringify(store)); renderVaultsPanel(); syncUI(); } }));
  }

  function bindEvents() {
    document.getElementById('hudVaultBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const m = document.getElementById('hudVaultMenu'), open = m.style.display === 'none';
      if (open) {
        m.innerHTML = store.profiles.map(v => `<button class="hdd-item ${v.id===activeVault.id?'active':''}" data-sv="${esc(v.id)}"><strong>${esc(v.name)}</strong><span class="muted" style="font-size:11px;">${v.data.notes.length} nodes</span></button>`).join('') +
          `<div class="hdd-sep"></div><button class="hdd-item" id="hmNew"><strong>+ Create New Vault</strong></button><button class="hdd-item" id="hmMgr"><span>Manage Vaults</span></button>`;
        m.querySelectorAll('[data-sv]').forEach(b => b.addEventListener('click', () => switchVault(b.dataset.sv)));
        m.querySelector('#hmNew').addEventListener('click', () => { m.style.display = 'none'; openVaultModal(null); });
        m.querySelector('#hmMgr').addEventListener('click', () => { m.style.display = 'none'; openPanel('vaults'); });
      }
      m.style.display = open ? 'flex' : 'none';
    });
    document.getElementById('hudNewVaultBtn').addEventListener('click', () => openVaultModal(null));
    document.getElementById('createVaultPageBtn').addEventListener('click', () => openVaultModal(null));
    document.addEventListener('click', (e) => { if (!e.target.closest('.profile-pill-wrap')) document.getElementById('hudVaultMenu').style.display = 'none'; if (!e.target.closest('.hud-search-wrap')) document.getElementById('hudSearchResults').style.display = 'none'; });

    // Search
    const si = document.getElementById('hudSearchInput'), sr = document.getElementById('hudSearchResults');
    si.addEventListener('input', () => {
      const q = si.value.trim(); scene.setSearchQuery(q);
      if (!q) { sr.style.display = 'none'; return; }
      const hits = state.notes.filter(n => `${n.title} ${n.source} ${n.category} ${n.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
      sr.style.display = 'flex';
      sr.innerHTML = hits.map(n => `<button class="hdd-item" data-hit="${esc(n.id)}"><strong>${esc(n.title)}</strong><span class="muted" style="font-size:11px;">${esc(n.category)}</span></button>`).join('') || `<div class="muted" style="padding:8px;">No matches.</div>`;
      sr.querySelectorAll('[data-hit]').forEach(b => b.addEventListener('click', () => { sr.style.display = 'none'; openInspector(b.dataset.hit); }));
    });

    document.querySelectorAll('.seg-btn').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active')); b.classList.add('active'); scene.setPreset(b.dataset.cam); }));
    document.getElementById('hudResetCamBtn').addEventListener('click', () => scene.setPreset(document.querySelector('.seg-btn.active')?.dataset.cam || 'island'));
    document.getElementById('hudConnectBtn').addEventListener('click', openConnectModal);
    document.getElementById('hudLabelsToggleBtn').addEventListener('click', (e) => { const nx = !scene.showLabels; scene.setShowLabels(nx); e.currentTarget.classList.toggle('off', !nx); });
    document.getElementById('hudThemeBtn').addEventListener('click', () => { state.settings.theme = state.settings.theme === 'light' ? 'dark' : 'light'; saveStore(); applyTheme(); });
    document.getElementById('hudAddNodeBtn').addEventListener('click', openAddNodeModal);

    document.querySelectorAll('.dock-btn, .ptab').forEach(b => b.addEventListener('click', () => openPanel(b.dataset.panel)));
    document.getElementById('closePanelBtn').addEventListener('click', closePanel);
    document.getElementById('panelBackdrop').addEventListener('click', (e) => { if (e.target.id === 'panelBackdrop') closePanel(); });

    // Inspector save
    const saveInsp = debounce(() => {
      const n = state.notes.find(x => x.id === selectedNodeId); if (!n) return;
      n.title = document.getElementById('inspTitle').value.trim() || 'Untitled';
      n.category = document.getElementById('inspCategory').value;
      n.source = document.getElementById('inspSource').value.trim();
      n.tags = document.getElementById('inspTags').value.split(',').map(x => x.trim()).filter(Boolean);
      n.body = document.getElementById('inspContent').value;
      n.updatedAt = todayStr(); saveStore();
    });
    ['inspTitle','inspSource','inspTags','inspContent'].forEach(id => document.getElementById(id).addEventListener('input', saveInsp));
    document.getElementById('inspCategory').addEventListener('change', saveInsp);
    document.getElementById('inspPinBtn').addEventListener('click', () => { const n = state.notes.find(x => x.id === selectedNodeId); if (n) { n.pinned = !n.pinned; saveStore(); openInspector(n.id); } });
    document.getElementById('inspModeBtn').addEventListener('click', () => { inspPreview = !inspPreview; openInspector(selectedNodeId); });
    document.getElementById('inspExportBtn').addEventListener('click', () => { const n = state.notes.find(x => x.id === selectedNodeId); if (n) download(`${n.title.replace(/\s+/g,'-')}.md`, `# ${n.title}\n\n${n.body}`, 'text/markdown'); });
    document.getElementById('inspDeleteBtn').addEventListener('click', () => { const n = state.notes.find(x => x.id === selectedNodeId); if (!n || !confirm(`Delete "${n.title}"?`)) return; state.notes = state.notes.filter(x => x.id !== n.id); saveStore(); closeInspector(); });
    document.getElementById('inspCloseBtn').addEventListener('click', closeInspector);

    // Tasks
    document.getElementById('prevDayBtn').addEventListener('click', () => { selDate = addDays(selDate, -1); renderTasks(); });
    document.getElementById('nextDayBtn').addEventListener('click', () => { selDate = addDays(selDate, 1); renderTasks(); });
    document.getElementById('todayBtn').addEventListener('click', () => { selDate = todayStr(); renderTasks(); });
    document.getElementById('taskDateInput').addEventListener('change', (e) => { if (e.target.value) { selDate = e.target.value; renderTasks(); } });
    document.getElementById('addTaskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.tasks.unshift({ id: uid('t'), title: document.getElementById('taskTitleInput').value.trim(), date: selDate, done: false, priority: document.getElementById('taskPriorityInput').value, category: document.getElementById('taskCategoryInput').value, minutes: Number(document.getElementById('taskMinutesInput').value)||0, notes: document.getElementById('taskNoteInput').value.trim() });
      document.getElementById('taskTitleInput').value = ''; document.getElementById('taskNoteInput').value = ''; saveStore(); renderTasks();
    });
    document.querySelectorAll('#taskFilters .fpill').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('#taskFilters .fpill').forEach(x=>x.classList.remove('active')); b.classList.add('active'); taskFilter = b.dataset.filter; renderTasks(); }));
    document.getElementById('carryOverBtn').addEventListener('click', () => { const prev = addDays(selDate, -1), l = state.tasks.filter(t => t.date === prev && !t.done); if (!l.length) return toast('No unfinished tasks.'); l.forEach(t => t.date = selDate); saveStore(); renderTasks(); toast(`Moved ${l.length} task(s).`, 'ok'); });
    document.getElementById('manageHabitsBtn').addEventListener('click', () => {
      openModal('Manage Habits', `<form id="hf" class="row-gap" style="margin-bottom:10px;"><input id="hn" placeholder="New habit..." required style="flex:1;" /><button class="btn btn-primary btn-sm">Add</button></form><div class="stack-gap">${state.habits.map(h=>`<div class="row-between card-soft" style="padding:8px 10px;"><span>${esc(h.name)}</span><button class="btn btn-danger btn-sm" data-rh="${esc(h.id)}">Remove</button></div>`).join('')}</div>`, (body) => {
        body.querySelector('#hf').addEventListener('submit', (e) => { e.preventDefault(); state.habits.push({id:uid('h'), name:body.querySelector('#hn').value.trim()}); saveStore(); closeModal(); renderTasks(); });
        body.querySelectorAll('[data-rh]').forEach(b => b.addEventListener('click', () => { state.habits = state.habits.filter(h=>h.id!==b.dataset.rh); saveStore(); closeModal(); renderTasks(); }));
      });
    });
    document.querySelectorAll('#moodRow button').forEach(b => b.addEventListener('click', () => { if (!state.journals[selDate]) state.journals[selDate]={mood:'',energy:3,wins:'',gratitude:''}; state.journals[selDate].mood = b.dataset.mood; saveStore(); renderTasks(); }));
    document.getElementById('energyInput').addEventListener('input', (e) => { if (!state.journals[selDate]) state.journals[selDate]={mood:'',energy:3,wins:'',gratitude:''}; state.journals[selDate].energy = Number(e.target.value); document.getElementById('energyVal').textContent = e.target.value; saveStore(); });
    const saveJ = debounce(() => { if (!state.journals[selDate]) state.journals[selDate]={mood:'',energy:3,wins:'',gratitude:''}; state.journals[selDate].wins = document.getElementById('winsInput').value; state.journals[selDate].gratitude = document.getElementById('gratitudeInput').value; saveStore(); document.getElementById('journalSaved').textContent = 'Saved ✓'; });
    ['winsInput','gratitudeInput'].forEach(id => document.getElementById(id).addEventListener('input', saveJ));

    // Notes Library
    document.getElementById('panelAddNoteBtn').addEventListener('click', () => { closePanel(); openAddNodeModal(); });
    document.getElementById('panelNotesSearch').addEventListener('input', renderNotesPanel);

    // Safe
    document.getElementById('safeSearchInput').addEventListener('input', renderSafe);
    document.getElementById('addSafeBtn').addEventListener('click', () => {
      openModal('Add Safe Item', `<form id="sf" class="stack-gap"><input id="st" placeholder="Title" required /><select id="sc"><option>Goals</option><option>Documents</option><option>Notes</option><option>Bookmarks</option></select><textarea id="sb" rows="4" required></textarea><button class="btn btn-primary" type="submit">Save</button></form>`, (body) => {
        body.querySelector('#sf').addEventListener('submit', async (e) => { e.preventDefault(); await saveSafe([{id:uid('v'), title:body.querySelector('#st').value.trim(), category:body.querySelector('#sc').value, content:body.querySelector('#sb').value, updatedAt:todayStr()}, ...getSafeItems()]); closeModal(); renderSafe(); });
      });
    });
    document.getElementById('enableLockBtn').addEventListener('click', () => {
      if (!hasCrypto()) return toast('Web Crypto unavailable.');
      openModal('Enable Lock', `<form id="lf" class="stack-gap"><input type="password" id="l1" minlength="4" placeholder="Passphrase" required /><input type="password" id="l2" minlength="4" placeholder="Confirm" required /><button class="btn btn-primary" type="submit">Encrypt Safe</button></form>`, (body) => {
        body.querySelector('#lf').addEventListener('submit', async (e) => {
          e.preventDefault(); const p1 = body.querySelector('#l1').value; if (p1 !== body.querySelector('#l2').value) return toast('Mismatch.');
          const cur = [...(state.vault.items||[])]; state.vault.payload = await encryptJson(cur, p1); state.vault.encrypted = true; state.vault.items = []; safePass = p1; safeCache = cur; saveStore(); closeModal(); renderSafe();
        });
      });
    });
    document.getElementById('unlockForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try { const p = document.getElementById('unlockPassInput').value; safeCache = await decryptJson(state.vault.payload, p); safePass = p; document.getElementById('unlockPassInput').value = ''; document.getElementById('unlockErr').textContent = ''; renderSafe(); syncUI(); }
      catch { document.getElementById('unlockErr').textContent = 'Wrong passphrase.'; }
    });

    // Weekly Report
    document.getElementById('prevWeekBtn').addEventListener('click', () => { selMonday = addDays(selMonday, -7); renderReport(); });
    document.getElementById('nextWeekBtn').addEventListener('click', () => { selMonday = addDays(selMonday, 7); renderReport(); });
    document.getElementById('thisWeekBtn').addEventListener('click', () => { selMonday = getMonday(todayStr()); renderReport(); });
    document.getElementById('copyReportBtn').addEventListener('click', () => navigator.clipboard?.writeText(reportMd(selMonday)).then(() => toast('Copied.', 'ok')));
    document.getElementById('downloadReportBtn').addEventListener('click', () => download(`Weekly-Report-${isoWeek(selMonday)}.md`, reportMd(selMonday), 'text/markdown'));
    document.getElementById('printReportBtn').addEventListener('click', () => window.print());
    const saveWR = debounce(() => { state.weeklyReflections[selMonday] = { wins:document.getElementById('weekWins').value, blockers:document.getElementById('weekBlockers').value, lessons:document.getElementById('weekLessons').value, nextGoals:document.getElementById('weekGoals').value }; saveStore(); document.getElementById('reportSaved').textContent = 'Saved ✓'; });
    ['weekWins','weekBlockers','weekLessons','weekGoals'].forEach(id => document.getElementById(id).addEventListener('input', saveWR));

    // Import Vault & Settings
    document.getElementById('importVaultInput').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const p = JSON.parse(String(r.result)), v = p.nexusProfile||p; const nv = makeVault({name:v.name||'Imported', description:v.role||'', data:v.data||v}); store.profiles.push(nv); switchVault(nv.id); } catch { toast('Invalid JSON.'); } }; r.readAsText(f); e.target.value = ''; });
    document.getElementById('modeNightBtn').addEventListener('click', () => { state.settings.theme = 'dark'; saveStore(); applyTheme(); });
    document.getElementById('modeDayBtn').addEventListener('click', () => { state.settings.theme = 'light'; saveStore(); applyTheme(); });
    document.getElementById('orbitOnBtn').addEventListener('click', () => { store.globalSettings.autoFloat = true; localStorage.setItem(STORE_KEY, JSON.stringify(store)); applyTheme(); pushStoreToDb(); });
    document.getElementById('orbitOffBtn').addEventListener('click', () => { store.globalSettings.autoFloat = false; localStorage.setItem(STORE_KEY, JSON.stringify(store)); applyTheme(); pushStoreToDb(); });
    document.getElementById('hudDesignBtn').addEventListener('click', () => {
      const order = ['study', 'japanese', 'observatory', 'lighthouse', 'desert', 'frost'];
      const cur = order.indexOf(store.globalSettings?.design || 'study');
      const next = order[(cur + 1) % order.length];
      store.globalSettings = { ...(store.globalSettings || {}), design: next };
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      applyTheme();
      pushStoreToDb();
      toast(`Island: ${window.SB_DESIGNS[next].label}`, 'ok');
    });
    document.querySelectorAll('[data-design]').forEach(b => b.addEventListener('click', () => {
      store.globalSettings = { ...(store.globalSettings || {}), design: b.dataset.design };
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      applyTheme();
      pushStoreToDb();
      toast(`Island: ${window.SB_DESIGNS[b.dataset.design].label}`, 'ok');
    }));
    document.getElementById('dbBackupNowBtn').addEventListener('click', async () => {
      if (!dbConnected) return;
      await pushStoreNow();
      const res = await fetch('/api/backup', { method: 'POST' });
      const data = await res.json();
      if (data.ok) {
        toast(`Saved backup: ${data.dbFile}`, 'ok');
        refreshBackupsList();
      } else toast('Backup failed.');
    });
    document.getElementById('dbSyncNowBtn').addEventListener('click', async () => {
      if (!dbConnected) return;
      await pushStoreNow();
      toast('Synced to database/vault.db', 'ok');
    });
    document.getElementById('dbDownloadBtn').addEventListener('click', () => {
      if (!dbConnected) return;
      location.href = '/api/export/db';
    });
    document.getElementById('exportAllBtn').addEventListener('click', () => download(`all-vaults-${todayStr()}.json`, JSON.stringify(store, null, 2), 'application/json'));
    document.getElementById('exportActiveBtn').addEventListener('click', () => download(`vault-${activeVault.name.replace(/\s+/g,'-')}.json`, JSON.stringify({nexusProfile:activeVault}, null, 2), 'application/json'));
    document.getElementById('importAllInput').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const p = JSON.parse(String(r.result)); if (p.profiles?.length) { store = p; store.profiles.forEach(x=>x.data=normalizeData(x.data)); activeVault = store.profiles.find(x=>x.id===store.activeProfileId)||store.profiles[0]; } else activeVault.data = normalizeData(p); state = activeVault.data; safePass = null; safeCache = null; localStorage.setItem(STORE_KEY, JSON.stringify(store)); applyTheme(); syncUI(); toast('Imported.', 'ok'); } catch { toast('Invalid JSON.'); } }; r.readAsText(f); e.target.value = ''; });
    document.getElementById('exportNotesBtn').addEventListener('click', () => download(`${activeVault.name.replace(/\s+/g,'-')}-notes.md`, state.notes.map(n=>`# ${n.title}\n\n${n.body}\n\n---\n`).join('\n'), 'text/markdown'));
    document.getElementById('restoreSampleBtn').addEventListener('click', () => { if (!confirm('Load sample island data into this vault?')) return; state = activeVault.data = createSeedData('starter'); safePass = null; safeCache = null; saveStore(); });
    document.getElementById('clearVaultBtn').addEventListener('click', () => { if (!confirm(`Clear "${activeVault.name}"?`)) return; state = activeVault.data = normalizeData({settings:state.settings}); safePass = null; safeCache = null; saveStore(); closeInspector(); });

    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('appModal').addEventListener('click', (e) => { if (e.target.id === 'appModal') closeModal(); });
    document.addEventListener('keydown', (e) => { if ((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') { e.preventDefault(); si.focus(); } else if (e.key === 'Escape') { closeModal(); closePanel(); closeInspector(); } });
  }

  renderCategoryBar();
  applyTheme();
  bindEvents();
  syncUI();
  initLocalDatabase();
})();

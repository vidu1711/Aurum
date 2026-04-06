/* ════════════════════════════════════════════════════
   Aurum — Main Application
   Single-page app: Login → Dashboard / Records / Users
════════════════════════════════════════════════════ */

'use strict';

/* ── State ──────────────────────────────────────────── */
const S = {
  user:    null,
  page:    'dashboard',
  charts:  { trends: null, category: null },
  recPage: 1,
  usrPage: 1,
};

/* ── DOM helpers ─────────────────────────────────────── */
const $  = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const show = (el) => { if (typeof el === 'string') el = $(el); el?.classList.remove('hidden'); };
const hide = (el) => { if (typeof el === 'string') el = $(el); el?.classList.add('hidden'); };

/* ── Formatters ──────────────────────────────────────── */
const fmtUSD  = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n ?? 0);
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
const fmtNum  = (n) => new Intl.NumberFormat('en-US').format(n ?? 0);
const initials = (name) => (name || '?').split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ── Toast notifications ─────────────────────────────── */
function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<div class="toast-dot"></div><span>${esc(msg)}</span>`;
  $('#toast-container').appendChild(el);
  setTimeout(() => {
    el.style.animation = 'toastOut .25s ease forwards';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

/* ── Modal ───────────────────────────────────────────── */
function openModal(html) {
  $('#modal-body').innerHTML = html;
  show('#modal-overlay');
  // Trap focus on first input
  setTimeout(() => $('#modal-box input, #modal-box select, #modal-box button')?.focus?.(), 50);
}
function closeModal() {
  hide('#modal-overlay');
  setTimeout(() => { $('#modal-body').innerHTML = ''; }, 200);
}

/* ── Spinner HTML ────────────────────────────────────── */
const spinnerHTML = () => `
  <div class="spinner">
    <svg class="spin" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
    <span>Loading…</span>
  </div>`;

/* ══════════════════════════════════════════════════════
   AUTH
══════════════════════════════════════════════════════ */

/* Exposed globally so api.js can call it on 401 */
function showLogin() {
  show('#login-screen');
  hide('#app-shell');
  destroyChart('trends');
  destroyChart('category');
}

function showApp() {
  hide('#login-screen');
  show('#app-shell');
  // Reveal admin-only nav links if applicable
  if (S.user?.role === 'ADMIN') {
    $$('.admin-only').forEach(el => el.classList.remove('hidden'));
  }
  updateSidebarUser();
}

function updateSidebarUser() {
  const u = S.user;
  if (!u) return;
  $('#sidebar-avatar').textContent = initials(u.name);
  $('#sidebar-name').textContent   = u.name;
  $('#sidebar-role').textContent   = u.role;
}

function setupLoginForm() {
  const form = $('#login-form');

  // Demo pill click → fills the form
  $$('.hint-pill').forEach(pill =>
    pill.addEventListener('click', () => {
      $('#login-email').value    = pill.dataset.email;
      $('#login-password').value = pill.dataset.pass;
    })
  );

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('#login-error');
    const btn   = $('#login-btn');
    hide(errEl);

    const email = $('#login-email').value.trim();
    const pass  = $('#login-password').value;
    if (!email || !pass) {
      errEl.textContent = 'Please enter your email and password.';
      show(errEl); return;
    }

    btn.disabled = true;
    hide('.btn-label');
    show('.btn-spin');

    try {
      const res = await API.login(email, pass);
      API.setSession(res.data.token, res.data.user);
      S.user = res.data.user;
      showApp();
      navigateTo('dashboard');
      toast(`Welcome back, ${S.user.name.split(' ')[0]}!`, 'success');
    } catch (err) {
      errEl.textContent = err.message;
      show(errEl);
    } finally {
      btn.disabled = false;
      show('.btn-label');
      hide('.btn-spin');
    }
  });
}

function setupLogout() {
  $('#logout-btn').addEventListener('click', () => {
    API.clearSession();
    S.user = null;
    showLogin();
    toast('You have been signed out.', 'info');
  });
}

/* ══════════════════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════════════════ */
const PAGE_TITLES = { dashboard: 'Overview', records: 'Records', users: 'User Management' };

function navigateTo(page) {
  S.page = page;
  $$('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  $('#topbar-title').textContent = PAGE_TITLES[page] ?? page;

  switch (page) {
    case 'dashboard': renderDashboard(); break;
    case 'records':   renderRecords();   break;
    case 'users':     renderUsers();     break;
  }
}

/* ══════════════════════════════════════════════════════
   DASHBOARD
══════════════════════════════════════════════════════ */

async function renderDashboard() {
  const greeting = (() => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; })();
  const name = esc(S.user?.name?.split(' ')[0] ?? '');

  $('#main-content').innerHTML = `
    <div class="page-header">
      <h2>${greeting}, <span style="color:var(--navy)">${name}</span> 👋</h2>
      <p>Here's your financial snapshot for today</p>
    </div>
    <div class="stats-grid" id="stats-grid">${spinnerHTML()}</div>
    <div class="charts-grid">
      <div class="chart-card">
        <h3>Monthly Trends</h3>
        <div class="chart-container"><canvas id="chart-trends"></canvas></div>
      </div>
      <div class="chart-card">
        <h3>Category Breakdown</h3>
        <div class="chart-container"><canvas id="chart-category"></canvas></div>
      </div>
    </div>
    <div class="card" id="recent-card">
      <div class="card-header"><h3>Recent Transactions</h3></div>
      ${spinnerHTML()}
    </div>`;

  try {
    const [sumRes, trendRes, catRes, recRes] = await Promise.all([
      API.summary(), API.trends(), API.category(), API.recent(),
    ]);
    renderStats(sumRes.data, recRes.data?.length ?? 0);
    renderTrendsChart(trendRes.data  ?? []);
    renderCategoryChart(catRes.data  ?? []);
    renderRecentTable(recRes.data    ?? []);
  } catch (err) {
    toast(err.message, 'error');
  }
}

function renderStats(s, count) {
  const el = $('#stats-grid');
  if (!el) return;
  const net = s.netBalance ?? 0;
  el.innerHTML = `
    <div class="stat-card income">
      <div class="stat-icon">↑</div>
      <div class="stat-label">Total Income</div>
      <div class="stat-value">${fmtUSD(s.totalIncome)}</div>
      <div class="stat-sub">All-time earnings</div>
    </div>
    <div class="stat-card expense">
      <div class="stat-icon">↓</div>
      <div class="stat-label">Total Expenses</div>
      <div class="stat-value">${fmtUSD(s.totalExpenses)}</div>
      <div class="stat-sub">All-time spending</div>
    </div>
    <div class="stat-card balance">
      <div class="stat-icon">⟳</div>
      <div class="stat-label">Net Balance</div>
      <div class="stat-value">${fmtUSD(net)}</div>
      <div class="stat-sub">${net >= 0 ? '▲ Positive cash flow' : '▼ Negative cash flow'}</div>
    </div>
    <div class="stat-card count">
      <div class="stat-icon">#</div>
      <div class="stat-label">Recent Entries</div>
      <div class="stat-value">${fmtNum(count)}</div>
      <div class="stat-sub">Latest transactions</div>
    </div>`;
}

function renderTrendsChart(trends) {
  destroyChart('trends');
  const canvas = $('#chart-trends');
  if (!canvas || !trends.length) return;
  S.charts.trends = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: trends.map(t => t.month),
      datasets: [
        { label: 'Income',  data: trends.map(t => t.income),  backgroundColor: 'rgba(206,215,141,0.85)', borderRadius: 5, borderSkipped: false },
        { label: 'Expense', data: trends.map(t => t.expense), backgroundColor: 'rgba(237,172,177,0.85)', borderRadius: 5, borderSkipped: false },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: true,
      plugins: {
        legend: { labels: { color: Chart.defaults.color, usePointStyle: true, pointStyle: 'circle', padding: 20, font: { size: 12 } } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${fmtUSD(ctx.raw)}` } },
      },
      scales: {
        x: { grid: { color: Chart.defaults.borderColor }, ticks: { color: Chart.defaults.color, font: { size: 11 } } },
        y: { grid: { color: Chart.defaults.borderColor }, ticks: { color: Chart.defaults.color, font: { size: 11 }, callback: v => '$' + (v >= 1000 ? (v/1000).toFixed(0)+'k' : v) } },
      },
    },
  });
}

function renderCategoryChart(cats) {
  destroyChart('category');
  const canvas = $('#chart-category');
  if (!canvas || !cats.length) return;
  const COLORS = ['#CED78D','#EDACB1','#5C8180','#E7CFE8','#193551','#D9AA80','#a8c860','#f0c8cc','#7eaaa9','#b8c8e8'];
  S.charts.category = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: cats.map(c => c.category),
      datasets: [{
        data: cats.map(c => +(c.income + c.expense).toFixed(2)),
        backgroundColor: cats.map((_, i) => COLORS[i % COLORS.length]),
        borderWidth: 2, borderColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-2').trim() || '#fff', hoverOffset: 8,
      }],
    },
    options: {
      responsive: true, cutout: '65%',
      plugins: {
        legend: { position: 'right', labels: { color: Chart.defaults.color, usePointStyle: true, pointStyle: 'circle', padding: 12, font: { size: 12 } } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${fmtUSD(ctx.raw)}` } },
      },
    },
  });
}

function destroyChart(key) {
  if (S.charts[key]) { S.charts[key].destroy(); S.charts[key] = null; }
}

function renderRecentTable(records) {
  const card = $('#recent-card');
  if (!card) return;
  const rows = records.length
    ? records.map(r => `
        <tr>
          <td>${fmtDate(r.date)}</td>
          <td><span class="badge badge-${r.type.toLowerCase()}">${r.type}</span></td>
          <td>${esc(r.category)}</td>
          <td class="amount-${r.type.toLowerCase()}">${fmtUSD(r.amount)}</td>
          <td style="color:var(--text-2);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.notes ?? '—')}</td>
        </tr>`).join('')
    : '<tr class="empty"><td colspan="5">No recent transactions found</td></tr>';

  card.innerHTML = `
    <div class="card-header"><h3>Recent Transactions</h3></div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Amount</th><th>Notes</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

/* ══════════════════════════════════════════════════════
   RECORDS
══════════════════════════════════════════════════════ */

async function renderRecords() {
  const isAdmin = S.user?.role === 'ADMIN';
  $('#main-content').innerHTML = `
    <div class="page-header">
      <h2>Financial Records</h2>
      <p>Income and expense transactions</p>
    </div>
    <div class="card">
      <div class="filter-bar" id="filter-bar">
        <div class="filter-group">
          <label>Type</label>
          <select class="input" id="f-type" style="min-width:120px">
            <option value="">All</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </div>
        <div class="filter-group">
          <label>Category</label>
          <input class="input" id="f-cat" placeholder="e.g. Salary" style="min-width:140px">
        </div>
        <div class="filter-group">
          <label>From</label>
          <input type="date" class="input" id="f-from">
        </div>
        <div class="filter-group">
          <label>To</label>
          <input type="date" class="input" id="f-to">
        </div>
        <button class="btn btn-primary" id="f-apply">Apply</button>
        <button class="btn btn-secondary" id="f-clear">Clear</button>
        ${isAdmin ? `<button class="btn btn-success" id="add-rec-btn" style="margin-left:auto">＋ Add Record</button>` : ''}
      </div>
      <div id="rec-table">${spinnerHTML()}</div>
      <div class="pagination hidden" id="rec-pager"></div>
    </div>`;

  if (isAdmin) $('#add-rec-btn')?.addEventListener('click', () => openRecordModal(null));
  $('#f-apply').addEventListener('click', () => { S.recPage = 1; loadRecords(); });
  $('#f-clear').addEventListener('click', () => {
    ['f-type','f-cat','f-from','f-to'].forEach(id => { const el = $(`#${id}`); if (el) el.value = ''; });
    S.recPage = 1; loadRecords();
  });
  loadRecords();
}

async function loadRecords() {
  const el = $('#rec-table');
  const pager = $('#rec-pager');
  if (!el) return;
  el.innerHTML = spinnerHTML();

  const params = { page: S.recPage, limit: 10 };
  const type = $('#f-type')?.value;
  const cat  = $('#f-cat')?.value.trim();
  const from = $('#f-from')?.value;
  const to   = $('#f-to')?.value;
  if (type) params.type     = type;
  if (cat)  params.category = cat;
  if (from) params.dateFrom = from;
  if (to)   params.dateTo   = to;

  try {
    const res     = await API.listRecords(params);
    const records = res.data ?? [];
    const meta    = res.meta ?? {};
    const isAdmin = S.user?.role === 'ADMIN';

    const rows = records.length
      ? records.map(r => `
          <tr>
            <td>${fmtDate(r.date)}</td>
            <td><span class="badge badge-${r.type.toLowerCase()}">${r.type}</span></td>
            <td>${esc(r.category)}</td>
            <td class="amount-${r.type.toLowerCase()}">${fmtUSD(r.amount)}</td>
            <td style="color:var(--text-2);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.notes ?? '—')}</td>
            <td class="actions-cell">${isAdmin
              ? `<button class="btn btn-sm btn-secondary" onclick="openRecordModal('${r.id}')">Edit</button>
                 <button class="btn btn-sm btn-danger" onclick="confirmDelRecord('${r.id}')">Delete</button>`
              : ''}</td>
          </tr>`).join('')
      : '<tr class="empty"><td colspan="6">No records match your filters</td></tr>';

    el.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Amount</th><th>Notes</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;

    if (meta.totalPages > 1) {
      show(pager);
      pager.innerHTML = `
        <span class="page-info">Page ${meta.page} of ${meta.totalPages} &nbsp;·&nbsp; ${fmtNum(meta.total)} total</span>
        <div class="pagination-controls">
          <button class="btn btn-sm btn-secondary" onclick="goRecPage(${meta.page-1})" ${!meta.hasPrev ? 'disabled' : ''}>← Prev</button>
          <button class="btn btn-sm btn-secondary" onclick="goRecPage(${meta.page+1})" ${!meta.hasNext ? 'disabled' : ''}>Next →</button>
        </div>`;
    } else { hide(pager); }
  } catch (err) {
    el.innerHTML = `<p style="padding:40px;text-align:center;color:var(--red)">${esc(err.message)}</p>`;
    toast(err.message, 'error');
  }
}

window.goRecPage = (p) => { S.recPage = p; loadRecords(); };

async function openRecordModal(id) {
  let rec = null;
  if (id) {
    try { rec = (await API.getRecord(id)).data; }
    catch (err) { toast(err.message, 'error'); return; }
  }
  const dateVal = rec?.date ? new Date(rec.date).toISOString().split('T')[0] : '';

  openModal(`
    <h2 class="modal-title">${id ? 'Edit Record' : 'New Record'}</h2>
    <div class="form-row">
      <div class="form-group">
        <label>Type *</label>
        <select class="input" id="m-type">
          <option value="INCOME"  ${rec?.type === 'INCOME'  ? 'selected' : ''}>Income</option>
          <option value="EXPENSE" ${rec?.type === 'EXPENSE' ? 'selected' : ''}>Expense</option>
        </select>
      </div>
      <div class="form-group">
        <label>Amount *</label>
        <input type="number" step="0.01" min="0.01" class="input" id="m-amount" value="${rec?.amount ?? ''}" placeholder="0.00">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Category *</label>
        <input class="input" id="m-cat" value="${esc(rec?.category ?? '')}" placeholder="e.g. Salary">
      </div>
      <div class="form-group">
        <label>Date *</label>
        <input type="date" class="input" id="m-date" value="${dateVal}">
      </div>
    </div>
    <div class="form-group">
      <label>Notes</label>
      <input class="input" id="m-notes" value="${esc(rec?.notes ?? '')}" placeholder="Optional description">
    </div>
    <p id="m-err" class="error-text hidden"></p>
    <div class="modal-actions">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="m-save">${id ? 'Save Changes' : 'Create Record'}</button>
    </div>`);

  $('#m-save').addEventListener('click', async () => {
    const btn = $('#m-save');
    const errEl = $('#m-err');
    hide(errEl);

    const payload = {
      type:     $('#m-type').value,
      amount:   parseFloat($('#m-amount').value),
      category: $('#m-cat').value.trim(),
      date:     $('#m-date').value,
      notes:    $('#m-notes').value.trim() || undefined,
    };

    if (!payload.amount || !payload.category || !payload.date) {
      errEl.textContent = 'Amount, category and date are required.'; show(errEl); return;
    }

    btn.disabled = true; btn.textContent = id ? 'Saving…' : 'Creating…';
    try {
      if (id) { await API.updateRecord(id, payload); toast('Record updated.', 'success'); }
      else    { await API.createRecord(payload);      toast('Record created.', 'success'); }
      closeModal(); loadRecords();
    } catch (err) {
      errEl.textContent = err.message; show(errEl);
      btn.disabled = false; btn.textContent = id ? 'Save Changes' : 'Create Record';
    }
  });
}

window.openRecordModal = openRecordModal;

function confirmDelRecord(id) {
  openModal(`
    <div class="confirm-center">
      <div class="confirm-icon">🗑</div>
      <div class="confirm-title">Delete this record?</div>
      <p class="confirm-desc">The record will be soft-deleted and removed from all views. Admins can restore it via the database if needed.</p>
    </div>
    <div class="modal-actions">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-danger" id="del-confirm">Yes, Delete</button>
    </div>`);

  $('#del-confirm').addEventListener('click', async () => {
    $('#del-confirm').disabled = true; $('#del-confirm').textContent = 'Deleting…';
    try { await API.deleteRecord(id); toast('Record deleted.', 'success'); closeModal(); loadRecords(); }
    catch (err) { toast(err.message, 'error'); closeModal(); }
  });
}

window.confirmDelRecord = confirmDelRecord;

/* ══════════════════════════════════════════════════════
   USERS  (Admin only)
══════════════════════════════════════════════════════ */

async function renderUsers() {
  $('#main-content').innerHTML = `
    <div class="page-header">
      <h2>User Management</h2>
      <p>Manage system users and access roles</p>
    </div>
    <div class="card">
      <div class="card-header">
        <div style="color:var(--text-2);font-size:13px">All users in the system</div>
        <button class="btn btn-success" id="add-usr-btn">＋ Add User</button>
      </div>
      <div id="usr-table">${spinnerHTML()}</div>
      <div class="pagination hidden" id="usr-pager"></div>
    </div>`;

  $('#add-usr-btn').addEventListener('click', () => openUserModal(null));
  loadUsers();
}

async function loadUsers() {
  const el    = $('#usr-table');
  const pager = $('#usr-pager');
  if (!el) return;
  el.innerHTML = spinnerHTML();

  try {
    const res   = await API.listUsers({ page: S.usrPage, limit: 10 });
    const users = res.data ?? [];
    const meta  = res.meta ?? {};

    const rows = users.length
      ? users.map(u => `
          <tr>
            <td>
              <div style="display:flex;align-items:center;gap:10px">
                <div class="user-avatar" style="font-size:11px;width:32px;height:32px">${initials(u.name)}</div>
                <div>
                  <div style="font-weight:600">${esc(u.name)}</div>
                  <div style="font-size:12px;color:var(--text-2)">${esc(u.email)}</div>
                </div>
              </div>
            </td>
            <td><span class="badge badge-${u.role.toLowerCase()}">${u.role}</span></td>
            <td><span class="badge badge-${u.status.toLowerCase()}">${u.status}</span></td>
            <td style="color:var(--text-2)">${fmtDate(u.createdAt)}</td>
            <td class="actions-cell">
              <button class="btn btn-sm btn-secondary" onclick="openUserModal('${u.id}')">Edit</button>
              <button class="btn btn-sm btn-danger" onclick="confirmDelUser('${u.id}','${esc(u.name)}')">Delete</button>
            </td>
          </tr>`).join('')
      : '<tr class="empty"><td colspan="5">No users found</td></tr>';

    el.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;

    if (meta.totalPages > 1) {
      show(pager);
      pager.innerHTML = `
        <span class="page-info">Page ${meta.page} of ${meta.totalPages}</span>
        <div class="pagination-controls">
          <button class="btn btn-sm btn-secondary" onclick="goUsrPage(${meta.page-1})" ${!meta.hasPrev ? 'disabled' : ''}>← Prev</button>
          <button class="btn btn-sm btn-secondary" onclick="goUsrPage(${meta.page+1})" ${!meta.hasNext ? 'disabled' : ''}>Next →</button>
        </div>`;
    } else { hide(pager); }
  } catch (err) {
    el.innerHTML = `<p style="padding:40px;text-align:center;color:var(--red)">${esc(err.message)}</p>`;
    toast(err.message, 'error');
  }
}

window.goUsrPage = (p) => { S.usrPage = p; loadUsers(); };

async function openUserModal(id) {
  // For editing, fetch the user from the list (simple approach)
  let u = null;
  if (id) {
    try {
      const all = await API.listUsers({ page: 1, limit: 100 });
      u = all.data?.find(x => x.id === id);
    } catch (err) { toast(err.message, 'error'); return; }
  }

  openModal(`
    <h2 class="modal-title">${id ? 'Edit User' : 'Add User'}</h2>
    <div class="form-group">
      <label>Full Name *</label>
      <input class="input" id="u-name" value="${esc(u?.name ?? '')}" placeholder="Jane Doe">
    </div>
    <div class="form-group">
      <label>Email *</label>
      <input type="email" class="input" id="u-email" value="${esc(u?.email ?? '')}" placeholder="jane@example.com" ${id ? 'readonly' : ''}>
    </div>
    ${!id ? `<div class="form-group">
      <label>Password *</label>
      <input type="password" class="input" id="u-pass" placeholder="Minimum 6 characters">
    </div>` : ''}
    <div class="form-row">
      <div class="form-group">
        <label>Role</label>
        <select class="input" id="u-role">
          <option value="VIEWER"  ${u?.role === 'VIEWER'  ? 'selected' : ''}>Viewer</option>
          <option value="ANALYST" ${u?.role === 'ANALYST' ? 'selected' : ''}>Analyst</option>
          <option value="ADMIN"   ${u?.role === 'ADMIN'   ? 'selected' : ''}>Admin</option>
        </select>
      </div>
      <div class="form-group">
        <label>Status</label>
        <select class="input" id="u-status">
          <option value="ACTIVE"   ${(!u || u?.status === 'ACTIVE')   ? 'selected' : ''}>Active</option>
          <option value="INACTIVE" ${u?.status === 'INACTIVE' ? 'selected' : ''}>Inactive</option>
        </select>
      </div>
    </div>
    <p id="u-err" class="error-text hidden"></p>
    <div class="modal-actions">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="u-save">${id ? 'Save Changes' : 'Create User'}</button>
    </div>`);

  $('#u-save').addEventListener('click', async () => {
    const btn   = $('#u-save');
    const errEl = $('#u-err');
    hide(errEl);

    const orig = btn.textContent;
    btn.disabled = true; btn.textContent = 'Saving…';

    try {
      if (id) {
        const name = $('#u-name').value.trim();
        if (!name) throw new Error('Name is required.');
        await API.updateUser(id, { name, role: $('#u-role').value, status: $('#u-status').value });
        toast('User updated.', 'success');
      } else {
        const name  = $('#u-name').value.trim();
        const email = $('#u-email').value.trim();
        const pass  = $('#u-pass').value;
        if (!name || !email || !pass) throw new Error('Name, email and password are required.');
        await API.createUser({ name, email, password: pass, role: $('#u-role').value, status: $('#u-status').value });
        toast('User created.', 'success');
      }
      closeModal(); loadUsers();
    } catch (err) {
      errEl.textContent = err.message; show(errEl);
      btn.disabled = false; btn.textContent = orig;
    }
  });
}

window.openUserModal = openUserModal;

function confirmDelUser(id, name) {
  openModal(`
    <div class="confirm-center">
      <div class="confirm-icon">⚠️</div>
      <div class="confirm-title">Delete ${esc(name)}?</div>
      <p class="confirm-desc">This permanently removes the user and all their access rights. This action cannot be undone.</p>
    </div>
    <div class="modal-actions">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-danger" id="del-usr-confirm">Delete User</button>
    </div>`);

  $('#del-usr-confirm').addEventListener('click', async () => {
    $('#del-usr-confirm').disabled = true; $('#del-usr-confirm').textContent = 'Deleting…';
    try { await API.deleteUser(id); toast('User deleted.', 'success'); closeModal(); loadUsers(); }
    catch (err) { toast(err.message, 'error'); closeModal(); }
  });
}

window.confirmDelUser = confirmDelUser;

/* ══════════════════════════════════════════════════════
   CLOCK
══════════════════════════════════════════════════════ */
function startClock() {
  const el = $('#topbar-clock');
  function tick() {
    if (el) el.textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  tick();
  setInterval(tick, 1000);
}

/* ══════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════ */
/* ─── Theme management ───────────────────────────────── */
function applyTheme(dark) {
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  if (typeof Chart !== 'undefined') {
    Chart.defaults.color       = dark ? '#7a98b2' : '#193551';
    Chart.defaults.borderColor = dark ? 'rgba(255,255,255,0.07)' : 'rgba(25,53,81,0.09)';
    // Re-render charts if dashboard is visible
    if (S.page === 'dashboard') renderDashboard();
  }
}

function initTheme() {
  const saved = localStorage.getItem('aurum-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = saved ? saved === 'dark' : prefersDark;
  applyTheme(dark);
  return dark;
}

document.addEventListener('DOMContentLoaded', () => {
  // Init theme before anything renders
  let isDark = initTheme();

  // Chart.js defaults (set after theme is applied)
  if (typeof Chart !== 'undefined') {
    Chart.defaults.plugins.legend.labels.boxWidth = 10;
  }

  setupLoginForm();
  setupLogout();
  startClock();

  // Theme toggle
  $('#theme-toggle').addEventListener('click', () => {
    isDark = !isDark;
    localStorage.setItem('aurum-theme', isDark ? 'dark' : 'light');
    applyTheme(isDark);
  });

  // Sidebar nav links
  $$('.nav-item').forEach(item =>
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      if (page) navigateTo(page);
    })
  );

  // Sidebar toggle (mobile flyout, desktop no-op via CSS)
  $('#sidebar-toggle').addEventListener('click', () => {
    $('#sidebar').classList.toggle('open');
  });

  // Close sidebar on mobile when clicking outside
  document.addEventListener('click', (e) => {
    const sidebar = $('#sidebar');
    const toggle  = $('#sidebar-toggle');
    if (window.innerWidth <= 768 && sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) && !toggle.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });

  // Modal: close on overlay click or Escape key
  $('#modal-close').addEventListener('click', closeModal);
  $('#modal-overlay').addEventListener('click', (e) => { if (e.target === $('#modal-overlay')) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // Resume session if token exists in localStorage
  const savedUser  = API.getUser();
  const savedToken = API.getToken();

  if (savedToken && savedUser) {
    S.user = savedUser;
    showApp();
    navigateTo('dashboard');
  } else {
    showLogin();
  }
});

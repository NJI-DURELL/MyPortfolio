/* ═══════════════════════════════════════════════════════════════
   NJI DURELL PORTFOLIO — ADMIN DASHBOARD JAVASCRIPT
   ═══════════════════════════════════════════════════════════════ */

const API_BASE = '/api';

/* ── View elements ──────────────────────────────────────────────── */
const loginView     = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');

/* ════════════════════════════════════════════
   AUTH
════════════════════════════════════════════ */

/* Check session on page load */
(async () => {
  try {
    const res = await fetch(`${API_BASE}/auth/verify`, { credentials: 'include' });
    if (res.ok) {
      showDashboard();
    } else {
      showLogin();
    }
  } catch {
    showLogin();
  }
})();

const showLogin = () => {
  loginView.removeAttribute('hidden');
  dashboardView.setAttribute('hidden', '');
};

const showDashboard = () => {
  loginView.setAttribute('hidden', '');
  dashboardView.removeAttribute('hidden');
  loadAllProjects();
};

/* ── Login form ─────────────────────────────────────────────────── */
const loginForm  = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const loginBtn   = document.getElementById('loginBtn');
const loginBtnText = document.getElementById('loginBtnText');
const loginSpinner = document.getElementById('loginSpinner');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.hidden = true;

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  if (!username || !password) {
    showLoginError('Please fill in all fields.');
    return;
  }

  setLoginLoading(true);

  try {
    const res  = await fetch(`${API_BASE}/auth/login`, {
      method:      'POST',
      headers:     { 'Content-Type': 'application/json' },
      credentials: 'include',
      body:        JSON.stringify({ username, password }),
    });
    const json = await res.json();

    if (res.ok && json.success) {
      showDashboard();
    } else {
      showLoginError(json.message || 'Invalid credentials.');
    }
  } catch {
    showLoginError('Unable to reach the server. Check your connection.');
  } finally {
    setLoginLoading(false);
  }
});

const showLoginError = (msg) => {
  loginError.textContent = msg;
  loginError.hidden = false;
};

const setLoginLoading = (loading) => {
  loginBtn.disabled = loading;
  loginBtnText.textContent = loading ? 'Signing in...' : 'Sign In';
  loginSpinner.classList.toggle('hidden', !loading);
};

/* ── Password visibility toggle ─────────────────────────────────── */
const passwordInput  = document.getElementById('password');
const passwordToggle = document.getElementById('passwordToggle');
const iconEye        = passwordToggle?.querySelector('.icon-eye');
const iconEyeOff     = passwordToggle?.querySelector('.icon-eye-off');

passwordToggle?.addEventListener('click', () => {
  const isVisible = passwordInput.type === 'text';
  passwordInput.type = isVisible ? 'password' : 'text';
  iconEye.classList.toggle('hidden', !isVisible);
  iconEyeOff.classList.toggle('hidden', isVisible);
  passwordToggle.setAttribute('aria-label',
    isVisible ? 'Show password' : 'Hide password');
});

/* ── Logout ─────────────────────────────────────────────────────── */
document.getElementById('logoutBtn')?.addEventListener('click', async () => {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } finally {
    showLogin();
  }
});

/* ════════════════════════════════════════════
   DASHBOARD — PROJECTS
════════════════════════════════════════════ */

const projectsTbody = document.getElementById('projectsTbody');
const tableLoading  = document.getElementById('tableLoading');
const tableWrap     = document.getElementById('tableWrap');
const tableEmpty    = document.getElementById('tableEmpty');
const projectCount  = document.getElementById('projectCount');

let pendingDeleteId    = null;
let pendingDeleteTitle = '';

const loadAllProjects = async () => {
  tableLoading.removeAttribute('hidden');
  tableWrap.setAttribute('hidden', '');
  tableEmpty.setAttribute('hidden', '');

  try {
    const res  = await fetch(`${API_BASE}/projects/all`, { credentials: 'include' });
    const json = await res.json();

    tableLoading.setAttribute('hidden', '');

    if (!json.success) {
      tableEmpty.textContent = 'Failed to load projects.';
      tableEmpty.removeAttribute('hidden');
      return;
    }

    const projects = json.data;
    projectCount.textContent = `${projects.length} project${projects.length !== 1 ? 's' : ''}`;

    if (!projects.length) {
      tableEmpty.removeAttribute('hidden');
      return;
    }

    renderTable(projects);
    tableWrap.removeAttribute('hidden');
  } catch {
    tableLoading.setAttribute('hidden', '');
    tableEmpty.textContent = 'Could not load projects.';
    tableEmpty.removeAttribute('hidden');
  }
};

const renderTable = (projects) => {
  projectsTbody.innerHTML = '';
  const fragment = document.createDocumentFragment();

  projects.forEach(p => {
    const tr = document.createElement('tr');
    tr.dataset.id = p._id;

    const date = new Date(p.createdAt).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });

    const previewCell = p.previewImageUrl
      ? `<img src="${escapeHtml(p.previewImageUrl)}" alt="${escapeHtml(p.title)} preview"
            loading="lazy" onerror="this.parentElement.innerHTML='${placeholderCell()}'" />`
      : placeholderCell();

    const visibleClass = p.isVisible
      ? 'visibility-badge--visible'
      : 'visibility-badge--hidden';
    const visibleLabel = p.isVisible ? 'Visible' : 'Hidden';

    tr.innerHTML = `
      <td class="td-preview">${previewCell}</td>
      <td class="td-title" title="${escapeHtml(p.title)}">${escapeHtml(p.title)}</td>
      <td class="td-url">
        <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer"
          title="${escapeHtml(p.url)}">${escapeHtml(p.url)}</a>
      </td>
      <td class="td-date">${date}</td>
      <td class="td-toggle">
        <button type="button"
          class="visibility-badge ${visibleClass}"
          data-action="toggle"
          data-id="${p._id}"
          aria-label="Toggle visibility for ${escapeHtml(p.title)}">
          ${visibleLabel}
        </button>
      </td>
      <td class="td-actions">
        <button type="button"
          class="btn-icon btn-icon--delete"
          data-action="delete"
          data-id="${p._id}"
          data-title="${escapeHtml(p.title)}"
          aria-label="Delete ${escapeHtml(p.title)}">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </td>
    `;

    fragment.appendChild(tr);
  });

  projectsTbody.appendChild(fragment);
};

/* Delegate table click events (toggle / delete) */
projectsTbody.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const { action, id, title } = btn.dataset;

  if (action === 'toggle') {
    await toggleVisibility(id, btn);
  } else if (action === 'delete') {
    openDeleteModal(id, title);
  }
});

const toggleVisibility = async (id, btn) => {
  btn.disabled = true;
  try {
    const res  = await fetch(`${API_BASE}/projects/${id}/toggle`, {
      method:      'PATCH',
      credentials: 'include',
    });
    const json = await res.json();

    if (res.ok && json.success) {
      const isNowVisible = json.data.isVisible;
      btn.textContent = isNowVisible ? 'Visible' : 'Hidden';
      btn.className = `visibility-badge ${
        isNowVisible ? 'visibility-badge--visible' : 'visibility-badge--hidden'
      }`;
    }
  } catch { /* silently ignore */ } finally {
    btn.disabled = false;
  }
};

/* ── Add project form ───────────────────────────────────────────── */
const addForm    = document.getElementById('addForm');
const addStatus  = document.getElementById('addStatus');
const addBtn     = document.getElementById('addBtn');
const addBtnText = document.getElementById('addBtnText');

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const urlInput = document.getElementById('projectUrl');
  const url = urlInput.value.trim();

  if (!url) {
    showAddStatus('Please enter a URL.', false);
    return;
  }

  try { new URL(url); } catch {
    showAddStatus('That doesn\'t look like a valid URL.', false);
    return;
  }

  setAddLoading(true);
  addStatus.hidden = true;

  try {
    const res  = await fetch(`${API_BASE}/projects`, {
      method:      'POST',
      headers:     { 'Content-Type': 'application/json' },
      credentials: 'include',
      body:        JSON.stringify({ url }),
    });
    const json = await res.json();

    if (res.ok && json.success) {
      showAddStatus(`"${json.data.title}" added successfully.`, true);
      urlInput.value = '';
      loadAllProjects(); // refresh table
    } else {
      showAddStatus(json.message || 'Failed to add project.', false);
    }
  } catch {
    showAddStatus('Server error. Try again.', false);
  } finally {
    setAddLoading(false);
  }
});

const showAddStatus = (msg, success) => {
  addStatus.textContent = msg;
  addStatus.className = `add-form__status add-form__status--${success ? 'success' : 'error'}`;
  addStatus.hidden = false;
};

const setAddLoading = (loading) => {
  addBtn.disabled = loading;
  addBtnText.textContent = loading ? 'Scraping...' : 'Add Project';
};

/* ── Delete modal ───────────────────────────────────────────────── */
const deleteModal        = document.getElementById('deleteModal');
const modalProjectTitle  = document.getElementById('modalProjectTitle');
const modalCancel        = document.getElementById('modalCancel');
const modalConfirm       = document.getElementById('modalConfirm');

const openDeleteModal = (id, title) => {
  pendingDeleteId    = id;
  pendingDeleteTitle = title;
  modalProjectTitle.textContent = title;
  deleteModal.removeAttribute('hidden');
  modalConfirm.focus();
};

const closeDeleteModal = () => {
  deleteModal.setAttribute('hidden', '');
  pendingDeleteId = null;
};

modalCancel.addEventListener('click', closeDeleteModal);
deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !deleteModal.hasAttribute('hidden')) closeDeleteModal();
});

modalConfirm.addEventListener('click', async () => {
  if (!pendingDeleteId) return;

  modalConfirm.disabled = true;
  modalConfirm.textContent = 'Deleting...';

  try {
    const res = await fetch(`${API_BASE}/projects/${pendingDeleteId}`, {
      method:      'DELETE',
      credentials: 'include',
    });
    if (res.ok) {
      closeDeleteModal();
      loadAllProjects();
    }
  } catch { /* silently ignore */ } finally {
    modalConfirm.disabled = false;
    modalConfirm.textContent = 'Delete';
  }
});

/* ── Helpers ────────────────────────────────────────────────────── */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function placeholderCell() {
  return `<div class="td-preview__placeholder">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
      viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  </div>`;
}

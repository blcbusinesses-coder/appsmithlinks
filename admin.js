const client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loginScreen = document.getElementById('login-screen');
const adminPanel  = document.getElementById('admin-panel');
const passcodeEl  = document.getElementById('passcode');
const loginBtn    = document.getElementById('login-btn');
const addBtn      = document.getElementById('add-btn');
const adminLinks  = document.getElementById('admin-links');
const countEl     = document.getElementById('count');

// ── Login ──────────────────────────────────────────────
function tryLogin() {
  if (passcodeEl.value === ADMIN_CODE) {
    sessionStorage.setItem('admin_auth', '1');
    showPanel();
  } else {
    showToast('Wrong code.', 'error');
    passcodeEl.value = '';
    passcodeEl.focus();
  }
}

loginBtn.addEventListener('click', tryLogin);
passcodeEl.addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); });

function showPanel() {
  loginScreen.style.display = 'none';
  adminPanel.style.display  = 'block';
  loadAdminLinks();
}

// Check if already authed this session
if (sessionStorage.getItem('admin_auth') === '1') showPanel();

// ── Load links ─────────────────────────────────────────
async function loadAdminLinks() {
  adminLinks.innerHTML = '<p class="state-msg" style="padding:20px 0;">Loading…</p>';

  const { data, error } = await client
    .from('links')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    adminLinks.innerHTML = '<p class="state-msg">Failed to load.</p>';
    return;
  }

  const links = data || [];
  countEl.textContent = links.length;

  if (links.length === 0) {
    adminLinks.innerHTML = '<p class="state-msg" style="padding:20px 0;">No links yet.</p>';
    return;
  }

  adminLinks.innerHTML = links.map(link => `
    <div class="admin-item" data-id="${link.id}">
      <div class="admin-item-info">
        <div class="admin-item-name">${escHtml(link.name)}</div>
        <div class="admin-item-url">${escHtml(link.url)}</div>
      </div>
      <button class="btn btn-danger delete-btn" data-id="${link.id}">Delete</button>
    </div>
  `).join('');

  adminLinks.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteLink(btn.dataset.id));
  });
}

// ── Add link ───────────────────────────────────────────
addBtn.addEventListener('click', async () => {
  const name = document.getElementById('link-name').value.trim();
  const url  = document.getElementById('link-url').value.trim();
  const desc = document.getElementById('link-desc').value.trim();

  if (!name || !url) {
    showToast('Name and URL are required.', 'error');
    return;
  }

  if (!isValidUrl(url)) {
    showToast('Please enter a valid URL.', 'error');
    return;
  }

  addBtn.disabled = true;
  addBtn.textContent = 'Adding…';

  const { error } = await client.from('links').insert([{ name, url, description: desc }]);

  addBtn.disabled = false;
  addBtn.textContent = 'Add link';

  if (error) {
    showToast('Error: ' + error.message, 'error');
    return;
  }

  document.getElementById('link-name').value = '';
  document.getElementById('link-url').value  = '';
  document.getElementById('link-desc').value = '';
  showToast('Link added!', 'success');
  loadAdminLinks();
});

// ── Delete link ────────────────────────────────────────
async function deleteLink(id) {
  if (!confirm('Delete this link?')) return;

  const { error } = await client.from('links').delete().eq('id', id);

  if (error) {
    showToast('Error: ' + error.message, 'error');
    return;
  }

  showToast('Deleted.', 'success');
  loadAdminLinks();
}

// ── Helpers ────────────────────────────────────────────
function isValidUrl(str) {
  try { new URL(str); return true; } catch { return false; }
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let toastTimer;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 2800);
}

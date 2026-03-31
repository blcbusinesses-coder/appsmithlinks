const client = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const listEl = document.getElementById('links-list');
const searchEl = document.getElementById('search');

let allLinks = [];

async function loadLinks() {
  const { data, error } = await client
    .from('links')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    listEl.innerHTML = '<p class="state-msg">Failed to load links.</p>';
    return;
  }

  allLinks = data || [];
  renderLinks(allLinks);
}

function renderLinks(links) {
  if (links.length === 0) {
    listEl.innerHTML = '<p class="state-msg">No links found.</p>';
    return;
  }

  listEl.innerHTML = links.map(link => {
    const initial = (link.name || '?')[0].toUpperCase();
    const safeUrl = encodeURI(link.url);
    return `
      <a class="link-card" href="${safeUrl}" target="_blank" rel="noopener noreferrer">
        <div class="card-icon">${initial}</div>
        <div class="card-body">
          <div class="card-name">${escHtml(link.name)}</div>
          <div class="card-desc">${escHtml(link.description || '')}</div>
        </div>
        <svg class="card-arrow" xmlns="http://www.w3.org/2000/svg" width="18" height="18"
             viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </a>`;
  }).join('');
}

searchEl.addEventListener('input', () => {
  const q = searchEl.value.trim().toLowerCase();
  if (!q) {
    renderLinks(allLinks);
    return;
  }
  const filtered = allLinks.filter(l =>
    l.name.toLowerCase().includes(q) ||
    (l.description || '').toLowerCase().includes(q)
  );
  renderLinks(filtered);
});

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

loadLinks();

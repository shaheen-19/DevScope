import { apiGet, getDeveloper } from './api.js';
import {
  total,
  languageStats,
  activityLabel,
  repositoryHealth
} from './analytics.js';
import {
  esc,
  repoCard,
  filterRepos,
  healthMarkup
} from './repository.js';
import { compareDevelopers } from './comparison.js';
import {
  getHistory,
  saveHistory,
  clearHistory,
  getFavorites,
  toggleFavorite,
  setTheme,
  getTheme
} from './storage.js';

const $ = selector => document.querySelector(selector);

let currentUser = null;
let currentRepos = [];
let visible = 8;
let chart = null;
let activeController = null;

const fmt = n => Number(n || 0).toLocaleString();

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');

  setTimeout(() => {
    el.classList.remove('show');
  }, 2300);
}

function status(message = '', type = '') {
  const el = $('#status');
  el.textContent = message;
  el.className = `status ${type}`;
}

function showDashboard(show) {
  $('#dashboard').classList.toggle('hidden', !show);
  $('#home').classList.toggle('hidden', show);

  document.querySelectorAll('.utility-section').forEach(section => {
    section.classList.add('hidden');
  });
}

function renderHistory() {
  const items = getHistory();

  $('#historyList').innerHTML = items.length
    ? items.map(name => `
        <button class="history-entry" type="button" data-history="${esc(name)}">
          <span>@${esc(name)}</span>
          <b>Open profile ↗</b>
        </button>
      `).join('')
    : '<p class="muted">Your recent searches will appear here.</p>';
}

function renderFavorites() {
  const list = getFavorites();

  $('#menuFavoriteCount').textContent = list.length;

  $('#favoritesGrid').innerHTML = list.length
    ? list.map(u => `
        <article class="favorite-card">
          <img src="${esc(u.avatar_url)}" alt="">
          <div>
            <strong>${esc(u.name || u.login)}</strong>
            <small>@${esc(u.login)}</small>
          </div>
          <button
            type="button"
            data-remove-favorite="${esc(u.login)}"
            aria-label="Remove ${esc(u.login)} from favorites"
          >×</button>
          <button
            type="button"
            class="button secondary"
            data-open-favorite="${esc(u.login)}"
          >Open</button>
        </article>
      `).join('')
    : '<p class="muted">No saved developers yet. Save a profile to build your shortlist.</p>';
}

function renderProfile(user) {
  const joined = new Date(user.created_at).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric'
  });

  $('#profileCard').innerHTML = `
    <img class="avatar" src="${esc(user.avatar_url)}" alt="${esc(user.login)} avatar">
    <div class="profile-main">
      <h2>${esc(user.name || user.login)}</h2>
      <div class="handle">@${esc(user.login)}</div>
      <p class="bio">${esc(user.bio || 'No public bio provided.')}</p>
      <div class="profile-links">
        ${user.location ? `<span>⌖ ${esc(user.location)}</span>` : ''}
        ${user.company ? `<span>▦ ${esc(user.company)}</span>` : ''}
        ${user.blog ? `
          <a href="${esc(/^https?:\/\//i.test(user.blog) ? user.blog : `https://${user.blog}`)}"
             target="_blank"
             rel="noopener">Website ↗</a>
        ` : ''}
        <span>Joined ${joined}</span>
      </div>
      <div class="button-row">
        <a class="button primary" href="${esc(user.html_url)}" target="_blank" rel="noopener">
          Open GitHub profile ↗
        </a>
        <button id="copyProfile" class="button secondary">Copy profile link</button>
        <button id="favoriteProfile" class="button secondary">
          ${getFavorites().some(x => x.login === user.login) ? '♥ Saved' : '♡ Save developer'}
        </button>
      </div>
    </div>
  `;

  $('#statsGrid').innerHTML = [
    ['Followers', user.followers, 'GitHub profile count'],
    ['Following', user.following, 'GitHub profile count'],
    ['Public repositories', user.public_repos, 'GitHub profile count'],
    ['Stars retrieved', total(currentRepos, 'stargazers_count'), 'Sum across repositories loaded']
  ].map(([k, v, n]) => `
    <article class="stat-card">
      <span>${k}</span>
      <strong>${fmt(v)}</strong>
      <small>${n}</small>
    </article>
  `).join('');

  $('#aboutDetails').innerHTML = [
    ['Account created', new Date(user.created_at).toLocaleDateString()],
    ['Public gists', fmt(user.public_gists)],
    ['Account type', user.type || 'Unknown'],
    ['Retrieved repositories', `${currentRepos.length} of ${user.public_repos} reported`],
    ['Data scope', 'Public API data only']
  ].map(([k, v]) => `
    <div class="detail-row">
      <span>${k}</span>
      <span>${esc(v)}</span>
    </div>
  `).join('');

  $('#allReposLink').href = user.html_url + '?tab=repositories';
}

function renderChart() {
  const stats = languageStats(currentRepos).slice(0, 8);

  $('#chartEmpty').classList.toggle('hidden', stats.length > 0);

  $('#languageLegend').innerHTML = stats.map(([name, count]) => `
    <span>${esc(name)} · ${count}</span>
  `).join('');

  const canvas = $('#languageChart');

  if (!stats.length) {
    $('#chartEmpty').textContent = 'No language data in the retrieved repositories.';
    return;
  }

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 320;
  const h = 205;

  canvas.width = w * dpr;
  canvas.height = h * dpr;

  ctx.scale(dpr, dpr);

  const colors = [
    '#7c72d8',
    '#4d9b91',
    '#d19a55',
    '#5b83bd',
    '#c47a9f',
    '#82945b',
    '#a17bc4',
    '#718096'
  ];

  const total = stats.reduce((sum, item) => sum + item[1], 0);
  let angle = -Math.PI / 2;

  stats.forEach((item, i) => {
    const next = angle + (item[1] / total) * Math.PI * 2;

    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 76, angle, next);
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 27;
    ctx.stroke();

    angle = next;
  });

  ctx.fillStyle = getComputedStyle(document.documentElement)
    .getPropertyValue('--text')
    .trim();

  ctx.textAlign = 'center';
  ctx.font = '700 20px Manrope, sans-serif';
  ctx.fillText(String(total), w / 2, h / 2 + 2);

  ctx.fillStyle = getComputedStyle(document.documentElement)
    .getPropertyValue('--muted')
    .trim();

  ctx.font = '10px Manrope, sans-serif';
  ctx.fillText('repositories', w / 2, h / 2 + 19);
}

function renderRepos() {
  const filtered = filterRepos(currentRepos, {
    query: $('#repoSearch').value,
    language: $('#languageFilter').value,
    sort: $('#repoSort').value,
    minStars: $('#minStars').value,
    activity: $('#activityFilter').value
  });

  $('#repoCount').textContent = filtered.length;

  $('#repoScope').textContent =
    `Showing ${currentRepos.length} repositories retrieved from the public API. GitHub reports ${currentUser.public_repos} public repositories for this profile.`;

  $('#repoGrid').innerHTML = filtered.slice(0, visible).map(repoCard).join('');

  $('#repoEmpty').classList.toggle('hidden', filtered.length > 0);
  $('#loadMore').classList.toggle('hidden', filtered.length <= visible);
}

function renderActivity(events) {
  $('#activityList').innerHTML = events.length
    ? events.map(e => `
        <div class="activity-item">
          <span class="activity-icon">
            ${e.type === 'PushEvent' ? '↥' : e.type === 'PullRequestEvent' ? '⑂' : e.type === 'IssuesEvent' ? '◇' : '◦'}
          </span>
          <div>
            <p>
              <strong>${esc(e.type.replace(/Event$/, ''))}</strong>
              in
              <a href="https://github.com/${esc(e.repo.name)}" target="_blank" rel="noopener">
                ${esc(e.repo.name)}
              </a>
            </p>
            <small>${new Date(e.created_at).toLocaleString()}</small>
          </div>
        </div>
      `).join('')
    : '<p class="muted">No recent public events were returned by the API.</p>';
}

async function buildReadiness(repos) {
  const sample = repos.slice(0, 12);

  $('#readinessSummary').innerHTML =
    '<div class="readiness-loading">Checking repository details…</div>';

  $('#healthGrid').innerHTML =
    '<p class="muted">Reviewing README, description, license and project links.</p>';

  await Promise.all(sample.map(async repo => {
    try {
      await apiGet(
        `/repos/${encodeURIComponent(currentUser.login)}/${encodeURIComponent(repo.name)}/readme`
      );

      repo.has_readme = true;
    } catch (error) {
      if (error.status === 404) {
        repo.has_readme = false;
      } else {
        repo.readme_check_limited = true;
      }
    }
  }));

  const checks = sample.map(r => {
    const h = repositoryHealth(r);

    return {
      repo: r,
      pass: h.passed,
      total: h.total
    };
  });

  const totalChecks = checks.reduce((s, x) => s + x.total, 0);
  const passed = checks.reduce((s, x) => s + x.pass, 0);

  $('#readinessSummary').innerHTML = `
    <div>
      <strong>${checks.length}</strong>
      <span>Repositories reviewed (sample)</span>
    </div>
    <div>
      <strong>${passed}/${totalChecks || 0}</strong>
      <span>Checklist items present</span>
    </div>
    <div>
      <strong>${checks.length ? Math.round(passed / totalChecks * 100) : 0}%</strong>
      <span>Checklist completion · not quality score</span>
    </div>
  `;

  $('#healthGrid').innerHTML =
    checks.map(x => healthMarkup(x.repo)).join('') ||
    '<p class="muted">No repositories available to inspect.</p>';
}

async function searchProfile(raw, push = true) {
  let name = raw.trim();

  if (!name) return;

  try {
    if (name.includes('github.com/')) {
      name = new URL(
        name.startsWith('http') ? name : `https://${name}`
      ).pathname.split('/').filter(Boolean)[0] || '';
    }
  } catch {}

  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(name)) {
    status('Enter a valid GitHub username (letters, numbers and hyphens).', 'error');
    return;
  }

  if (activeController) {
    activeController.abort();
  }

  activeController = new AbortController();

  const signal = activeController.signal;

  status(`Analyzing @${name}…`, 'loading');
  $('#searchButton').disabled = true;

  showDashboard(false);
  $('#home').classList.remove('hidden');

  try {
    const [{ user, repos }, events] = await Promise.all([
      getDeveloper(name, { signal }),
      apiGet(`/users/${encodeURIComponent(name)}/events/public?per_page=10`, { signal })
    ]);

    if (signal.aborted) return;

    currentUser = user;
    currentRepos = repos;
    visible = 8;

    $('#usernameInput').value = user.login;

    renderProfile(user);
    renderChart();

    const langs = [...new Set(
      repos.map(r => r.language).filter(Boolean)
    )].sort();

    $('#languageFilter').innerHTML =
      '<option value="all">All languages</option>' +
      langs.map(l => `<option value="${esc(l)}">${esc(l)}</option>`).join('');

    $('#repoSearch').value = '';
    $('#minStars').value = '0';
    $('#activityFilter').value = 'all';
    $('#repoSort').value = 'stars';

    renderRepos();
    renderActivity(events);

    saveHistory(user.login);
    renderHistory();
    renderFavorites();

    if (push) {
      const url = new URL(location.href);
      url.searchParams.set('user', user.login);
      history.replaceState({}, '', url);
    }

    showDashboard(true);

    window.scrollTo({
      top: 0,
      behavior: 'instant'
    });

    status('');

    await buildReadiness(repos);
  } catch (error) {
    if (error.name !== 'AbortError') {
      showDashboard(false);
      status(error.message, 'error');
    }
  } finally {
    $('#searchButton').disabled = false;
  }
}

$('#searchForm').addEventListener('submit', e => {
  e.preventDefault();
  searchProfile($('#usernameInput').value);
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-history]');

  if (b) {
    $('#usernameInput').value = b.dataset.history;

    document.querySelectorAll('.utility-section').forEach(section => {
      section.classList.add('hidden');
    });

    searchProfile(b.dataset.history);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
});

[
  'repoSearch',
  'languageFilter',
  'repoSort',
  'minStars',
  'activityFilter'
].forEach(id => {
  $('#' + id).addEventListener(
    id === 'repoSearch' || id === 'minStars' ? 'input' : 'change',
    () => {
      visible = 8;
      renderRepos();
    }
  );
});

$('#loadMore').addEventListener('click', () => {
  visible += 8;
  renderRepos();
});

document.addEventListener('click', async e => {
  if (e.target.id === 'copyProfile' && currentUser) {
    try {
      await navigator.clipboard.writeText(currentUser.html_url);
      toast('Profile link copied.');
    } catch {
      toast('Clipboard unavailable. Copy the profile URL from GitHub.');
    }
  }

  if (e.target.id === 'favoriteProfile' && currentUser) {
    const result = toggleFavorite(currentUser);

    renderFavorites();
    renderProfile(currentUser);

    toast(
      result.saved
        ? 'Developer saved to favorites.'
        : 'Removed from favorites.'
    );
  }

  const remove = e.target.closest('[data-remove-favorite]');

  if (remove) {
    const current = getFavorites().find(
      x => x.login === remove.dataset.removeFavorite
    );

    if (current) {
      toggleFavorite({ login: current.login });
      renderFavorites();

      if (currentUser) {
        renderProfile(currentUser);
      }
    }
  }

  const open = e.target.closest('[data-open-favorite]');

  if (open) {
    $('#usernameInput').value = open.dataset.openFavorite;
    searchProfile(open.dataset.openFavorite);
  }
});

$('#compareForm').addEventListener('submit', async e => {
  e.preventDefault();

  const a = $('#compareOne').value.trim();
  const b = $('#compareTwo').value.trim();

  if (a.toLowerCase() === b.toLowerCase()) {
    $('#compareStatus').textContent = 'Enter two different usernames.';
    return;
  }

  $('#compareStatus').textContent = 'Comparing public profiles…';
  $('#compareStatus').className = 'status loading';
  $('#compareOutput').innerHTML = '';

  try {
    $('#compareOutput').innerHTML = await compareDevelopers(a, b);

    $('#compareStatus').textContent = 'Comparison ready.';
    $('#compareStatus').className = 'status';
  } catch (err) {
    $('#compareStatus').textContent = err.message;
    $('#compareStatus').className = 'status error';
  }
});

function closeMenu() {
  document.body.classList.remove('menu-open');
  $('#menuToggle').setAttribute('aria-expanded', 'false');
  $('#sideMenu').setAttribute('aria-hidden', 'true');
}

function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');

  if (currentRepos.length) {
    renderChart();
  }
}

$('#themeToggle').addEventListener('click', toggleTheme);
$('#menuThemeToggle').addEventListener('click', toggleTheme);

$('#menuToggle').addEventListener('click', () => {
  document.body.classList.add('menu-open');
  $('#menuToggle').setAttribute('aria-expanded', 'true');
  $('#sideMenu').setAttribute('aria-hidden', 'false');
});

$('#menuClose').addEventListener('click', closeMenu);
$('#menuBackdrop').addEventListener('click', closeMenu);

document.querySelectorAll('.menu-link[data-target]').forEach(button => {
  button.addEventListener('click', () => {
    const target = button.dataset.target;

    closeMenu();

    $('#home').classList.add('hidden');
    $('#dashboard').classList.add('hidden');

    document.querySelectorAll('.utility-section').forEach(section => {
      section.classList.add('hidden');
    });

    $('#' + target).classList.remove('hidden');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
});

$('#clearHistory').addEventListener('click', () => {
  clearHistory();
  renderHistory();
  toast('Search history cleared.');
});

function goHome() {
  if (activeController) {
    activeController.abort();
  }

  $('#dashboard').classList.add('hidden');

  document.querySelectorAll('.utility-section').forEach(section => {
    section.classList.add('hidden');
  });

  $('#home').classList.remove('hidden');
  $('#status').textContent = '';

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });

  $('#usernameInput').focus();
}

$('#backHome').addEventListener('click', goHome);
$('#changeProfile').addEventListener('click', goHome);
$('#homeNav').addEventListener('click', goHome);

document.querySelector('[data-home]').addEventListener('click', () => {
  closeMenu();
  goHome();
});

document.querySelectorAll('.brand').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    goHome();
  });
});

$('#printReport').addEventListener('click', () => {
  window.print();
});

setTheme(getTheme());
renderHistory();
renderFavorites();

const initial = new URLSearchParams(location.search).get('user');

if (initial) {
  $('#usernameInput').value = initial;
  searchProfile(initial, false);
}

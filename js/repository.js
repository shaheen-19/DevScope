import { activityLabel, repositoryHealth } from './analytics.js';

export const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

export function repoCard(repo) {
  return `
    <article class="repo-card">
      <div class="repo-top">
        <h3>
          <a
            href="${esc(repo.html_url)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${esc(repo.name)}
          </a>
        </h3>
        <span class="badge">${repo.fork ? 'Fork' : 'Repository'}</span>
      </div>

      <p>${esc(repo.description || 'No description provided.')}</p>

      <div class="repo-meta">
        <span>
          ${repo.language
            ? `<i class="language-dot"></i>${esc(repo.language)}`
            : 'Language n/a'}
        </span>
        <span>★ ${Number(repo.stargazers_count) || 0}</span>
        <span>⑂ ${Number(repo.forks_count) || 0}</span>
        <span>Updated ${activityLabel(repo.pushed_at)}</span>
      </div>

      <div class="repo-badges">
        ${repo.license?.spdx_id
          ? `<span class="badge">${esc(repo.license.spdx_id)}</span>`
          : '<span class="badge">No license detected</span>'}

        ${repo.archived
          ? '<span class="badge">Archived</span>'
          : ''}
      </div>
    </article>
  `;
}

export function filterRepos(repos, controls) {
  const query = controls.query.trim().toLowerCase();
  const min = Math.max(0, Number(controls.minStars) || 0);
  const days = controls.activity === 'all'
    ? null
    : Number(controls.activity);

  return repos
    .filter(r =>
      (controls.language === 'all' || r.language === controls.language) &&
      (Number(r.stargazers_count) || 0) >= min &&
      (
        !query ||
        (r.name + ' ' + (r.description || ''))
          .toLowerCase()
          .includes(query)
      ) &&
      (
        !days ||
        (
          r.pushed_at &&
          (Date.now() - new Date(r.pushed_at).getTime()) <= days * 86400000
        )
      )
    )
    .sort((a, b) =>
      controls.sort === 'updated'
        ? new Date(b.pushed_at) - new Date(a.pushed_at)
        : controls.sort === 'forks'
          ? b.forks_count - a.forks_count
          : controls.sort === 'name'
            ? a.name.localeCompare(b.name)
            : b.stargazers_count - a.stargazers_count
    );
}

export function healthMarkup(repo) {
  const h = repositoryHealth(repo);

  return `
    <article class="health-card">
      <h4>
        <a
          href="${esc(repo.html_url)}"
          target="_blank"
          rel="noopener"
        >
          ${esc(repo.name)}
        </a>
        <span class="badge">${h.passed}/${h.total} checks</span>
      </h4>

      ${h.checks.map(([label, ok, why]) => `
        <p>
          <span class="health-status">
            ${ok === null ? '?' : ok ? '✓' : '○'} ${label}:
          </span>
          ${ok === null
            ? 'Could not verify'
            : ok
              ? 'Present'
              : 'Needs attention'}
          — ${why}
        </p>
      `).join('')}
    </article>
  `;
}

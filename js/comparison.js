import { apiGet, getDeveloper } from './api.js';
import { total, languageStats } from './analytics.js';
import { esc } from './repository.js';

const metrics = (user, repos, events) => ({
  'Followers': user.followers,
  'Following': user.following,
  'Public repositories (profile)': user.public_repos,
  'Repositories retrieved': repos.length,
  'Stars in retrieved repositories': total(repos, 'stargazers_count'),
  'Forks in retrieved repositories': total(repos, 'forks_count'),
  'Public events returned': events.length
});

export async function compareDevelopers(a, b) {
  const [one, two] = await Promise.all([
    getDeveloper(a),
    getDeveloper(b)
  ]);

  const [eventsOne, eventsTwo] = await Promise.all([
    apiGet(`/users/${encodeURIComponent(one.user.login)}/events/public?per_page=10`),
    apiGet(`/users/${encodeURIComponent(two.user.login)}/events/public?per_page=10`)
  ]);

  const m1 = metrics(one.user, one.repos, eventsOne);
  const m2 = metrics(two.user, two.repos, eventsTwo);

  const langs = repos =>
    languageStats(repos)
      .slice(0, 5)
      .map(([language, count]) => `${esc(language)} (${count})`)
      .join(', ') || 'Not available';

  const card = (u, m, repos) => `
    <article class="comparison-card">
      <h3>
        <img
          src="${esc(u.avatar_url)}"
          alt=""
          width="32"
          style="border-radius:50%;vertical-align:middle;margin-right:8px"
        >
        ${esc(u.login)}
      </h3>
      ${Object.keys(m).map(k => `
        <div class="comparison-metric">
          <span>${esc(k)}</span>
          <strong>${Number(m[k]).toLocaleString()}</strong>
        </div>
      `).join('')}
      <p class="comparison-note">
        <strong>Top languages in retrieved repositories:</strong>
        ${langs(repos)}
      </p>
    </article>
  `;

  return `
    <div class="comparison-grid">
      ${card(one.user, m1, one.repos)}
      ${card(two.user, m2, two.repos)}
    </div>
    <p class="comparison-note">
      Metrics reflect public API data retrieved at comparison time.
      Repository totals may be partial (up to 100 repositories per profile in this version).
      Public event counts are only the number of recent events returned by the endpoint.
      Popularity metrics do not measure engineering ability.
    </p>
  `;
}

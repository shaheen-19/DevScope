export const total = (items, key) =>
  items.reduce((sum, item) => sum + (Number(item[key]) || 0), 0);

export function languageStats(repos) {
  const counts = {};

  repos.forEach(repo => {
    if (repo.language) {
      counts[repo.language] = (counts[repo.language] || 0) + 1;
    }
  });

  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

export function activityLabel(date) {
  if (!date) return 'Unknown';

  const days = Math.floor(
    (Date.now() - new Date(date).getTime()) / 86400000
  );

  if (!Number.isFinite(days)) return 'Unknown';
  if (days < 1) return 'Today';
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;

  return `${Math.floor(days / 365)} years ago`;
}

export function repositoryHealth(repo) {
  const checks = [
    [
      'Description',
      Boolean(repo.description),
      'A concise description helps visitors understand the project.'
    ],
    [
      'README',
      repo.readme_check_limited ? null : Boolean(repo.has_readme),
      'A README helps explain setup, usage and project purpose.'
    ],
    [
      'License',
      Boolean(repo.license),
      'A license clarifies how others may use and distribute the project.'
    ],
    [
      'Recent maintenance',
      repo.pushed_at
        ? (Date.now() - new Date(repo.pushed_at).getTime()) < 365 * 86400000
        : false,
      'Recent pushes can indicate maintenance, but inactivity alone does not mean a project is poor.'
    ],
    [
      'Homepage / demo',
      Boolean(repo.homepage),
      'A demo or project page makes it easier to explore the result.'
    ]
  ];

  return {
    checks,
    passed: checks.filter(x => x[1] === true).length,
    total: checks.filter(x => x[1] !== null).length
  };
}

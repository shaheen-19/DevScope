const read = (key, fallback = []) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

export const getHistory = () => read('devscope:history');

export function saveHistory(username) {
  const items = [
    username,
    ...getHistory().filter(
      x => x.toLowerCase() !== username.toLowerCase()
    )
  ].slice(0, 7);

  try {
    localStorage.setItem('devscope:history', JSON.stringify(items));
  } catch {}

  return items;
}

export function clearHistory() {
  localStorage.removeItem('devscope:history');
}

export const getFavorites = () => read('devscope:favorites');

export function toggleFavorite(user) {
  const items = getFavorites();

  const exists = items.some(
    x => x.login.toLowerCase() === user.login.toLowerCase()
  );

  const next = exists
    ? items.filter(
        x => x.login.toLowerCase() !== user.login.toLowerCase()
      )
    : [
        {
          login: user.login,
          name: user.name,
          avatar_url: user.avatar_url,
          html_url: user.html_url
        },
        ...items
      ];

  try {
    localStorage.setItem('devscope:favorites', JSON.stringify(next));
  } catch {}

  return {
    items: next,
    saved: !exists
  };
}

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme;

  try {
    localStorage.setItem('devscope:theme', theme);
  } catch {}
}

export function getTheme() {
  try {
    return localStorage.getItem('devscope:theme') || 'dark';
  } catch {
    return 'dark';
  }
}

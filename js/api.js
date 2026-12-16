const API_BASE = 'https://api.github.com';
const CACHE_TTL = 8 * 60 * 1000;

export async function apiGet(path, { signal, cache = true } = {}) {
  const key = `devscope:cache:${path}`;

  if (cache) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));

      if (saved && Date.now() - saved.savedAt < CACHE_TTL) {
        return saved.data;
      }
    } catch {}
  }

  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        Accept: 'application/vnd.github+json'
      },
      signal
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }

    throw new Error(
      'Network request failed. Check your internet connection and try again.'
    );
  }

  if (response.status === 404) {
    const error = new Error(
      'GitHub user or resource not found. Check the username.'
    );
    error.status = 404;
    throw error;
  }

  if (response.status === 403 || response.status === 429) {
    const reset = response.headers.get('X-RateLimit-Reset');

    const when = reset
      ? ` Try again after ${new Date(Number(reset) * 1000).toLocaleTimeString()}.`
      : ' Please wait before trying again.';

    const error = new Error(`GitHub API rate limit reached.${when}`);
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(
      `GitHub returned an error (${response.status}).`
    );
    error.status = response.status;
    throw error;
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      'GitHub returned an unreadable response. Please retry.'
    );
  }

  if (cache) {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          savedAt: Date.now(),
          data
        })
      );
    } catch {}
  }

  return data;
}

export const usernamePath = name =>
  `/users/${encodeURIComponent(name)}`;

export async function getDeveloper(name, options = {}) {
  const user = await apiGet(usernamePath(name), options);

  const repos = await apiGet(
    `${usernamePath(name)}/repos?per_page=100&sort=updated&type=owner`,
    options
  );

  return {
    user,
    repos: Array.isArray(repos) ? repos : []
  };
}

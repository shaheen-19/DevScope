# DevScope — GitHub Developer Intelligence Platform

DevScope is a responsive, browser-based GitHub profile and repository explorer built with **HTML5, CSS3 and vanilla JavaScript**. It uses the official GitHub REST API to display public profile data, explore repositories, compare two public profiles, and generate a transparent repository documentation/maintenance checklist.

> **Scope note:** DevScope analyzes public information returned by GitHub. It does not measure developer skill, code quality, security, or employability. It does not provide GitHub sign-in, private repository access, payments, or a backend database.

## Problem statement

A GitHub profile contains useful information, but reviewing a developer's repositories one by one can be time-consuming. DevScope brings public profile statistics, repository discovery, language distribution, recent public events, comparison, and documentation-readiness signals into one interface.

## Objectives

- Retrieve and present public GitHub profile and repository data.
- Make repository collections easier to search, filter, sort and browse.
- Summarize language usage and selected public activity.
- Compare visible metrics from two public profiles without ranking personal ability.
- Identify repository documentation and maintenance signals with clear criteria.
- Save favorites, recent searches and theme preferences locally in the browser.

## Features

### Profile explorer
- Search public GitHub usernames or paste a full GitHub profile URL.
- Profile avatar, name, bio, location, company, website, account age, followers, following, public repository count and profile link.
- Public repositories with description, language, stars, forks, license, and last-push date.
- Recent public events where the API returns them.

### Repository explorer
- Search repository names and descriptions.
- Filter by language, minimum stars and last-push window.
- Sort by stars, forks, recently updated or name.
- Load more results from the retrieved repository list.

### Analytics and comparison
- Sum of stars and forks across the repositories retrieved by this app.
- Language distribution chart (Canvas API).
- Side-by-side comparison of followers, following, public repository count, retrieved repository count, stars and forks.
- Comparison labels explicitly distinguish profile totals from values calculated from the repositories retrieved.

### Repository readiness checklist
For up to 12 recently updated repositories, DevScope checks:
- Description present.
- README presence through GitHub's repository README endpoint.
- License metadata present.
- A push within the last year.
- Homepage/demo URL present.

The report presents the checklist results only. It does not generate improvement suggestions and is not a code-quality, security, test-coverage or developer-skill score. README checks may be marked unverified if the API is unavailable or rate-limited.

### Personal preferences
- Favorites and recent searches stored in `localStorage`.
- Remove saved developers and clear search history.
- Open comparison, saved profiles and recent searches from the three-line menu.
- Dark/light theme preference.
- Copy public profile URL.
- Print the readiness report or save it as PDF using the browser print dialog.

## Technology stack

- HTML5
- CSS3 (responsive layout, themes, focus states, print styles)
- Vanilla JavaScript ES modules
- GitHub REST API
- Canvas API via CDN for the language chart
- Browser `localStorage` for cache and preferences

No application backend or SQL database is required for this public-data frontend. **Do not put a personal GitHub token in browser code.** The app makes unauthenticated public API requests and is subject to GitHub's unauthenticated rate limits.

## Project structure

```text
devscope/
├── index.html
├── README.md
├── css/
│   ├── styles.css
│   └── responsive.css
├── js/
│   ├── api.js
│   ├── analytics.js
│   ├── app.js
│   ├── comparison.js
│   ├── repository.js
│   └── storage.js
└── screenshots/
    └── (add real screenshots after running the app)
```

## Run locally

Because the JavaScript uses ES modules, open the folder through a local web server rather than double-clicking `index.html`.

### VS Code Live Server (recommended)

1. Open the `devscope` folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.

That is all. This is a static frontend project: **no Python, no backend, and no `npm install` are required.**

## API endpoints used

- `GET /users/{username}` — public profile.
- `GET /users/{username}/repos?per_page=100&sort=updated&type=owner` — up to 100 owned public repositories, sorted by update time.
- `GET /users/{username}/events/public?per_page=10` — recent public events.
- `GET /repos/{owner}/{repo}/readme` — README existence check for a limited sample.

Official documentation: https://docs.github.com/en/rest

## Data limitations

- This version retrieves **up to 100 repositories** for a profile. The profile's `public_repos` field may be higher. Dashboard sums and language charts apply only to the retrieved list, not necessarily every public repository.
- Recent events are limited to the results returned by GitHub and may be empty.
- GitHub's public API has rate limits. DevScope caches successful GET responses in `localStorage` for eight minutes. Clear the site's storage to clear cached API responses.
- Some fields may be absent or hidden. The interface handles missing values rather than inventing them.
- The API does not expose a complete contribution graph through these endpoints. The activity panel shows returned public events, not a full contribution history.
- Repository “recent maintenance” means a push date within the last 365 days. This is a simple signal, not a judgement that inactive repositories are bad.
- README checks cover at most 12 recently updated repositories to limit API calls.
- Canvas API and Google Fonts are loaded from CDNs, so those enhancements require an internet connection.

## Testing checklist

Run these checks in a browser with an internet connection:

- [ ] Valid username (for example `torvalds` or `gaearon`).
- [ ] Nonexistent username (expect a clear not-found message).
- [ ] Empty username (browser required-field validation).
- [ ] Profile with few/no public repositories (empty states should render).
- [ ] Repository with missing description or language.
- [ ] Disconnect network and search (network error message).
- [ ] Repeat requests until GitHub rate limit is reached (rate-limit message).
- [ ] Search, filter, sort, minimum-star filter and Load More.
- [ ] Switch dark/light theme and refresh.
- [ ] Save/remove a favorite and refresh.
- [ ] Clear search history.
- [ ] Compare two different usernames and then an invalid username.
- [ ] Print the readiness report.
- [ ] Check narrow mobile, tablet and desktop widths.

## Screenshots and deployment

Screenshots are intentionally not fabricated. After running the project, capture the profile overview, repository explorer, comparison result and readiness report, then place the images in `screenshots/` and link them here. Example Markdown:

```md
![DevScope overview](screenshots/overview.png)
![Repository explorer](screenshots/repositories.png)
![Developer comparison](screenshots/comparison.png)
![Readiness report](screenshots/readiness.png)
```

**Live demo:** Not deployed yet. After pushing this folder to a GitHub repository, enable GitHub Pages in **Settings → Pages → Deploy from a branch**, select the `main` branch and `/ (root)` folder, then add the generated Pages URL here.

## Future enhancements

- Retrieve all repository pages with explicit pagination rather than limiting the current view to 100 repositories.
- Add optional authenticated API access through a secure server-side proxy if higher rate limits become necessary; never expose tokens in client-side code.
- Add more robust keyboard navigation and automated browser tests.
- Add export formats such as JSON/CSV for the analysis data.
- Add a backend only if user accounts, cross-device favorites or persistent shared reports become real requirements.

## Interview talking points

1. Why use `async/await` and `Promise.all` for independent API requests?
2. How are 404, rate-limit, network and abort errors handled?
3. Why is API response caching useful, and what are its limitations?
4. Why are values such as total stars labelled as “retrieved” rather than account-wide totals?
5. How do search, language filtering, sorting and pagination work on the retrieved array?
6. How are user-controlled and API-provided strings escaped before rendering HTML?
7. Why is `localStorage` appropriate for local favorites and preferences but not secrets?
8. Why does the readiness checklist avoid claiming to measure code quality or developer skill?
9. What information is unavailable from the selected public API endpoints?
10. How would you safely add authenticated requests if the app later needed higher rate limits?

## License

Choose and add a license file before publishing if you want to grant others explicit reuse rights. The project currently does not declare a license.

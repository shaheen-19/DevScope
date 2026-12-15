# DevScope – GitHub Developer Intelligence Platform

**Explore developers. Understand repositories. Discover public work.**

DevScope is a web-based GitHub developer exploration platform that allows users to analyze public GitHub profiles, explore repositories, compare developers, and review repository information through an interactive dashboard.

It uses the GitHub REST API to retrieve publicly available developer information and presents it in an organized interface.

---

## Project Preview

### Home Page
![DevScope Home](screenshots/home.png)

### Developer Overview
![Developer Overview](screenshots/developer-overview.png)

### Repository Explorer
![Repository Explorer](screenshots/repositories.png)

### Repository Readiness
![Repository Readiness](screenshots/repository-readiness.png)

### Developer Comparison
![Developer Comparison](screenshots/developer-comparison.png)

### GitHub Timeline
![GitHub Timeline](screenshots/github-timeline.png)

---

## Key Features

### 1. Developer Profile Exploration
- Search using a GitHub username or profile URL.
- View developer profile information.
- Explore followers, following, and public repositories.
- Access the original GitHub profile.
- Save favourite developer profiles.

### 2. Programming Language Distribution
- Explore programming languages used across public repositories.
- Visualize language distribution through charts.

### 3. Repository Explorer
- Browse public repositories.
- Search repositories by name.
- Filter by programming language.
- Filter by minimum stars and recent activity.
- Sort by stars, forks, last updated date, and repository name.
- View repository descriptions and available metadata.

### 4. Repository Readiness Checklist
Review useful repository information, including:
- Repository description.
- README availability.
- License availability.
- Recent maintenance.
- Homepage or demo link.

View checklist completion progress across reviewed repositories.

### 5. Developer Comparison
- Compare two public GitHub profiles.
- View their publicly available statistics.
- Explore differences through a side-by-side comparison.

### 6. GitHub Activity Timeline
- Explore recent public GitHub events.
- View available developer activity information.

### 7. Additional Features
- Saved developer profiles.
- Search history.
- Light and dark themes.
- Print-friendly repository report.

---

## Technology Stack

| Technology | Usage |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | Styling and responsive layout |
| JavaScript (ES6+) | Application logic and interactions |
| GitHub REST API | Retrieving public GitHub data |
| Chart.js | Data visualization |
| Local Storage | Saving browser-side preferences and data |

---

## Project Structure

```text
DevScope/
│
├── assets/
│
├── css/
│   ├── styles.css
│   └── responsive.css
│
├── js/
│   ├── analytics.js
│   ├── api.js
│   ├── app.js
│   ├── comparison.js
│   ├── repository.js
│   └── storage.js
│
├── screenshots/
│   ├── home.png
│   ├── developer-overview.png
│   ├── repositories.png
│   ├── repository-readiness.png
│   ├── developer-comparison.png
│   └── github-timeline.png
│
├── index.html
├── README.md
└── .gitignore
```

---

## Getting Started

Follow these steps to run DevScope locally.

### Prerequisites
- Visual Studio Code
- Google Chrome or another modern browser
- VS Code Live Server extension

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/shaheen-19/DevScope.git
```

**2. Open the project folder**

Open the cloned folder in Visual Studio Code.

**3. Launch the application**

- Open `index.html`.
- Right-click the file.
- Select **Open with Live Server**.

**4. Explore DevScope**

Enter a GitHub username or profile URL and select **Analyze Profile**.

---

## API Integration

DevScope integrates with the GitHub REST API to retrieve publicly available information, including:

- Developer profiles.
- Public repositories.
- Repository languages.
- Recent public events.

**API Documentation:** https://docs.github.com/en/rest

**Note:** GitHub applies API rate limits to requests. Available information depends on the public data returned by GitHub.

---

## Future Enhancements

- More detailed developer activity insights.
- Additional repository analysis metrics.
- Enhanced profile comparison.
- Further accessibility and usability improvements.

---

## Author

**Shaheen**

Computer Science and Engineering Student

GitHub: [@shaheen-19](https://github.com/shaheen-19)

---

*Built as a frontend project to explore GitHub's public developer ecosystem.*

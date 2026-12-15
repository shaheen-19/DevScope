# DevScope – GitHub Developer Intelligence Platform

**Explore developers. Understand repositories. Discover public work.**

DevScope is a web-based platform designed to explore public GitHub developer profiles, analyze repositories, compare developers, and understand their public development activity through an interactive dashboard.

It integrates the GitHub REST API to retrieve publicly available developer information and presents it in a structured and user-friendly interface.

---

## Project Preview

### Home Page
A clean landing page where users can enter a GitHub username or profile URL to start exploring a developer profile.

![DevScope Home](screenshots/DevScope%20Home.png)

### Developer Overview
Displays developer profile information, public statistics, programming language distribution, and account details.


![Developer Overview](screenshots/Developer%20Overview.png)
### Developer Comparison
Allows users to compare two public GitHub developer profiles and explore their available statistics side by side.
![Developer Comparison](screenshots/Developer%20Comparison.png)

---

## Features

### 1. Developer Profile Analysis
- Search using a GitHub username or profile URL.
- View developer profile information and avatar.
- Explore followers, following, and public repositories.
- View account details and profile information.
- Open the original GitHub profile.
- Save favourite developer profiles.

### 2. Programming Language Distribution
- Explore programming languages used across public repositories.
- Visualize language distribution through charts.

### 3. Repository Explorer
- Browse public repositories.
- Search repositories by name.
- Filter by programming language.
- Filter by minimum stars.
- Filter repositories based on recent activity.
- Sort by stars, forks, recently updated date, and repository name.
- View repository descriptions and available details.

### 4. Repository Readiness Checklist
Review useful repository information through a checklist:
- Repository description availability.
- README availability.
- License availability.
- Recent maintenance.
- Homepage or demo link availability.

View checklist completion progress for the reviewed repositories.

### 5. Developer Comparison
- Compare two public GitHub developer profiles.
- Explore publicly available profile statistics.
- View developer information side by side.

### 6. GitHub Activity Timeline
- Explore recent public GitHub events.
- View available developer activity information.

### 7. Additional Features
- Save favourite developers.
- View search history.
- Switch between light and dark themes.
- Print repository reports.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | Styling and responsive design |
| JavaScript (ES6+) | Application logic and interactivity |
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
│   └── developer-comparison.png
│
├── index.html
├── README.md
└── .gitignore
```

---

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Visual Studio Code
- Google Chrome or any modern web browser
- VS Code Live Server extension

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/shaheen-19/DevScope.git
```

**2. Open the project**

Open the cloned project folder in Visual Studio Code.

**3. Launch the application**

- Open `index.html`.
- Right-click the file.
- Select **Open with Live Server**.

**4. Explore DevScope**

Enter a GitHub username or profile URL and click **Analyze Profile**.

---

## API Integration

DevScope uses the GitHub REST API to retrieve publicly available information, including:

- Developer profiles.
- Public repositories.
- Repository languages.
- Recent public events.

API Documentation:  
https://docs.github.com/en/rest

**Note:** GitHub API rate limits apply to unauthenticated requests. The information displayed depends on the public data available through GitHub.

---

## Future Enhancements

- More detailed developer activity insights.
- Additional repository analysis metrics.
- Enhanced developer comparison.
- Further improvements to accessibility and usability.

---

## Author

**Shaheen**

Computer Science and Engineering Student

GitHub: [@shaheen-19](https://github.com/shaheen-19)

---

*Built to explore GitHub developers and understand their public work.*

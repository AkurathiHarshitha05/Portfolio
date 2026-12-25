# Akurathi Harshitha | AI Engineer

Portfolio website: plain HTML, CSS and JavaScript, no build step.

## Content schema (`data/portfolio.json`)

Edit this file only. A section with no content is hidden.

| Key | Fields |
|---|---|
| `lastUpdated` | date shown in the footer |
| `identity` | `name`, `logo`, `role`, `valueProposition`, `availability`, `location`, `photo`, `resume` |
| `contact` | `email`, `github`, `linkedin`, `formspree` (optional endpoint URL) |
| `githubRepos` | `username`, `count`, `exclude` (repo names) |
| `projects[]` | `title`, `domain` (ML, DL, NLP, GenAI, RAG, Agentic AI), `image`, `problem`, `solution`, `stack[]`, `keywords[]`, `demo`, `github`, `evaluation`, `contribution`, `limitations` |
| `about[]` | paragraphs |
| `skills[]` | `category`, `items[]` |
| `capstone` | `title`, `tagline`, `image`, `problem`, `users`, `features[]`, `architecture`, `stack[]`, `deployment`, `evaluation`, `contribution`, `limitations`, `demo`, `github`, `video` |
| `training` | `summary`, `stages[]` of `title`, `detail` |
| `education[]` | `degree`, `institution`, `year`, `score` |
| `certifications[]` | `name`, `issuer`, `date`, `url` |
| `achievements[]` | `title`, `detail`, `url` |
| `blog[]` | `title`, `summary`, `url` |

## Editing
- Photo: add `assets/photo.jpg`, then set `"photo": "assets/photo.jpg"`.
- Résumé: add `assets/resume.pdf`, then set `"resume": "assets/resume.pdf"`. The buttons then appear.
- Example project:

```json
{ "title": "", "domain": "ML", "problem": "", "solution": "", "stack": [], "github": "" }
```

Never put API keys, passwords or private data in this repository.

## Run locally
`python -m http.server 8000`, then open http://localhost:8000. Double-clicking `index.html` will not load the data.

## Deploy
Repository **Settings → Pages → Deploy from a branch → main / (root) → Save**.
Address: https://akurathiharshitha05.github.io/Portfolio/

GitHub Pages serves static files only. Host any app backend separately and link to it.

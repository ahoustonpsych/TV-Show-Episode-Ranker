# TV Episode Ranker

A small JavaScript web app that lets you rank episodes of a TV show by choosing between two episodes at a time (“which do you prefer?”). Rankings are stored in your browser and you can view results by show or by season.

## How to run

Open `index.html` in a modern browser (double-click or “Open with” your browser). No build step or server required.

To avoid file:// restrictions in some browsers, you can serve the folder locally, for example:

```bash
npx serve .
# or: python -m http.server 8000
```

Then go to the URL shown (e.g. http://localhost:3000).

## How it works

- **Rank**: Pick a show, then choose between two episodes each time. Each choice updates an internal score (Elo-style). The more you compare, the more accurate your ranking.
- **Breakdown**: View your current ranking for the selected show. Use the “Season” dropdown to see only one season.
- **Reset**: “Reset rankings” clears saved data for the current show and starts over.

## Adding more shows

Edit `js/data.js` and add more objects to the `SHOWS` array. Each show needs:

- `id` – unique string (e.g. `'seinfeld'`)
- `name` – display name
- `seasons` – array of `{ number, episodes }`, where each episode has `{ id, title, episodeNumber }`

Use a unique `id` per episode (e.g. `showId_s1e1`).

## Sync with GitHub

From this folder in a terminal where Git is available (e.g. Git Bash, or install [Git for Windows](https://git-scm.com/download/win)):

```bash
git init
git add .
git commit -m "Initial commit: TV Episode Ranker"
git branch -M main
git remote add origin https://github.com/ahoustonpsych/TV-Show-Episode-Ranker.git
git push -u origin main
```

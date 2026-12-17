# FastType

A typing speed and accuracy trainer that runs entirely in the browser. No account, no server.

- **Typing test:** 10–60 second timed tests or 10–95 word tests, with basic, punctuation and capitalization modes at three difficulty levels.
- **Live stats:** WPM, CPM, accuracy, and correct and incorrect characters while you type.
- **Results and progress:** a results screen after each test, plus a progress chart. Results are saved in your browser (local storage).
- **Letter Practice:** practise one letter (A–Z) using lowercase words that contain it. You get letter-by-letter results and an A–Z progress grid.
- **Extras:** light and dark themes, plus optional typing sounds.

Built with **React + TypeScript + Vite + Tailwind CSS**.

---

## Run it on your own computer

You need [Node.js](https://nodejs.org) (version 20 or newer). Open a terminal in this folder and run:

```bash
npm install      # first time only: downloads the packages the app needs
npm run dev      # starts the app at http://localhost:5173
```

Other useful commands:

| Command           | What it does                                                         |
|-------------------|----------------------------------------------------------------------|
| `npm test`        | Runs the automated tests                                             |
| `npm run build`   | Makes the finished website in the `dist` folder (for GitHub Pages)   |
| `npm run preview` | Shows that finished website at http://localhost:4173/fasttype/       |

---

## Put FastType online with GitHub Pages (step by step)

When you're done, the app will be live at:

```
https://YOUR-GITHUB-USERNAME.github.io/fasttype/
```

Some words you'll see:

- **Repository ("repo"):** a project folder stored on GitHub.
- **Commit:** a saved snapshot of your files.
- **Push:** sending your commits from your computer up to GitHub.
- **GitHub Actions:** GitHub's robot. This project includes instructions for it (`.github/workflows/deploy.yml`). Every time you push, it tests the app, builds it and publishes it for you.

### Step 1: Create the repository on GitHub

1. Sign in at <https://github.com>.
2. Click the **+** button (top right), then **New repository**.
3. **Repository name:** type `fasttype`, all lowercase, exactly like this. The website address depends on this name (see "Using a different repository name" below).
4. Choose **Public**. GitHub Pages is free for public repositories.
5. Do **not** tick "Add a README", ".gitignore" or "license". This project already has its own files, and an empty repository is easiest to upload into.
6. Click **Create repository**. Leave the page open: it shows your repository's web address, which you need in Step 2.

### Step 2: Upload the project from your computer

You need **Git** installed: <https://git-scm.com/downloads>. On Windows, the default install options are fine.

Open a terminal **in the FastType project folder** (the folder containing `package.json`). Then run these commands one at a time:

```bash
git init
git add .
git commit -m "First version of FastType"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/fasttype.git
git push -u origin main
```

What each one does:

| Command | Meaning |
|---|---|
| `git init` | Turns this folder into a Git project (only needed once). |
| `git add .` | Picks all the files to save. `node_modules` and `dist` are skipped automatically thanks to the `.gitignore` file. |
| `git commit -m "…"` | Saves a snapshot with a short description. |
| `git branch -M main` | Names your main line of work `main`. The robot publishes from `main`. |
| `git remote add origin …` | Tells Git where your GitHub repository is. Replace `YOUR-GITHUB-USERNAME` with your real username. |
| `git push -u origin main` | Uploads everything to GitHub. |

If `git commit` says it doesn't know who you are, tell Git your name and email once, then run the commit again:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

The first time you push, a window may ask you to sign in to GitHub. Choose **Sign in with your browser**.

> **Prefer buttons to typing commands?** Install **GitHub Desktop** (<https://desktop.github.com>). Choose
> **File → Add local repository**, pick this folder, and if it offers to "create a repository" here, accept.
> Then make a commit and click **Publish repository**. Name it `fasttype` and untick "Keep this code private".

### Step 3: Turn on GitHub Pages (one time only)

1. On GitHub, open your `fasttype` repository.
2. Click **Settings** (top menu), then **Pages** (left menu).
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.

That's all. You don't need to pick a branch or folder: the workflow handles it.

### Step 4: Watch it publish

1. Click the **Actions** tab in your repository.
2. You'll see a run called **Deploy to GitHub Pages**. A yellow dot means it's working, and a green tick means it's done. It usually takes 1–3 minutes.
3. If you pushed *before* turning on Pages in Step 3, the first run may have failed. Click **Deploy to GitHub Pages** (on the left), then **Run workflow**, then **Run workflow** again to retry.
4. When it's green, open `https://YOUR-GITHUB-USERNAME.github.io/fasttype/`. The link is also shown in **Settings → Pages**.

### Updating the website later

Change your files, then run:

```bash
git add .
git commit -m "Describe what you changed"
git push
```

The Actions robot runs the tests, rebuilds the site and publishes the new version automatically. If a test fails, the old version stays online, and the **Actions** tab shows a red ✗ with the reason.

---

## Good to know

- **Using a different repository name:** the address of the site includes the repository name. If you name the repo something other than `fasttype`, open `package.json` and change `/fasttype/` to `/your-repo-name/` in the `build` and `preview` lines (keep both slashes). For example: `"build": "tsc -b && vite build --base=/my-typing-app/"`.
- **Saved results stay in each person's own browser.** Every visitor has their own statistics, stored in their own browser's local storage. Nothing is sent to a server. Your results from `localhost` won't appear on the GitHub Pages site, because each website address keeps its own storage.
- **Page links:** Letter Practice lives at `…/fasttype/#/letters`. The `#` part means refreshing or sharing that link always works on GitHub Pages.
- **Don't upload `node_modules` or `dist`.** The `.gitignore` file already skips them. GitHub's robot installs packages and builds the site itself.

## Troubleshooting

| Problem | Fix |
|---|---|
| The site shows a blank page | The repository name and the `--base=/…/` value in `package.json` don't match. Make them the same, then push again. |
| Actions run failed at "Run the tests" | Run `npm test` on your computer to see which test failed, fix it, and push again. |
| Actions run failed at "Publish to GitHub Pages" | Check that **Settings → Pages → Source** is set to **GitHub Actions**, then re-run the workflow. |
| `git push` is rejected because the remote "contains work that you do not have" | You probably ticked "Add a README" when creating the repo. Run `git pull origin main --allow-unrelated-histories`, then `git push`. |
| The site still shows an old version | Wait a minute, then refresh with **Ctrl+F5** (Windows) or **Cmd+Shift+R** (Mac). |

## Project structure

```
.github/workflows/deploy.yml   GitHub Actions: test, build and publish on every push to main
index.html                     The page shell
src/App.tsx                    App shell: header, theme/sound, switching between pages
src/pages/                     Typing test page and Letter Practice page
src/components/                Building blocks: typing area, stats, results, charts, …
src/hooks/                     The typing engine (timer, input checking) and keyboard handling
src/lib/                       Word lists, passage generators, statistics maths, local storage
src/__tests__/                 Automated tests
```

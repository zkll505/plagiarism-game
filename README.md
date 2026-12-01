# Plagiarism Quest

A quiz game about plagiarism. Students pick a question on a level-select map (a branching tree: harder questions are higher up and unlock as you finish the ones below). Then they walk forward down a dark, paper-cutout forest path to it and answer it. Progress saves in the student's browser. At the end there's a results page with a letter grade that can be printed or saved as a PDF.

**To make your own quiz, read [QUIZ_GUIDE.md](QUIZ_GUIDE.md).** You only ever replace `quiz.js`.

## Put it online with GitHub Pages
1. Create a new repository on github.com and upload all the files in this folder (keep the `img` folder).
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick the `main` branch and the `/ (root)` folder, then **Save**.
4. After a minute or two the page shows your game's link (`https://<your-username>.github.io/<repo-name>/`). Share that with students.

**Own website instead?** Upload all the files (including `img/`) to any folder on your web server and link to `index.html`. No server software is needed.

## Files
| File | What it is |
|---|---|
| `quiz.js` | **The quiz.** The only file you change. |
| `index.html`, `style.css` | Page layout and look |
| `game.js` | The level-select map, 3D forest walk, question screens, results |
| `engine.js` | Quiz rules: checking answers, building the map, saving progress, grading |
| `img/` | Tree, arch, rock and mushroom pictures |
| `test.js` | Optional: `node test.js` checks `quiz.js` for mistakes (needs Node.js) |

## Notes
- **Saved progress** is per browser. Publishing a quiz with a new `created` date resets everyone. A student can also press **Results → Reset progress**.
- **Controls:** click or tap a glowing question on the map. The walk and question follow; the map comes back after each one.
- **Slow computers (e.g. Chromebooks):** the 3D scene only redraws while walking, distant objects are hidden in the dark, and low-power or touch devices get fewer trees. It also respects the "reduce motion" accessibility setting.
- **Adding a new question type** (for programmers): add a checker to `TYPES` in `engine.js` and a renderer to `RENDER` in `game.js`.

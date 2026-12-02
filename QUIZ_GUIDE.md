# How to Make a New Quiz

The whole quiz lives in **one file: `quiz.js`**. To change the quiz, you replace that file. You don't need to touch anything else. 

---

## Part 1: For the teacher (step by step)

### 1. Write your questions
Write them however you like (a document, a list, a spreadsheet). For each question, include:

- **The question**
- **The type**: multiple choice, select-all, true/false, fill in the blank, word bank, or put-in-order (see the table below)
- **The difficulty**: a number, 1 = easiest. Higher numbers appear **higher up the map**.
- **The correct answer** (and the wrong choices, for multiple choice)
- *(Optional)* a **topic** (questions with the same difficulty and topic are grouped into one question on the map), a **hint** shown after a wrong answer, an **explanation** shown after a right answer, and a **source passage** to show above the question.

| Type | What the student does | Good for |
|---|---|---|
| Multiple choice | Picks one card | Most questions |
| Select all | Picks every correct card | "Which of these need a citation?" |
| True / false | Picks True or False | Quick checks |
| Fill in the blank | Types the answer into a text box | Vocabulary |
| Word bank | Drags word cards into blanks in a sentence | Key terms in context |
| Put in order | Drags cards into the right order | Steps of a process |

### 2. Ask an AI to turn them into `quiz.js`
Open any AI chat (ChatGPT, Claude, Gemini, Copilot, …). Attach or paste **this whole file**, then paste your questions with a message like:

> Using the format in the attached QUIZ_GUIDE.md, write a complete `quiz.js` file for my quiz.
> Title: "Plagiarism Quest 2027". Today's date is 2027-01-15.
> Here are my questions:
> (paste your questions here)
>
> Give me the whole file in one code block. Follow the checklist at the end of the guide.

Tip: you can also ask the AI to *write* questions for you ("make 20 questions about citing sources for 8th graders, difficulties 1–5, mixed types"). Always read them over before using them.

### 3. Put the new file in the game
**On GitHub (no software needed):**
1. Open your game's repository on github.com and click **`quiz.js`**.
2. Click the **pencil icon** (Edit this file).
3. Select everything in the editor and delete it, then paste the AI's code.
4. Click **Commit changes**. Wait a minute or two, then refresh the game page.

**On your own website:** replace `quiz.js` on the server with the new one.

### 4. Check it
- Open the game. If something in the quiz is wrong, a **red box** at the top lists the problems (e.g. "Question 4: answer must exactly match one of the options"). Copy that message back to the AI and ask it to fix the file.
- To preview on your own computer before uploading: put the new `quiz.js` next to `index.html` and double-click `index.html`.

### Important: the `created` date
Each student's progress is saved in their own browser. When you publish a quiz with a **different `created` date**, everyone's saved progress for the old quiz is erased and they start fresh. So:
- **New quiz** → change the date (the AI will do this if you tell it today's date).
- **Fixing a typo mid-quiz** → keep the same date so students don't lose progress.

---

## Part 2: The file format (for the AI)

> **AI instructions:** Produce a single complete JavaScript file named `quiz.js` that assigns one object to `window.QUIZ`, exactly in the format below. Output only that file in one code block. Follow every rule and the checklist at the end. Do not change any other game file.

### File skeleton
```js
window.QUIZ = {
  title: "Plagiarism Quest",        // shown on the start screen and top bar
  created: "2027-01-15",            // REQUIRED. Date this quiz was made (YYYY-MM-DD). Changing it resets all saved progress.
  questionsPerNode: 3,              // how many questions are grouped into each question on the map (3 is a good default)
  intro: "Short welcome text for the start screen.",            // optional
  outro: "Closing message shown on the results screen.",        // optional
  questions: [
    // question objects go here (see types below)
  ],
};
```

### Fields every question can have
| Field | Required | Meaning |
|---|---|---|
| `type` | yes | One of `"mc"`, `"multi"`, `"tf"`, `"fill"`, `"bank"`, `"order"` |
| `difficulty` | yes | Number, 1 or higher. Higher = higher up the map. |
| `question` | yes | The question text. For `fill` and `bank`, mark each blank with three or more underscores: `___` |
| `answer` | yes | Format depends on the type (below) |
| `topic` | no | Short name (2–4 words). Shown as the name on the map. Questions with the same `difficulty` **and** `topic` are grouped together. |
| `hint` | no | Shown after a wrong answer. Must not give the answer away. |
| `explain` | no | Shown after the right answer. 1–2 sentences. Also shown on the results page for questions the student missed. |
| `source` | no | A passage shown above the question as "Original source: …" (great for paraphrase/quote questions). |

### Question types

**`mc`: multiple choice (one right answer).** `answer` must be copied *exactly, character for character* from `options`. Options are shuffled; add `shuffle: false` to keep your order (needed if you use "All of the above").
```js
{
  type: "mc", difficulty: 1, topic: "What Is Plagiarism?",
  question: "Which of these best describes plagiarism?",
  options: ["Presenting someone else's words or ideas as your own", "Reading many sources", "Using a dictionary"],
  answer: "Presenting someone else's words or ideas as your own",
  hint: "Think about who gets the credit.",
  explain: "Plagiarism is using others' work without giving credit.",
},
```

**`multi`: select all that apply.** `answer` is a list; each item must exactly match an option. The student must pick all of them and nothing else.
```js
{
  type: "multi", difficulty: 2, topic: "Giving Credit",
  question: "Which of these need a citation? (Select all that apply.)",
  options: ["A photo from a website", "A quote from a book", "Your own opinion"],
  answer: ["A photo from a website", "A quote from a book"],
},
```

**`tf`: true / false.** `answer` is `true` or `false` (no quotes).
```js
{ type: "tf", difficulty: 1, topic: "Giving Credit", question: "Plagiarism can happen by accident.", answer: true },
```

**`fill`: typed answer.** Put `___` where the text box goes (or leave it out and the box goes under the question). `answer` is a string, or a list of every acceptable answer. Checking ignores capital letters, extra spaces and trailing punctuation, but **not spelling**, so list common variants.
```js
{
  type: "fill", difficulty: 1, topic: "What Is Plagiarism?",
  question: "Using someone else's work without credit is called ___.",
  answer: ["plagiarism", "plagiarizing", "plagiarising"],
},
```

**`bank`: word bank (drag words into blanks).** Put one `___` per blank. `answer` lists the correct word for each blank **in order**; the number of words must equal the number of `___`. `extra` is a list of wrong "distractor" words (optional, 2–3 recommended).
```js
{
  type: "bank", difficulty: 3, topic: "Quoting",
  question: "Exact words need ___ marks and a ___.",
  answer: ["quotation", "citation"],
  extra: ["question", "picture"],
},
```

**`order`: put in order.** `answer` lists the items in the **correct** order (the game shuffles them). 3–5 items works best.
```js
{
  type: "order", difficulty: 2, topic: "Paraphrasing",
  question: "Put the steps for writing a paraphrase in order.",
  answer: ["Read the passage", "Write it in your own words", "Compare with the original", "Add a citation"],
},
```

### How the map is built from the questions
- Questions with the same `difficulty` and `topic` become one **question on the map** (the student answers them one after another). If a group has more questions than `questionsPerNode`, it is split into "Part 1", "Part 2", ….
- All map questions with the same difficulty form one **row** on the map. Rows go from lowest difficulty (bottom) to highest (top).
- Each map question is connected to the nearest ones in the row below and above. It unlocks when **any** question connected below it is finished. All difficulty-1 questions start unlocked.
- The **top row** (highest difficulty) is the final challenge: it only unlocks once **every** other question on the map is finished, so students must complete all paths.
- For a nice-looking branching path: use 3–6 difficulty levels, 1–3 topics per level, and about 3 questions per topic. Ending with a single "Final Challenge" topic at the top difficulty looks good.

### Grading (so you can explain it to students)
- The grade counts questions answered **right on the first try** out of all questions: A ≥ 90%, B ≥ 80%, C ≥ 70%, D ≥ 60%, otherwise F.
- Students can retry a wrong answer to move on, but only the first try counts. Each map question also gets 1–3 stars (3 = no mistakes).
- Replaying a map question keeps the better result.

### Checklist (AI: verify every item before answering)
1. The file starts with `window.QUIZ = {` and ends with `};`, and is valid JavaScript (commas between items, matching brackets, quotes inside text escaped as `\"` or use the other quote type).
2. `created` is set to the date the teacher gave (YYYY-MM-DD). If none was given, ask for it or use today's date.
3. Every question has `type`, `difficulty`, `question`, `answer`.
4. `mc`: `answer` is copied exactly from `options`. `multi`: every answer is copied exactly from `options`.
5. `tf`: `answer` is `true` or `false` without quotes.
6. `bank`: the number of `___` in `question` equals the number of items in `answer`.
7. `order`: `answer` is in the correct order.
8. `fill`: `answer` lists reasonable spelling/wording variants.
9. Questions grouped together use the exact same `topic` spelling and the same `difficulty`.
10. Facts are accurate and age-appropriate; hints don't reveal the answer.

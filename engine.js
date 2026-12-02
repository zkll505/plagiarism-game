// Quiz engine: pure logic, no DOM. Loaded by index.html and by test.js (node).
// Question types live in TYPES; to add a new type, add a checker here and a renderer in game.js.
(function () {
  const TYPES = {
    // each: validate(q) -> error string or "" ; check(q, response) -> bool
    mc: {
      validate: q => !Array.isArray(q.options) || q.options.length < 2 ? "needs at least 2 options"
        : !q.options.includes(q.answer) ? "answer must exactly match one of the options" : "",
      check: (q, r) => r === q.answer,
    },
    multi: {
      validate: q => !Array.isArray(q.options) || q.options.length < 2 ? "needs at least 2 options"
        : !Array.isArray(q.answer) || !q.answer.length ? "answer must be a list of the correct options"
        : q.answer.some(a => !q.options.includes(a)) ? "every answer must exactly match an option" : "",
      check: (q, r) => Array.isArray(r) && r.length === q.answer.length && q.answer.every(a => r.includes(a)),
    },
    fill: {
      validate: q => [].concat(q.answer).filter(a => typeof a === "string" && a.trim()).length ? "" : "answer must be text (or a list of accepted texts)",
      check: (q, r) => typeof r === "string" && [].concat(q.answer).some(a => norm(a) === norm(r)),
    },
    bank: {
      validate: q => !Array.isArray(q.answer) || !q.answer.length ? "answer must be a list of words, one per blank"
        : blanks(q.question) !== q.answer.length ? `question has ${blanks(q.question)} blanks (___) but answer has ${q.answer.length} words` : "",
      check: (q, r) => Array.isArray(r) && q.answer.every((a, i) => norm(a) === norm(r[i] || "")),
    },
    order: {
      validate: q => !Array.isArray(q.answer) || q.answer.length < 2 ? "answer must be a list of at least 2 items in the correct order" : "",
      check: (q, r) => Array.isArray(r) && q.answer.every((a, i) => a === r[i]),
    },
  };

  function norm(s) {
    return String(s).toLowerCase().trim().replace(/\s+/g, " ").replace(/^["'“”‘’]+|[.,!?;:"'“”‘’]+$/g, "");
  }
  function blanks(text) { return (String(text).match(/_{3,}/g) || []).length; }

  // Returns { questions, errors }: cleaned questions and human-readable problems (bad questions are skipped).
  function prepare(quiz) {
    const errors = [], questions = [];
    if (!quiz || !Array.isArray(quiz.questions)) return { questions, errors: ["quiz.js must define window.QUIZ with a questions list"] };
    if (!quiz.created) errors.push('quiz is missing "created" (a date like "2026-11-29") — progress will not reset properly');
    quiz.questions.forEach((raw, i) => {
      const q = Object.assign({}, raw);
      const where = `Question ${i + 1}${q.question ? ` ("${String(q.question).slice(0, 40)}…")` : ""}`;
      if (q.type === "tf") { // true/false is multiple choice with fixed options
        q.type = "mc"; q.options = ["True", "False"]; q.answer = q.answer === true || norm(q.answer) === "true" ? "True" : "False"; q.shuffle = false;
      }
      q.difficulty = Number(q.difficulty);
      const t = TYPES[q.type];
      const err = !t ? `unknown type "${raw.type}" (use ${Object.keys(TYPES).concat("tf").join(", ")})`
        : !q.question ? "missing question text"
        : !(q.difficulty >= 1) ? "difficulty must be a number, 1 or higher"
        : t.validate(q);
      if (err) errors.push(`${where}: ${err}`); else questions.push(q);
    });
    return { questions, errors };
  }

  // Groups questions into nodes (same difficulty + topic, chunked) and links tiers into a branching tree.
  function buildTree(questions, perNode) {
    perNode = perNode || 3;
    const groups = new Map();
    questions.forEach(q => {
      const k = q.difficulty + "|" + (q.topic || "");
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(q);
    });
    const keys = [...groups.keys()].sort((a, b) => parseFloat(a) - parseFloat(b)); // stable: keeps quiz order within a difficulty
    const nodes = [];
    keys.forEach(k => {
      const qs = groups.get(k), d = parseFloat(k), topic = k.slice(k.indexOf("|") + 1);
      const parts = Math.ceil(qs.length / perNode);
      for (let p = 0; p < parts; p++) nodes.push({
        id: "n" + nodes.length, difficulty: d, parents: [], children: [],
        title: (topic || "Level " + d) + (parts > 1 ? " · Part " + (p + 1) : ""),
        questions: qs.slice(p * perNode, (p + 1) * perNode),
      });
    });
    const tiers = [...new Set(nodes.map(n => n.difficulty))].map(d => nodes.filter(n => n.difficulty === d));
    tiers.forEach((tier, t) => tier.forEach((n, j) => { n.tier = t; n.col = j - (tier.length - 1) / 2; }));
    const link = (lo, hi) => { if (!hi.parents.includes(lo)) { hi.parents.push(lo); lo.children.push(hi); } };
    const nearest = (n, list) => list.reduce((a, b) => Math.abs(b.col - n.col) < Math.abs(a.col - n.col) ? b : a);
    for (let t = 1; t < tiers.length; t++) {
      tiers[t].forEach(n => link(nearest(n, tiers[t - 1]), n));
      tiers[t - 1].forEach(n => link(n, nearest(n, tiers[t])));
    }
    // The top row (final challenge) needs every path below it finished, not just one.
    if (tiers.length > 1) tiers[tiers.length - 1].forEach(n => { n.needsAll = nodes.filter(m => m.tier < n.tier); });
    return { nodes, tiers };
  }

  const isUnlocked = (node, done) => node.tier === 0 ||
    (node.needsAll ? node.needsAll.every(p => done[p.id]) : node.parents.some(p => done[p.id]));

  // Progress: reset whenever the quiz's "created" date differs from the saved one.
  function loadProgress(quiz, storage, key) {
    const fresh = { created: quiz.created, name: "", started: 0, finished: 0, done: {} };
    try {
      const s = JSON.parse(storage.getItem(key));
      return s && s.created === quiz.created && s.done ? s : fresh;
    } catch (e) { return fresh; }
  }
  function saveProgress(p, storage, key) { try { storage.setItem(key, JSON.stringify(p)); } catch (e) { /* private mode: play without saving */ } }

  // Score = questions right on the first try / all questions.
  function grade(tree, done) {
    let right = 0, total = 0;
    tree.nodes.forEach(n => { total += n.questions.length; right += done[n.id] ? done[n.id].firstTry.filter(Boolean).length : 0; });
    const pct = total ? Math.round(right / total * 100) : 0;
    const letter = pct >= 90 ? "A" : pct >= 80 ? "B" : pct >= 70 ? "C" : pct >= 60 ? "D" : "F";
    return { right, total, pct, letter };
  }

  const Engine = { TYPES, norm, blanks, prepare, buildTree, isUnlocked, loadProgress, saveProgress, grade };
  if (typeof module === "object") module.exports = Engine; else window.Engine = Engine;
})();

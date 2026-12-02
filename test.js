// Self-check: `node test.js`. Validates quiz.js and the engine logic.
const assert = require("assert");
global.window = {};
require("./quiz.js");
const E = require("./engine.js");

const { questions, errors } = E.prepare(window.QUIZ);
assert.deepStrictEqual(errors, [], "quiz.js has problems:\n" + errors.join("\n"));

const tree = E.buildTree(questions, window.QUIZ.questionsPerNode);
assert.strictEqual(tree.nodes.reduce((s, n) => s + n.questions.length, 0), questions.length, "every question lands in one node");
tree.nodes.forEach(n => assert(n.tier === 0 || n.parents.length, `${n.title} is unreachable`));
tree.nodes.forEach(n => n.parents.forEach(p => assert(p.difficulty < n.difficulty, "parents are lower difficulty")));

// the final challenge stays locked until every other map question is done
const final = tree.tiers[tree.tiers.length - 1][0], others = tree.nodes.filter(n => n !== final && !n.needsAll);
const done = {}; others.slice(1).forEach(n => done[n.id] = {});
assert(!E.isUnlocked(final, done), "final locked while one path is unfinished");
done[others[0].id] = {};
assert(E.isUnlocked(final, done), "final unlocks when everything else is done");

const right = q => q.type === "fill" ? [].concat(q.answer)[0].toUpperCase() + "." : q.answer;
const wrong = q => q.type === "mc" ? q.options.find(o => o !== q.answer)
  : q.type === "multi" ? q.answer.slice(1).concat("nope") : q.type === "fill" ? "zzz"
  : q.type === "order" ? q.answer.slice().reverse() : q.answer.map(() => "zzz");
questions.forEach(q => {
  assert(E.TYPES[q.type].check(q, right(q)), "correct answer accepted: " + q.question);
  assert(!E.TYPES[q.type].check(q, wrong(q)), "wrong answer rejected: " + q.question);
});

// progress resets when the quiz date changes
const mem = { v: null, getItem() { return this.v; }, setItem(k, v) { this.v = v; } };
const p = E.loadProgress({ created: "a" }, mem, "k"); p.done.n0 = { stars: 3, firstTry: [true] }; E.saveProgress(p, mem, "k");
assert(E.loadProgress({ created: "a" }, mem, "k").done.n0);
assert(!E.loadProgress({ created: "b" }, mem, "k").done.n0);

// bad questions are reported, not crashed on
assert.strictEqual(E.prepare({ created: "x", questions: [{ type: "mc", difficulty: 1, question: "q", options: ["a", "b"], answer: "c" }] }).errors.length, 1);

console.log(`ok: ${questions.length} questions, ${tree.nodes.length} map questions, ${tree.tiers.length} tiers`);

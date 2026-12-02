// Game: 2D level-select map, 3D paper-cutout forest path (plain CSS 3D transforms), question UI, results.
(() => {
  const E = window.Engine, QUIZ = window.QUIZ || {};
  const KEY = "quizquest-progress";
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // Chromebook-friendly: fewer sprites on weak / touch devices; the 3D scene only redraws while walking.
  const LOW = (navigator.hardwareConcurrency || 2) <= 4 || matchMedia("(pointer: coarse)").matches;
  const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const L = 600;          // one walk forward; the forest repeats every L so the path never ends
  const STAND = 230;      // how far in front of you the stone stops
  const EYE = 150;        // camera height
  const PERIODS = LOW ? 5 : 6;
  let P = 800;            // perspective (set from window size)

  let store;
  try { store = window.localStorage; store.getItem(KEY); } catch (e) { store = { getItem: () => null, setItem() {}, removeItem() {} }; }

  // ---------- quiz ----------
  const { questions, errors } = E.prepare(QUIZ);
  if (errors.length) {
    const box = $("errors");
    box.append(el("strong", "", "Quiz problems (fix these in quiz.js):"));
    const ul = el("ul"); errors.forEach(m => ul.append(el("li", "", m))); box.append(ul);
    const x = el("button", "btn", "Dismiss"); x.onclick = () => box.hidden = true; box.append(x);
    box.hidden = false;
  }
  if (!questions.length) return;
  const tree = E.buildTree(questions, QUIZ.questionsPerNode);
  let prog = E.loadProgress(QUIZ, store, KEY);
  const save = () => E.saveProgress(prog, store, KEY);
  document.title = QUIZ.title || "Quiz Quest";

  // ---------- 3D forest path ----------
  const viewport = $("viewport"), world = $("world");
  const cam = { z: 0 };
  const GW = 2600, zNear = 300, zFar = -(PERIODS * L + 300), GH = zNear - zFar;

  const plane = (cls, w, h, y, z) => {
    const e = el("div", cls);
    e.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h / 2}px;transform:translate3d(0,${y}px,${z}px) rotateX(90deg)`;
    world.append(e);
    return e;
  };
  plane("ground", GW, GH, 0, (zNear + zFar) / 2);
  const DARK = GH + L;
  const dark = plane("darkness", GW, DARK, -1, 0); // follows the camera: further away = darker ground

  const sprites = [];
  function place(s, x, z) {
    s.x = x; s.z = z;
    s.e.style.transform = `translate3d(${x - s.w / 2}px,${-s.h}px,${z}px)`;
  }
  function sprite(e, x, z, w, h) {
    e.classList.add("sprite");
    e.style.width = w + "px"; e.style.height = h + "px";
    world.append(e);
    const s = { e, w, h, lit: -1 };
    place(s, x, z);
    sprites.push(s);
    return s;
  }

  // Decoration: one seeded "tile" of forest, repeated PERIODS times down the path.
  let seed = 1234567;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const KINDS = { pine: [110, 176], oak: [130, 162], bush: [90, 54], rock: [64, 40], shroom: [44, 52], grass: [44, 26], arch: [700, 520] };
  const tile = [{ kind: "arch", x: 0, z: 0, s: 1 }, { kind: "arch", x: 0, z: -L / 2, s: 1.05 }];
  const rows = [ // [count per side, min |x|, max |x|, kinds, min scale, max scale]
    [LOW ? 2 : 3, 120, 170, ["grass", "shroom", "rock", "grass"], 0.8, 1.2],  // path edge
    [LOW ? 2 : 3, 190, 260, ["bush", "pine", "bush"], 0.9, 1.3],             // first wall
    [LOW ? 2 : 3, 300, 430, ["pine", "oak", "pine"], 1.3, 1.9],              // big trees
    [LOW ? 1 : 3, 470, 720, ["pine", "oak"], 1.6, 2.2],                      // back wall
  ];
  rows.forEach(([n, a, b, kinds, s0, s1]) => [-1, 1].forEach(side => {
    for (let i = 0; i < n; i++) tile.push({ kind: pick(kinds), x: side * (a + rnd() * (b - a)), z: -(i + rnd() * 0.8) * L / n, s: s0 + rnd() * (s1 - s0) });
  }));
  for (let p = 0; p < PERIODS; p++) tile.forEach(t => {
    const [w, h] = KINDS[t.kind].map(v => v * t.s);
    const img = el("img", "decor"); img.src = `img/${t.kind}.svg`; img.alt = ""; img.draggable = false;
    sprite(img, t.x, t.z - p * L, w, h);
  });

  // The stone you walk up to (one, moved each time)
  const stone = el("div", "node3d");
  stone.innerHTML = `<span class="stone"><span class="num"></span></span><span class="label"></span>`;
  const stoneS = sprite(stone, 0, 1000, 150, 190); // starts behind you (hidden) until a question is picked

  // Further away = dimmer: 8 brightness steps, hidden past the darkness. Only touched while walking.
  let litAt = null;
  function relight() {
    if (litAt !== null && Math.abs(cam.z - litAt) < 40) return;
    litAt = cam.z;
    sprites.forEach(s => {
      const d = cam.z - s.z;
      const lvl = d < -40 ? 8 : Math.max(0, Math.min(8, Math.floor((d - 200) / 280)));
      if (lvl !== s.lit) { s.e.classList.remove("l" + s.lit); s.e.classList.add("l" + lvl); s.lit = lvl; }
    });
  }
  function render(bob = 0, roll = 0) {
    world.style.transform = `translateZ(${P}px) rotateZ(${roll}deg) rotateX(-3deg) translate3d(0,${EYE + bob}px,${-cam.z}px)`;
    dark.style.transform = `translate3d(0,-1px,${cam.z - DARK / 2}px) rotateX(90deg)`;
    relight();
  }
  function resize() {
    P = Math.round(Math.min(800, innerWidth * (innerWidth < innerHeight ? 1 : 0.62)));
    viewport.style.perspective = P + "px";
    render();
  }
  addEventListener("resize", resize); resize();

  // Walk straight forward one tile, then quietly jump back a tile (the forest repeats, so it looks endless).
  function walkForward(cb) {
    const t0 = performance.now(), dur = CALM ? 700 : 2000;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
      cam.z = -L * e;
      let bob = 0, roll = 0;
      if (!CALM) {
        const s = e * L, env = Math.min(1, k / 0.1, (1 - k) / 0.1);
        bob = -(Math.sin(s / 110 * Math.PI) ** 2) * 3.5 * env;   // gentle footsteps (smooth, no jolt)
        roll = Math.sin(s / 220 * Math.PI) * 0.25 * env;          // slight sway
      }
      render(bob, roll);
      if (k < 1) return requestAnimationFrame(step);
      cam.z = 0; litAt = null;
      place(stoneS, 0, stoneS.z + L);
      render();
      cb();
    };
    requestAnimationFrame(step);
  }

  // ---------- 2D map (level select) ----------
  const LOCK = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
  const SVG = "http://www.w3.org/2000/svg";
  const board = $("map-board"), ROW = 135, BH = tree.tiers.length * ROW + 30;
  board.style.height = BH + "px";
  const lines = document.createElementNS(SVG, "svg");
  lines.setAttribute("viewBox", `0 0 100 ${BH}`);
  lines.setAttribute("preserveAspectRatio", "none");
  board.append(lines);
  const stepX = Math.min(36, 84 /Math.max(...tree.tiers.map(t => t.length)));
  tree.nodes.forEach(n => { n.mx = 50 + n.col * stepX; n.my = BH - 75 - n.tier * ROW; });
  tree.tiers.forEach(t => {
    const lab = el("div", "row-label", "Difficulty " + t[0].difficulty);
    lab.style.top = t[0].my + "px";
    board.append(lab);
  });
  const edges = [];
  tree.nodes.forEach(c => c.parents.forEach(p => {
    const l = document.createElementNS(SVG, "line");
    Object.entries({ x1: p.mx, y1: p.my, x2: c.mx, y2: c.my }).forEach(([k, v]) => l.setAttribute(k, v));
    lines.append(l);
    edges.push({ p, l });
  }));
  tree.nodes.forEach(n => {
    const b = el("button", "map-node");
    b.innerHTML = `<span class="stars"></span><span class="medal"></span><span class="label"></span>`;
    b.querySelector(".label").textContent = n.title;
    b.style.left = n.mx + "%"; b.style.top = n.my + "px";
    b.onclick = () => chooseNode(n);
    n.el = b;
    board.append(b);
  });

  const starText = s => "★".repeat(s) + "☆".repeat(3 - s);
  function refreshMap() {
    let stars = 0;
    tree.nodes.forEach(n => {
      const d = prog.done[n.id], open = E.isUnlocked(n, prog.done);
      n.el.className = "map-node " + (d ? "done" : open ? "open" : "locked");
      n.el.querySelector(".stars").textContent = d ? starText(d.stars) : "";
      n.el.querySelector(".medal").innerHTML = d || open ? n.difficulty : LOCK;
      n.el.setAttribute("aria-label", `${n.title}, difficulty ${n.difficulty}, ${d ? "done, " + d.stars + " stars" : open ? "open" : "locked"}`);
      if (d) stars += d.stars;
    });
    edges.forEach(({ p, l }) => l.setAttribute("class", prog.done[p.id] ? "lit" : ""));
    $("hud-progress").textContent = `${Object.keys(prog.done).length}/${tree.nodes.length} questions · ${stars}★`;
    $("hud-player").textContent = prog.name;
  }
  function showMap() {
    refreshMap();
    $("map").hidden = false;
    const next = tree.nodes.find(n => n.el.classList.contains("open")) || tree.nodes[0];
    next.el.scrollIntoView({ block: "center" });
  }

  let walking = false;
  function chooseNode(n) {
    if (walking) return;
    if (!E.isUnlocked(n, prog.done)) {
      toast(n.needsAll ? "Locked: finish every other question on the map first." : "Locked: finish a question below that connects to this one.");
      n.el.classList.remove("shake"); void n.el.offsetWidth; n.el.classList.add("shake");
      return;
    }
    stone.querySelector(".num").textContent = n.difficulty;
    stone.querySelector(".label").textContent = n.title;
    place(stoneS, 0, -L - STAND); // waiting at the end of this walk
    litAt = null; render();
    $("map").hidden = true;
    walking = true;
    walkForward(() => { walking = false; openNode(n); });
  }

  let toastTimer;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ---------- question types (renderers) ----------
  // Each renderer draws a question and returns get(): the student's response, or null if incomplete.
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function textInto(p, text, blank) {
    String(text).split(/_{3,}/).forEach((part, i, all) => { p.append(part); if (i < all.length - 1) p.append(blank(i)); });
  }
  const underline = () => el("span", "blank-line", " ");
  function card(label, i) { const c = el("button", "card", label); c.style.setProperty("--i", i); return c; }

  // Drag (mouse + touch) with click fallback. onDrop gets the element under the pointer.
  function draggable(c, onDrop, onClick) {
    c.classList.add("drag");
    c.addEventListener("click", () => { if (Date.now() - (c._dragEnd || 0) > 80) onClick(); });
    c.addEventListener("pointerdown", e => {
      if (c.disabled || e.button > 0) return;
      const sx = e.clientX, sy = e.clientY; let ghost = null;
      const move = ev => {
        if (!ghost) {
          if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
          ghost = c.cloneNode(true); ghost.classList.add("ghost"); document.body.append(ghost); c.classList.add("dragging");
        }
        ghost.style.transform = `translate(${ev.clientX}px,${ev.clientY}px) translate(-50%,-50%) rotate(-4deg)`;
      };
      const up = ev => {
        removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
        if (!ghost) return;
        ghost.remove(); c.classList.remove("dragging"); c._dragEnd = Date.now();
        onDrop(document.elementFromPoint(ev.clientX, ev.clientY));
      };
      addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    });
  }

  const RENDER = {
    mc(q, text, cards) {
      textInto(text, q.question, underline);
      let pick = null;
      (q.shuffle === false ? q.options : shuffle(q.options)).forEach((o, i) => {
        const c = card(o, i);
        c.onclick = () => { cards.querySelectorAll(".selected").forEach(x => x.classList.remove("selected")); c.classList.add("selected"); pick = o; };
        cards.append(c);
      });
      return () => pick;
    },
    multi(q, text, cards) {
      textInto(text, q.question, underline);
      const picked = new Set();
      (q.shuffle === false ? q.options : shuffle(q.options)).forEach((o, i) => {
        const c = card(o, i);
        c.setAttribute("aria-pressed", "false");
        c.onclick = () => { picked.has(o) ? picked.delete(o) : picked.add(o); c.classList.toggle("selected", picked.has(o)); c.setAttribute("aria-pressed", picked.has(o)); };
        cards.append(c);
      });
      return () => picked.size ? [...picked] : null;
    },
    fill(q, text) {
      const inp = el("input", "fill"); inp.setAttribute("aria-label", "Your answer"); inp.autocomplete = "off";
      inp.onkeydown = e => { if (e.key === "Enter") check(); };
      if (E.blanks(q.question)) textInto(text, q.question, () => inp); else text.append(q.question, el("br"), inp);
      setTimeout(() => inp.focus(), 400);
      return () => inp.value.trim() || null;
    },
    bank(q, text, cards) {
      const slots = [];
      textInto(text, q.question, i => {
        const b = el("button", "blank"); b.setAttribute("aria-label", "Blank " + (i + 1));
        b.onclick = () => clear(i);
        slots.push({ b, c: null });
        return b;
      });
      const clear = i => { const s = slots[i]; if (!s.c) return; s.c.classList.remove("used"); s.c = null; s.b.textContent = ""; };
      const put = (c, i) => {
        slots.forEach((s, j) => { if (s.c === c) clear(j); });
        clear(i); slots[i].c = c; slots[i].b.textContent = c.textContent; c.classList.add("used");
      };
      shuffle(q.answer.concat(q.extra || [])).forEach((w, i) => {
        const c = card(w, i);
        draggable(c,
          t => { const i = slots.findIndex(s => t && s.b === t.closest(".blank")); if (i >= 0) put(c, i); },
          () => { if (c.classList.contains("used")) return; const i = slots.findIndex(s => !s.c); if (i >= 0) put(c, i); });
        cards.append(c);
      });
      return () => slots.every(s => s.c) ? slots.map(s => s.c.textContent) : null;
    },
    order(q, text, cards) {
      textInto(text, q.question, underline);
      text.append(el("small", "muted", " (drag to reorder, or click two cards to swap)"));
      cards.classList.add("stack");
      let items = shuffle(q.answer);
      if (items.every((a, i) => a === q.answer[i])) items.reverse();
      let sel = null;
      const els = items.map((t, i) => { const c = card(t, i); c.dataset.t = t; return c; });
      const draw = () => { els.forEach((c, i) => c.dataset.n = i + 1); cards.append(...els); };
      const swap = (a, b) => { const i = els.indexOf(a), j = els.indexOf(b); if (i < 0 || j < 0 || i === j) return; [els[i], els[j]] = [els[j], els[i]]; draw(); };
      els.forEach(c => draggable(c,
        t => swap(c, t && t.closest(".card")),
        () => {
          if (!sel) { sel = c; c.classList.add("selected"); return; }
          sel.classList.remove("selected"); swap(sel, c); sel = null;
        }));
      draw();
      return () => els.map(c => c.dataset.t);
    },
  };

  // ---------- question flow ----------
  let ses = null;
  function openNode(n) {
    ses = { node: n, i: 0, mistakes: 0, firstTry: [] };
    $("overlay").hidden = false;
    showQ();
  }
  function unroll() { const s = $("scroll"); s.classList.remove("open"); void s.offsetWidth; s.classList.add("open"); }
  function showQ() {
    const q = ses.node.questions[ses.i], cards = $("cards"), text = $("q-text");
    ses.tried = false;
    $("q-node").textContent = ses.node.title;
    $("q-count").textContent = `${ses.i + 1} of ${ses.node.questions.length}`;
    $("q-source").hidden = !q.source; $("q-source").textContent = q.source || "";
    text.replaceChildren(); cards.replaceChildren(); cards.className = "";
    $("q-feedback").textContent = ""; $("q-feedback").className = "";
    ses.get = RENDER[q.type](q, text, cards);
    $("btn-check").hidden = false; $("btn-next").hidden = true;
    unroll();
    setTimeout(() => cards.classList.add("dealt"), 900);
  }
  function check() {
    const q = ses.node.questions[ses.i], r = ses.get(), fb = $("q-feedback"), cards = $("cards");
    if (r == null) { fb.className = ""; fb.textContent = "Choose or fill in an answer first."; return; }
    const ok = E.TYPES[q.type].check(q, r);
    if (!ses.tried) ses.firstTry.push(ok);
    ses.tried = true;
    cards.classList.remove("wrong", "right"); void cards.offsetWidth;
    cards.classList.add(ok ? "right" : "wrong");
    fb.className = ok ? "good" : "bad";
    if (ok) {
      fb.textContent = "Correct! " + (q.explain || "");
      document.querySelectorAll("#cards button, #q-text button, #q-text input").forEach(b => b.disabled = true);
      $("btn-check").hidden = true; $("btn-next").hidden = false;
      $("btn-next").textContent = ses.i + 1 < ses.node.questions.length ? "Next" : "Finish";
      $("btn-next").focus();
    } else {
      ses.mistakes++;
      fb.textContent = "Not quite. " + (q.hint || "Try again.");
    }
  }
  function next() {
    if (ses.done) return closeOverlay();
    ses.i++;
    if (ses.i < ses.node.questions.length) return showQ();
    // stone cleared
    const n = ses.node, stars = Math.max(1, 3 - ses.mistakes), score = ses.firstTry.filter(Boolean).length;
    const prev = prog.done[n.id], prevScore = prev ? prev.firstTry.filter(Boolean).length : -1;
    if (score > prevScore || (score === prevScore && stars > prev.stars)) prog.done[n.id] = { stars, firstTry: ses.firstTry };
    const allDone = tree.nodes.every(m => prog.done[m.id]);
    if (allDone && !prog.finished) prog.finished = Date.now();
    save();
    ses.done = true; ses.allDone = allDone;
    $("q-count").textContent = "";
    $("q-source").hidden = true;
    $("q-text").replaceChildren(el("span", "big-stars", starText(stars)), el("br"),
      `Question complete! ${score} of ${n.questions.length} answers right on the first try.`);
    $("q-feedback").textContent = allDone ? "That was the last question. Let's see your results!" : n.children.length ? "New paths have opened on the map." : "";
    $("q-feedback").className = "good";
    $("cards").replaceChildren();
    $("btn-next").textContent = allDone ? "See results" : "Back to the map";
    unroll();
  }
  function closeOverlay() {
    const all = ses && ses.allDone;
    ses = null; $("overlay").hidden = true;
    showMap();
    if (all) showResults();
  }
  $("btn-check").onclick = check;
  $("btn-next").onclick = next;
  $("btn-close").onclick = closeOverlay;

  // ---------- results ----------
  const answerText = q => q.type === "multi" ? q.answer.join(", ")
    : q.type === "fill" ? [].concat(q.answer)[0]
    : q.type === "bank" ? q.question.split(/_{3,}/).reduce((s, part, i) => s + "[" + q.answer[i - 1] + "]" + part)
    : q.type === "order" ? q.answer.map((a, i) => `${i + 1}. ${a}`).join("  ")
    : q.answer;
  const fmtDate = t => t ? new Date(t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "";
  function showResults() {
    const g = E.grade(tree, prog.done), cleared = Object.keys(prog.done).length, all = cleared === tree.nodes.length;
    $("r-letter").textContent = g.letter;
    $("r-letter").dataset.grade = g.letter;
    $("r-name").textContent = prog.name;
    $("r-score").textContent = `${g.right} of ${g.total} answers right on the first try (${g.pct}%)`;
    const mins = prog.finished && prog.started ? Math.round((prog.finished - prog.started) / 60000) : 0;
    $("r-meta").textContent = [QUIZ.title, "quiz version " + QUIZ.created,
      prog.started && "started " + fmtDate(prog.started), prog.finished && "finished " + fmtDate(prog.finished),
      mins && `time ${Math.floor(mins / 60) ? Math.floor(mins / 60) + "h " : ""}${mins % 60}m`].filter(Boolean).join(" · ");
    $("r-status").textContent = all ? "Quest complete! Every question is done." : `In progress: ${cleared} of ${tree.nodes.length} questions done. Unfinished ones count as not correct yet.`;

    const table = $("r-tiers");
    table.replaceChildren();
    const head = el("tr"); ["Difficulty", "Questions done", "First-try correct", "Stars"].forEach(h => head.append(el("th", "", h))); table.append(head);
    tree.tiers.forEach(tier => {
      let right = 0, total = 0, stars = 0, done = 0;
      tier.forEach(n => { const d = prog.done[n.id]; total += n.questions.length; if (d) { done++; stars += d.stars; right += d.firstTry.filter(Boolean).length; } });
      const tr = el("tr");
      [tier[0].difficulty, `${done} / ${tier.length}`, `${right} / ${total}`, `${stars} / ${tier.length * 3}`].forEach(v => tr.append(el("td", "", v)));
      table.append(tr);
    });

    const ol = $("r-review"); ol.replaceChildren();
    tree.nodes.forEach(n => { const d = prog.done[n.id]; if (d) n.questions.forEach((q, i) => {
      if (d.firstTry[i]) return;
      const li = el("li"); li.append(el("strong", "", q.question), el("div", "", "Answer: " + answerText(q)));
      if (q.explain) li.append(el("div", "muted", q.explain));
      ol.append(li);
    }); });
    $("r-review-h").hidden = !ol.children.length;
    $("r-outro").textContent = QUIZ.outro || "";
    $("results").hidden = false;
  }
  $("btn-results").onclick = () => { if (!walking && $("overlay").hidden) showResults(); };
  $("btn-back").onclick = () => { $("results").hidden = true; };
  $("btn-print").onclick = () => print();
  $("btn-reset").onclick = () => {
    if (!confirm("Erase all progress for this quiz on this browser? This can't be undone.")) return;
    try { store.removeItem(KEY); } catch (e) {}
    location.reload();
  };

  // ---------- start ----------
  $("start-title").textContent = $("hud-title").textContent = QUIZ.title || "Quiz Quest";
  $("start-intro").textContent = QUIZ.intro || "";
  if (prog.name) { $("name").value = prog.name; $("start-form").querySelector("button").textContent = "Continue"; }
  $("start-form").onsubmit = e => {
    e.preventDefault();
    prog.name = $("name").value.trim();
    if (!prog.name) return;
    if (!prog.started) prog.started = Date.now();
    save();
    $("start").hidden = true; $("hud").hidden = false;
    showMap();
  };
})();

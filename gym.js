/* Gym: Language Gym style activities for the Verb Builder and Noun Trainer.
   Shared file: the same copy lives in both repos. Each app supplies the activities:
   Gym.init({ root, activities: [{ id, title, desc, icon, group, make() }] })
   make() returns a session { type, rounds: [...] } or { error: "message" }.

   Round shapes by type:
   mcq      { prompt, sub, options: [], answer, explain, latinOptions }
   typed    { prompt, sub, answers: [], show, explain, latin }
   match    { title, left: [], right: [], pairs: {leftIndex: rightIndex}, latinLeft }
   table    { title, sub, rows: [{ label, answer, alts, hidden }], bank: bool }
   anagram  { prompt, sub, answer }
   robot    { prompt, sub, answer }
   boxing   { prompt, sub, options: [a, b], answer, explain }   (session.rounds is a long list; play until KO)
   climb    { english, sub, rows: [{ label, options: [], answer }] }  (session.mode "climb" or "trapdoor")
   flow     { english, sub, words: [] }
*/
(function () {
  const css = `
  .gym-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
  .gym-group { font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); margin: 22px 0 10px; }
  .gym-card { text-align: left; background: #fff; border: 0; border-radius: 18px; padding: 16px 18px; cursor: pointer;
    box-shadow: 0 1px 2px rgba(0,0,0,.04), 0 6px 20px rgba(0,0,0,.05); transition: transform .15s, box-shadow .15s; display: flex; gap: 14px; align-items: flex-start; }
  .gym-card:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(0,0,0,.09); }
  .gym-card .ic { flex: none; width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; background: #f0f0f3; overflow: hidden; }
  .gym-card .ic img { width: 100%; height: 100%; object-fit: cover; }
  .gym-card b { display: block; font-size: 15px; font-weight: 800; margin-bottom: 2px; }
  .gym-card span { font-size: 13px; color: var(--muted); line-height: 1.35; display: block; }
  .gym-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
  .gym-top h2 { font-size: 26px; font-weight: 800; letter-spacing: -0.03em; }
  .gym-stage { padding: 24px 26px; }
  .gym-prompt { font-size: clamp(22px, 3.4vw, 30px); font-weight: 800; letter-spacing: -0.02em; line-height: 1.25; }
  .gym-latin { font-family: 'JetBrains Mono', ui-monospace, monospace; font-weight: 800; }
  .gym-sub { color: var(--muted); font-size: 14px; margin-top: 6px; }
  .gym-match { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
  .gym-tile { background: #fff; border: 1.5px solid var(--line); border-radius: 12px; padding: 12px 14px; font-weight: 600; cursor: pointer; text-align: left; font-size: 15px; transition: all .15s; }
  .gym-tile:hover { border-color: #b8b8be; }
  .gym-tile.sel { border-color: var(--red); box-shadow: 0 0 0 3px rgba(200,16,46,.14); }
  .gym-tile.done { background: #ecf8f0; border-color: #1f8a4c; color: #135c31; cursor: default; }
  .gym-tile.bad { animation: shake .32s; border-color: #e11d48; }
  .gym-table { width: 100%; border-collapse: collapse; margin-top: 14px; }
  .gym-table th { text-align: left; font-weight: 700; padding: 8px 10px; color: #3a3a3c; white-space: nowrap; width: 1%; }
  .gym-table td { padding: 6px 10px; border-bottom: 1px solid var(--line); }
  .gym-table input { width: 100%; max-width: 260px; }
  .gym-cell-given { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: #3a3a3c; }
  .gym-bank { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
  .gym-chip { font-family: 'JetBrains Mono', monospace; font-weight: 700; padding: 6px 12px; border-radius: 999px; background: #f0f0f3; border: 0; cursor: pointer; font-size: 14px; }
  .gym-chip:hover { background: #e5e5ea; }
  .gym-chip.used { opacity: .35; }
  .gym-letters { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
  .gym-letter { width: 44px; height: 48px; border-radius: 10px; border: 0; background: var(--vowel, #f5b800); color: #3d2a00; font: 800 20px 'JetBrains Mono', monospace; cursor: pointer;
    box-shadow: inset 0 -4px 0 rgba(0,0,0,.18); }
  .gym-letter.used { opacity: .25; cursor: default; }
  .gym-answer-line { min-height: 52px; margin-top: 16px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font: 800 28px 'JetBrains Mono', monospace; letter-spacing: .06em; }
  .gym-skeleton { font: 800 clamp(26px, 5vw, 40px) 'JetBrains Mono', monospace; letter-spacing: .12em; margin-top: 14px; }
  .gym-robot { display: flex; align-items: center; gap: 14px; margin-top: 18px; }
  .gym-robot img { width: 64px; height: 64px; border-radius: 14px; object-fit: cover; }
  .gym-bar { flex: 1; height: 14px; border-radius: 999px; background: #e9e9ee; overflow: hidden; }
  .gym-bar > div { height: 100%; width: 0; background: var(--red); border-radius: 999px; transition: width .2s linear; }
  .gym-ring { display: grid; grid-template-columns: 1fr auto 1fr; gap: 14px; align-items: center; }
  .gym-fighter { text-align: center; }
  .gym-fighter .hp { height: 12px; border-radius: 999px; background: #e9e9ee; overflow: hidden; margin-top: 6px; }
  .gym-fighter .hp > div { height: 100%; background: #1f8a4c; transition: width .3s; }
  .gym-fighter.foe .hp > div { background: var(--red); }
  .gym-gloves { width: 120px; height: 120px; border-radius: 20px; object-fit: cover; transition: transform .15s; }
  .gym-gloves.punch { transform: scale(1.18) rotate(-6deg); }
  .gym-gloves.hit { animation: shake .32s; }
  .gym-wall { position: relative; border-radius: 18px; overflow: hidden; padding: 14px; background-size: cover; background-position: center; }
  .gym-wall::before { content: ""; position: absolute; inset: 0; background: rgba(255,255,255,.72); }
  .gym-wall > * { position: relative; }
  .gym-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px; margin: 8px 0; opacity: .45; pointer-events: none; }
  .gym-row.live { opacity: 1; pointer-events: auto; }
  .gym-row.done { opacity: 1; pointer-events: none; }
  .gym-row .gym-tile { text-align: center; font-family: 'JetBrains Mono', monospace; font-weight: 800; }
  .gym-row-label { font-size: 11px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--muted); margin-top: 6px; }
  .gym-lives { font-size: 22px; letter-spacing: 2px; }
  .gym-flow { font: 800 clamp(22px, 4vw, 34px) 'JetBrains Mono', monospace; display: flex; flex-wrap: wrap; align-items: center; margin-top: 18px; row-gap: 10px; }
  .gym-flow .gap { width: 14px; height: 40px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; border-radius: 4px; }
  .gym-flow .gap:hover { background: #f0f0f3; }
  .gym-flow .gap.on { background: transparent; width: 28px; }
  .gym-flow .gap.on::after { content: ""; width: 3px; height: 30px; background: var(--red); border-radius: 2px; }
  .gym-flow .gap.right::after { background: #1f8a4c; }
  .gym-flow .gap.missed { background: #fdeef0; }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z' /]/g, " ").replace(/\s+/g, " ").trim();
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const VOWELS = /[aeiouy]/i;

  const G = { cfg: null, root: null, act: null, session: null, i: 0, score: 0, total: 0, timers: [] };

  function clearTimers() { G.timers.forEach(t => { clearInterval(t); clearTimeout(t); }); G.timers = []; }
  function after(ms, fn) { const t = setTimeout(fn, ms); G.timers.push(t); return t; }
  function every(ms, fn) { const t = setInterval(fn, ms); G.timers.push(t); return t; }

  function fb(el, ok, html) {
    el.className = `feedback mt-4 ${ok === true ? "is-success" : ok === false ? "is-error" : "is-warn"}`;
    el.innerHTML = html;
  }

  // ---------- Menu ----------
  function showMenu() {
    clearTimers();
    G.act = null;
    G.keyHandler = null;
    const groups = [];
    G.cfg.activities.forEach(a => { if (!groups.includes(a.group)) groups.push(a.group); });
    G.root.innerHTML = `
      <div class="panel-head" style="margin-bottom:4px">
        <div><h2>Gym</h2><p>Quick-fire activities. They use the level and ${G.cfg.familyWord} filters above${G.cfg.usesCases ? ", and the case and number filters" : ""}.</p></div>
      </div>
      ${G.cfg.controls ? G.cfg.controls() : ""}
      ${groups.map(g => `
        <div class="gym-group">${g}</div>
        <div class="gym-grid">
          ${G.cfg.activities.filter(a => a.group === g).map(a => `
            <button type="button" class="gym-card" data-act="${a.id}">
              <div class="ic">${a.img ? `<img src="${a.img}" alt="">` : a.icon}</div>
              <div><b>${a.title}</b><span>${a.desc}</span></div>
            </button>`).join("")}
        </div>`).join("")}`;
    G.root.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => start(b.dataset.act)));
  }

  function start(id) {
    clearTimers();
    const act = G.cfg.activities.find(a => a.id === id);
    const s = act.make();
    G.act = act;
    if (!s || s.error || !s.rounds || !s.rounds.length) {
      G.root.innerHTML = topBar() + `<div class="panel gym-stage"><p>${esc((s && s.error) || "There aren't enough words for this activity with the current filters. Try a wider level or more " + G.cfg.familyWord + "s.")}</p></div>`;
      bindTop();
      return;
    }
    G.session = s; G.i = 0; G.score = 0; G.total = 0;
    if (s.type === "boxing") return boxing();
    nextRound();
  }

  function topBar(extra = "") {
    const s = G.session;
    const n = s && s.type !== "boxing" ? `<div class="stat"><span>Round</span><b id="gym-round">${Math.min(G.i + 1, s.rounds.length)} / ${s.rounds.length}</b></div>` : "";
    return `<div class="gym-top"><h2>${G.act ? G.act.title : ""}</h2>
      <div class="stats">${n}<div class="stat"><span>Score</span><b id="gym-score">${G.score} / ${G.total}</b></div>${extra}
      <button type="button" class="btn btn-ghost" data-gym="again">Restart</button>
      <button type="button" class="btn btn-dark" data-gym="menu">All activities</button></div></div>`;
  }
  function bindTop() {
    G.root.querySelectorAll('[data-gym="menu"]').forEach(b => b.onclick = showMenu);
    G.root.querySelectorAll('[data-gym="again"]').forEach(b => b.onclick = () => start(G.act.id));
  }
  function updateScore() { const el = document.getElementById("gym-score"); if (el) el.textContent = `${G.score} / ${G.total}`; }

  function nextRound() {
    clearTimers();
    if (G.i >= G.session.rounds.length) return results();
    const r = G.session.rounds[G.i];
    const t = G.session.type;
    G.keyHandler = null;
    G.root.innerHTML = topBar() + `<div class="panel gym-stage" id="gym-stage"></div>`;
    bindTop();
    const stage = document.getElementById("gym-stage");
    ({ mcq, typed, match, table, anagram, robot, climb, flow })[t](stage, r);
  }

  function nextButton(stage, label) {
    const wrap = document.createElement("div");
    wrap.className = "mt-4 flex justify-end";
    wrap.innerHTML = `<button type="button" class="btn btn-primary is-solved">${label || (G.i + 1 >= G.session.rounds.length ? "See results" : "Next")} &rarr;</button>`;
    stage.appendChild(wrap);
    const b = wrap.querySelector("button");
    b.onclick = () => { G.i++; nextRound(); };
    b.focus({ preventScroll: true });
  }

  function results() {
    clearTimers();
    const pct = G.total ? Math.round(G.score / G.total * 100) : 0;
    const msg = pct === 100 ? "Perfect. Optime!" : pct >= 80 ? "Excellent work." : pct >= 50 ? "Good effort. Have another go." : "Keep practising.";
    G.root.innerHTML = topBar() + `
      <div class="panel gym-stage text-center animate-pop">
        <div class="label">Finished</div>
        <div style="font-size:56px;font-weight:800;letter-spacing:-0.03em">${G.score} / ${G.total}</div>
        <p class="muted">${msg}</p>
        <div class="mt-5 flex justify-center gap-2">
          <button type="button" class="btn btn-ghost" data-gym="menu">All activities</button>
          <button type="button" class="btn btn-primary" data-gym="again">Go again &rarr;</button>
        </div>
      </div>`;
    bindTop();
  }

  // ---------- Multiple choice (one of three, pick the ending, boxing questions) ----------
  function mcq(stage, r) {
    stage.innerHTML = `
      <div class="gym-prompt ${r.latinPrompt ? "gym-latin" : ""}">${r.prompt}</div>
      ${r.sub ? `<div class="gym-sub">${r.sub}</div>` : ""}
      <div class="option-grid mt-5">${r.options.map((o, i) => `
        <button type="button" class="option${r.latinOptions ? " mono" : ""}" data-i="${i}"><span class="key">${i + 1}</span><span>${esc(o)}</span></button>`).join("")}</div>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    const btns = [...stage.querySelectorAll(".option")];
    const answer = i => {
      if (stage.dataset.done) return;
      stage.dataset.done = 1;
      const ok = r.options[i] === r.answer;
      G.total++; if (ok) G.score++; updateScore();
      btns.forEach((b, k) => { b.disabled = true; if (r.options[k] === r.answer) b.classList.add("is-right"); else if (k === i) b.classList.add("is-wrong"); });
      fb(document.getElementById("gym-fb"), ok, (ok ? "<b>Optime!</b> " : "<b>Not quite.</b> ") + (r.explain || ""));
      nextButton(stage);
    };
    btns.forEach((b, i) => b.onclick = () => answer(i));
    G.keyHandler = e => { if (/^[1-4]$/.test(e.key) && Number(e.key) <= r.options.length) answer(Number(e.key) - 1); };
  }

  // ---------- Typed answer (conjugate / decline / translate) ----------
  function typed(stage, r) {
    stage.innerHTML = `
      <div class="gym-prompt">${r.prompt}</div>
      ${r.sub ? `<div class="gym-sub">${r.sub}</div>` : ""}
      <form class="mt-5 flex flex-wrap gap-2" id="gym-form">
        <input class="answer-input${r.latin ? " mono" : ""}" id="gym-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${r.latin ? "type the Latin" : "type the English"}" />
        <button type="submit" class="btn btn-primary">Check &#10003;</button>
      </form>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    const input = document.getElementById("gym-in");
    if (window.matchMedia("(pointer: fine)").matches) input.focus();
    document.getElementById("gym-form").onsubmit = e => {
      e.preventDefault();
      if (stage.dataset.done || !input.value.trim()) return;
      stage.dataset.done = 1;
      const ok = r.answers.map(norm).includes(norm(input.value));
      G.total++; if (ok) G.score++; updateScore();
      input.disabled = true;
      input.classList.add(ok ? "is-right" : "is-wrong");
      fb(document.getElementById("gym-fb"), ok, (ok ? "<b>Optime!</b> " : `<b>Not quite.</b> The answer is <span class="gym-latin">${esc(r.show)}</span>. `) + (r.explain || ""));
      nextButton(stage);
    };
  }

  // ---------- Match up ----------
  function match(stage, r) {
    const rightOrder = shuffle(r.right.map((_, i) => i));
    stage.innerHTML = `
      <div class="gym-prompt" style="font-size:20px">${r.title}</div>
      <div class="gym-sub">Tap one on the left, then its partner on the right.</div>
      <div class="gym-match">
        <div class="flex flex-col gap-2">${r.left.map((l, i) => `<button type="button" class="gym-tile${r.latinLeft ? " gym-latin" : ""}" data-l="${i}">${esc(l)}</button>`).join("")}</div>
        <div class="flex flex-col gap-2">${rightOrder.map(i => `<button type="button" class="gym-tile${r.latinRight ? " gym-latin" : ""}" data-r="${i}">${esc(r.right[i])}</button>`).join("")}</div>
      </div>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    let sel = null, left = r.left.length, mistakes = 0;
    stage.querySelectorAll("[data-l]").forEach(b => b.onclick = () => {
      if (b.classList.contains("done")) return;
      stage.querySelectorAll("[data-l]").forEach(x => x.classList.remove("sel"));
      b.classList.add("sel"); sel = Number(b.dataset.l);
    });
    stage.querySelectorAll("[data-r]").forEach(b => b.onclick = () => {
      if (sel === null || b.classList.contains("done")) return;
      const lb = stage.querySelector(`[data-l="${sel}"]`);
      if (r.pairs[sel] === Number(b.dataset.r)) {
        lb.classList.remove("sel"); lb.classList.add("done"); b.classList.add("done");
        sel = null; left--;
        if (!left) {
          const pts = Math.max(0, r.left.length - mistakes);
          G.total += r.left.length; G.score += pts; updateScore();
          fb(document.getElementById("gym-fb"), mistakes === 0, mistakes === 0 ? "<b>Optime!</b> All matched first time." : `<b>All matched</b>, with ${mistakes} slip${mistakes > 1 ? "s" : ""}.`);
          nextButton(stage);
        }
      } else {
        mistakes++;
        b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
      }
    });
  }

  // ---------- Gapped table ----------
  function table(stage, r) {
    const hidden = r.rows.map((row, i) => row.hidden ? i : -1).filter(i => i >= 0);
    stage.innerHTML = `
      <div class="gym-prompt" style="font-size:22px">${r.title}</div>
      ${r.sub ? `<div class="gym-sub">${r.sub}</div>` : ""}
      <table class="gym-table">${r.rows.map((row, i) => `
        <tr><th>${row.label}</th><td>${row.hidden
          ? `<input class="answer-input mono" data-row="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" style="padding:8px 12px;font-size:16px" />`
          : `<span class="gym-cell-given">${esc(row.answer)}</span>`}</td></tr>`).join("")}</table>
      ${r.bank ? `<div class="gym-bank">${shuffle([...hidden.map(i => r.rows[i].answer), ...(r.extra || [])]).map(w => `<button type="button" class="gym-chip">${esc(w)}</button>`).join("")}</div>` : ""}
      <div class="mt-4 flex justify-end"><button type="button" class="btn btn-primary" id="gym-check">Check &#10003;</button></div>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    let focused = stage.querySelector("input[data-row]");
    stage.querySelectorAll("input[data-row]").forEach(inp => inp.addEventListener("focus", () => focused = inp));
    stage.querySelectorAll(".gym-chip").forEach(c => c.onclick = () => {
      if (!focused || c.classList.contains("used")) return;
      focused.value = c.textContent; c.classList.add("used");
      const inputs = [...stage.querySelectorAll("input[data-row]")];
      const next = inputs.find(x => !x.value);
      if (next) { next.focus(); focused = next; }
    });
    if (focused && window.matchMedia("(pointer: fine)").matches) focused.focus();
    document.getElementById("gym-check").onclick = () => {
      if (stage.dataset.done) return;
      stage.dataset.done = 1;
      let right = 0;
      stage.querySelectorAll("input[data-row]").forEach(inp => {
        const row = r.rows[Number(inp.dataset.row)];
        const ok = [row.answer, ...(row.alts || [])].map(norm).includes(norm(inp.value));
        if (ok) right++;
        inp.disabled = true;
        inp.classList.add(ok ? "is-right" : "is-wrong");
        if (!ok) inp.insertAdjacentHTML("afterend", ` <span class="gym-cell-given" style="color:#1f8a4c">${esc(row.answer)}</span>`);
      });
      G.total += hidden.length; G.score += right; updateScore();
      document.getElementById("gym-check").remove();
      fb(document.getElementById("gym-fb"), right === hidden.length, `${right} of ${hidden.length} correct.`);
      nextButton(stage);
    };
  }

  // ---------- Anagram ----------
  function anagram(stage, r) {
    const letters = r.answer.split("");
    let order = shuffle(letters.map((_, i) => i));
    if (letters.length > 2 && order.every((v, i) => v === i)) order = order.reverse();
    stage.innerHTML = `
      <div class="gym-prompt">${r.prompt}</div>
      ${r.sub ? `<div class="gym-sub">${r.sub}</div>` : ""}
      <div class="gym-answer-line" id="gym-line"></div>
      <div class="gym-letters">${order.map(i => `<button type="button" class="gym-letter" data-i="${i}">${esc(letters[i])}</button>`).join("")}</div>
      <div class="mt-4 flex gap-2 justify-end"><button type="button" class="btn-link" id="gym-undo">Undo</button></div>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    const picked = [];
    const line = document.getElementById("gym-line");
    const draw = () => line.textContent = picked.map(i => letters[i]).join("");
    stage.querySelectorAll(".gym-letter").forEach(b => b.onclick = () => {
      if (b.classList.contains("used") || stage.dataset.done) return;
      b.classList.add("used"); picked.push(Number(b.dataset.i)); draw();
      if (picked.length === letters.length) {
        stage.dataset.done = 1;
        const ok = picked.map(i => letters[i]).join("") === r.answer;
        G.total++; if (ok) G.score++; updateScore();
        fb(document.getElementById("gym-fb"), ok, ok ? `<b>Optime!</b> <span class="gym-latin">${esc(r.answer)}</span>` : `<b>Not quite.</b> It was <span class="gym-latin">${esc(r.answer)}</span>.`);
        nextButton(stage);
      }
    });
    document.getElementById("gym-undo").onclick = () => {
      if (stage.dataset.done || !picked.length) return;
      const i = picked.pop();
      stage.querySelector(`.gym-letter[data-i="${i}"]`).classList.remove("used"); draw();
    };
  }

  // ---------- Beat the robot: fill the vowels before the robot does ----------
  function robot(stage, r) {
    const skeleton = r.answer.split("").map(ch => VOWELS.test(ch) ? "_" : ch).join("");
    const secs = Math.max(8, Math.round(r.answer.length * 1.4));
    stage.innerHTML = `
      <div class="gym-prompt">${r.prompt}</div>
      ${r.sub ? `<div class="gym-sub">${r.sub}</div>` : ""}
      <div class="gym-skeleton">${esc(skeleton)}</div>
      <div class="gym-robot">${G.cfg.robotImg ? `<img src="${G.cfg.robotImg}" alt="Robot">` : "🤖"}<div class="gym-bar"><div id="gym-robot-bar"></div></div><b id="gym-robot-t">${secs}s</b></div>
      <form class="mt-4 flex flex-wrap gap-2" id="gym-form">
        <input class="answer-input mono" id="gym-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type the whole word" />
        <button type="submit" class="btn btn-primary">Check &#10003;</button>
      </form>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    const input = document.getElementById("gym-in");
    if (window.matchMedia("(pointer: fine)").matches) input.focus();
    const t0 = Date.now();
    const finish = (ok, why) => {
      if (stage.dataset.done) return;
      stage.dataset.done = 1;
      clearTimers();
      G.total++; if (ok) G.score++; updateScore();
      input.disabled = true;
      fb(document.getElementById("gym-fb"), ok, ok ? `<b>You beat the robot!</b> <span class="gym-latin">${esc(r.answer)}</span>` : `<b>${why}</b> It was <span class="gym-latin">${esc(r.answer)}</span>.`);
      nextButton(stage);
    };
    every(100, () => {
      const p = Math.min(1, (Date.now() - t0) / (secs * 1000));
      document.getElementById("gym-robot-bar").style.width = (p * 100) + "%";
      document.getElementById("gym-robot-t").textContent = Math.ceil(secs * (1 - p)) + "s";
      if (p >= 1) finish(false, "The robot got there first.");
    });
    document.getElementById("gym-form").onsubmit = e => {
      e.preventDefault();
      if (!input.value.trim()) return;
      if (norm(input.value) === norm(r.answer)) finish(true);
      else { input.classList.remove("animate-shake"); void input.offsetWidth; input.classList.add("animate-shake"); input.select(); }
    };
  }

  // ---------- Boxing: two choices, punch the right one ----------
  function boxing() {
    const s = G.session;
    let you = 100, foe = 100, k = 0, busy = false;
    const draw = () => {
      if (k >= s.rounds.length) k = 0;
      const r = s.rounds[k];
      G.root.innerHTML = topBar() + `
        <div class="panel gym-stage">
          <div class="gym-ring">
            <div class="gym-fighter"><div class="text-sm font-bold">You</div><div class="hp"><div style="width:${you}%"></div></div></div>
            ${G.cfg.glovesImg ? `<img class="gym-gloves" id="gym-gloves" src="${G.cfg.glovesImg}" alt="">` : `<div class="gym-gloves" id="gym-gloves" style="font-size:72px;display:flex;align-items:center;justify-content:center">🥊</div>`}
            <div class="gym-fighter foe"><div class="text-sm font-bold">Opponent</div><div class="hp"><div style="width:${foe}%"></div></div></div>
          </div>
          <div class="text-center mt-5">
            <div class="gym-prompt ${r.latinPrompt ? "gym-latin" : ""}">${r.prompt}</div>
            ${r.sub ? `<div class="gym-sub">${r.sub}</div>` : ""}
            <div class="gym-bar mt-4" style="max-width:420px;margin:16px auto 0"><div id="gym-clock"></div></div>
          </div>
          <div class="option-grid mt-5">${r.options.map((o, i) => `<button type="button" class="option${r.latinOptions ? " mono" : ""}" data-i="${i}"><span class="key">${i ? "→" : "←"}</span><span>${esc(o)}</span></button>`).join("")}</div>
          <div class="feedback hidden mt-4" id="gym-fb"></div>
        </div>`;
      bindTop();
      busy = false;
      const t0 = Date.now(), limit = 6000;
      every(100, () => {
        const p = Math.min(1, (Date.now() - t0) / limit);
        const bar = document.getElementById("gym-clock"); if (bar) bar.style.width = (p * 100) + "%";
        if (p >= 1) hit(-1);
      });
      const btns = [...G.root.querySelectorAll(".option")];
      btns.forEach((b, i) => b.onclick = () => hit(i));
      G.keyHandler = e => { if (e.key === "ArrowLeft" || e.key === "1") hit(0); if (e.key === "ArrowRight" || e.key === "2") hit(1); };
      function hit(i) {
        if (busy) return; busy = true; clearTimers();
        const ok = i >= 0 && r.options[i] === r.answer;
        G.total++; if (ok) G.score++; updateScore();
        btns.forEach((b, j) => { b.disabled = true; if (r.options[j] === r.answer) b.classList.add("is-right"); else if (j === i) b.classList.add("is-wrong"); });
        const gl = document.getElementById("gym-gloves");
        if (ok) { foe -= 20; gl.classList.add("punch"); }
        else { you -= 25; gl.classList.add("hit"); }
        fb(document.getElementById("gym-fb"), ok, (ok ? "<b>Pow!</b> " : i < 0 ? "<b>Too slow!</b> " : "<b>Blocked!</b> ") + (r.explain || ""));
        after(ok ? 900 : 1700, () => {
          k++;
          if (foe <= 0 || you <= 0) return koScreen(foe <= 0);
          draw();
        });
      }
    };
    const koScreen = won => {
      clearTimers();
      G.root.innerHTML = topBar() + `
        <div class="panel gym-stage text-center animate-pop">
          ${G.cfg.glovesImg ? `<img src="${G.cfg.glovesImg}" alt="" style="width:120px;height:120px;border-radius:20px;margin:0 auto">` : ""}
          <div style="font-size:44px;font-weight:800;letter-spacing:-0.03em;margin-top:10px">${won ? "Knockout! You win." : "Knocked out!"}</div>
          <p class="muted">${G.score} of ${G.total} answered correctly.</p>
          <div class="mt-5 flex justify-center gap-2">
            <button type="button" class="btn btn-ghost" data-gym="menu">All activities</button>
            <button type="button" class="btn btn-primary" data-gym="again">Rematch &rarr;</button>
          </div>
        </div>`;
      bindTop();
    };
    draw();
  }

  // ---------- Rock climbing / trapdoor: build the sentence one word at a time ----------
  function climb(stage, r) {
    const mode = G.session.mode || "climb";
    const lives0 = mode === "climb" ? 3 : 0;
    let lives = G.session.lives == null ? lives0 : G.session.lives;
    let step = 0, mistakes = 0;
    const rows = r.rows;
    const opts = rows.map(row => shuffle(row.options));
    // Climbing goes upward: draw the first word at the bottom
    const order = mode === "climb" ? rows.map((_, i) => rows.length - 1 - i) : rows.map((_, i) => i);
    stage.innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div><div class="label">Translate into Latin</div><div class="gym-prompt" style="margin-top:4px">${r.english}</div>${r.sub ? `<div class="gym-sub">${r.sub}</div>` : ""}</div>
        ${mode === "climb" ? `<div class="text-right"><div class="gym-lives" id="gym-lives"></div><b id="gym-time"></b></div>` : `<div class="gym-sub">One wrong step and you fall through the trapdoor back to the start.</div>`}
      </div>
      <div class="gym-wall mt-4" ${G.cfg.wallImg && mode === "climb" ? `style="background-image:url('${G.cfg.wallImg}')"` : `style="background:#f5f5f7"`}>
        ${order.map(ri => `<div class="gym-row-label">${rows[ri].label}</div><div class="gym-row" data-row="${ri}">${opts[ri].map(o => `<button type="button" class="gym-tile" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`).join("")}
      </div>
      <div class="gym-answer-line" id="gym-line" style="font-size:24px"></div>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    const livesEl = document.getElementById("gym-lives");
    const drawLives = () => { if (livesEl) livesEl.textContent = "❤️".repeat(Math.max(0, lives)) + "🤍".repeat(Math.max(0, 3 - lives)); };
    drawLives();
    const setLive = () => stage.querySelectorAll(".gym-row").forEach(el => {
      const ri = Number(el.dataset.row);
      el.classList.toggle("live", ri === step);
      el.classList.toggle("done", ri < step);
    });
    setLive();
    const line = document.getElementById("gym-line");
    const end = (ok, msg) => {
      clearTimers();
      G.session.lives = lives;
      G.total++; if (ok) G.score++; updateScore();
      fb(document.getElementById("gym-fb"), ok, msg);
      if (mode === "climb" && lives <= 0) { nextButton(stage, "See results"); G.i = G.session.rounds.length - 1; return; }
      nextButton(stage);
    };
    if (mode === "climb") {
      const t0 = Date.now(), limit = 45000;
      every(250, () => {
        const left = Math.max(0, Math.ceil((limit - (Date.now() - t0)) / 1000));
        document.getElementById("gym-time").textContent = `0:${String(left).padStart(2, "0")}`;
        if (left <= 0 && !stage.dataset.done) { stage.dataset.done = 1; lives--; drawLives(); end(false, `<b>Out of time.</b> The answer was <span class="gym-latin">${esc(rows.map(x => x.answer).join(" "))}</span>.`); }
      });
    }
    stage.querySelectorAll(".gym-row .gym-tile").forEach(b => b.onclick = () => {
      if (stage.dataset.done) return;
      const ri = Number(b.closest(".gym-row").dataset.row);
      if (ri !== step) return;
      if (b.dataset.o === rows[ri].answer) {
        b.classList.add("done");
        step++;
        line.innerHTML = rows.slice(0, step).map(x => `<span class="gym-latin">${esc(x.answer)}</span>`).join(" ");
        setLive();
        if (step === rows.length) {
          stage.dataset.done = 1;
          end(mistakes === 0, mistakes === 0 ? `<b>Optime!</b> ${esc(r.explain || "")}` : `<b>Made it</b>, with ${mistakes} slip${mistakes > 1 ? "s" : ""}. ${esc(r.explain || "")}`);
        }
      } else {
        mistakes++;
        b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
        if (rows[ri].why) fb(document.getElementById("gym-fb"), null, rows[ri].why(b.dataset.o));
        if (mode === "climb") {
          lives--; drawLives();
          if (lives <= 0) { stage.dataset.done = 1; end(false, `<b>You fell off the wall!</b> The answer was <span class="gym-latin">${esc(rows.map(x => x.answer).join(" "))}</span>.`); }
        } else {
          // Trapdoor: back to the start of this sentence
          step = 0; line.innerHTML = "";
          stage.querySelectorAll(".gym-tile.done").forEach(x => x.classList.remove("done"));
          setLive();
          fb(document.getElementById("gym-fb"), false, `<b>Trapdoor!</b> ${esc(b.dataset.o)} doesn't fit there. ${rows[ri].why ? rows[ri].why(b.dataset.o) : ""} Start the sentence again.`);
        }
      }
    });
  }

  // ---------- Break the flow: put the word breaks back ----------
  function flow(stage, r) {
    const text = r.words.join("");
    const breaks = new Set();
    let pos = 0;
    r.words.slice(0, -1).forEach(w => { pos += w.length; breaks.add(pos); });
    stage.innerHTML = `
      <div class="label">Romans wrote without spaces. Tap between letters to split the words.</div>
      <div class="gym-prompt" style="margin-top:6px;font-size:22px">${r.english}</div>
      <div class="gym-flow" id="gym-flow">${text.split("").map((ch, i) => (i ? `<span class="gap" data-g="${i}"></span>` : "") + `<span>${esc(ch)}</span>`).join("")}</div>
      <div class="mt-4 flex justify-end"><button type="button" class="btn btn-primary" id="gym-check">Check &#10003;</button></div>
      <div class="feedback hidden mt-4" id="gym-fb"></div>`;
    stage.querySelectorAll(".gap").forEach(g => g.onclick = () => { if (!stage.dataset.done) g.classList.toggle("on"); });
    document.getElementById("gym-check").onclick = () => {
      if (stage.dataset.done) return;
      stage.dataset.done = 1;
      let ok = true;
      stage.querySelectorAll(".gap").forEach(g => {
        const i = Number(g.dataset.g), on = g.classList.contains("on"), should = breaks.has(i);
        if (on && should) g.classList.add("right");
        if (should && !on) { g.classList.add("missed"); ok = false; }
        if (on && !should) { g.classList.remove("on"); g.classList.add("missed"); ok = false; }
      });
      G.total++; if (ok) G.score++; updateScore();
      document.getElementById("gym-check").remove();
      fb(document.getElementById("gym-fb"), ok, (ok ? "<b>Optime!</b> " : "<b>Not quite.</b> ") + `<span class="gym-latin">${esc(r.words.join(" "))}</span>${r.explain ? ". " + esc(r.explain) : ""}`);
      nextButton(stage);
    };
  }

  document.addEventListener("keydown", e => {
    if (!G.act || !G.keyHandler) return;
    const el = document.activeElement;
    if (el && el.tagName === "INPUT") return;
    G.keyHandler(e);
  });

  window.Gym = {
    init(cfg) { G.cfg = cfg; G.root = document.getElementById(cfg.root); showMenu(); },
    show() { if (!G.act) showMenu(); },
    refresh() { if (G.act) start(G.act.id); else showMenu(); },
    menu: showMenu,
    _state: G, // read by the automated tests
    shuffle
  };
})();

/* Worksheets: printable worksheets built from the same generators as the Gym.
   Shared file: the same copy lives in the Verb Builder and Noun Trainer repos.
   Worksheet.init({ root, appName, activities, extra, summary, controls })
     activities: the Gym activity list (make() returns { type, rounds })
     extra:      print-only activities, same shape
     summary():  one line describing the current filters, printed under the title
*/
(function () {
  const css = `
  .ws-options { padding: 20px 22px; }
  .ws-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; margin-top: 14px; }
  .ws-checks { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; margin-top: 10px; }
  .ws-check { display: flex; align-items: flex-start; gap: 9px; background: #f5f5f7; border-radius: 12px; padding: 10px 12px; cursor: pointer; font-size: 14px; }
  .ws-check input { margin-top: 3px; accent-color: var(--red); }
  .ws-check b { display: block; font-weight: 700; }
  .ws-check span { color: var(--muted); font-size: 12px; }
  .ws-num { width: 70px; border: 1px solid var(--line); border-radius: 10px; padding: 6px 10px; font-size: 14px; }
  .ws-title-in { border: 1px solid var(--line); border-radius: 10px; padding: 7px 12px; font-size: 14px; min-width: 280px; }
  .ws-preview-wrap { background: #e9e9ee; border-radius: 18px; padding: 22px; margin-top: 18px; overflow-x: auto; }
  .ws-sheet { background: #fff; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 14mm 15mm; box-shadow: 0 6px 30px rgba(0,0,0,.12);
    font-family: 'Inter', Arial, sans-serif; color: #111; font-size: 11.5pt; line-height: 1.45; }
  .ws-sheet + .ws-sheet { margin-top: 18px; }
  .ws-head { display: flex; justify-content: space-between; gap: 16px; align-items: flex-end; border-bottom: 2px solid #111; padding-bottom: 8px; }
  .ws-head h1 { font-size: 19pt; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; }
  .ws-head .meta { font-size: 9.5pt; color: #555; margin-top: 3px; }
  .ws-head img { width: 15mm; height: 15mm; border-radius: 3mm; object-fit: cover; }
  .ws-name { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 10mm; margin: 6mm 0 2mm; font-size: 10.5pt; }
  .ws-name div { border-bottom: 1px solid #999; padding-bottom: 1mm; }
  .ws-sec { margin-top: 7mm; break-inside: avoid-page; }
  .ws-sec h2 { font-size: 12.5pt; font-weight: 800; margin-bottom: 1mm; }
  .ws-sec .ins { font-size: 10pt; color: #444; margin-bottom: 3mm; }
  .ws-items { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 8mm; }
  .ws-items.one { grid-template-columns: 1fr; }
  .ws-item { break-inside: avoid; display: flex; gap: 2mm; }
  .ws-item .n { font-weight: 700; min-width: 6mm; }
  .ws-line { border-bottom: 1px solid #999; height: 7mm; margin-top: 1mm; }
  .ws-lat { font-family: 'JetBrains Mono', 'Courier New', monospace; font-weight: 700; }
  .ws-opts { display: flex; flex-wrap: wrap; gap: 2mm 6mm; margin-top: 1mm; }
  .ws-opts span { white-space: nowrap; }
  .ws-table { border-collapse: collapse; margin-top: 1mm; font-size: 10.5pt; }
  .ws-table th, .ws-table td { border: 1px solid #bbb; padding: 1.5mm 3mm; text-align: left; }
  .ws-table th { background: #f2f2f2; font-weight: 700; }
  .ws-table td.blank { min-width: 34mm; }
  .ws-tables { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
  .ws-match { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 10mm; }
  .ws-match div { display: flex; gap: 2mm; align-items: baseline; }
  .ws-box { border: 1.5px dashed #999; border-radius: 3mm; padding: 3mm 4mm; display: flex; flex-wrap: wrap; gap: 2mm 6mm; }
  .ws-sort { width: 100%; border-collapse: collapse; margin-top: 3mm; table-layout: fixed; }
  .ws-sort th { border: 1px solid #bbb; background: #f2f2f2; padding: 2mm; font-size: 10pt; }
  .ws-sort td { border: 1px solid #bbb; height: 8mm; }
  .ws-flow { font-family: 'JetBrains Mono', 'Courier New', monospace; font-weight: 700; font-size: 13pt; letter-spacing: .08em; word-break: break-all; }
  .ws-key h1 { font-size: 16pt; }
  .ws-key .ws-sec { margin-top: 5mm; }
  .ws-key ol { margin: 0; padding-left: 6mm; columns: 2; column-gap: 10mm; font-size: 10.5pt; }
  .ws-key li { break-inside: avoid; }
  @media print {
    @page { size: A4; margin: 13mm 14mm; }
    body { background: #fff !important; }
    body > *:not(.ws-print-root) { display: none !important; }
    .ws-print-root { display: block !important; }
    .ws-print-root .ws-sheet { box-shadow: none; margin: 0; padding: 0; width: auto; min-height: 0; page-break-after: always; break-after: page; }
    .ws-print-root .ws-sheet:last-child { page-break-after: auto; break-after: auto; }
  }
  .ws-print-root { display: none; }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const strip = s => String(s).replace(/<[^>]+>/g, "").replace(/&middot;/g, "·").replace(/&rarr;/g, "→").replace(/&amp;/g, "&");
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const L = "abcdefghij";

  const W = { cfg: null, root: null, mode: "quick", count: 4, perAct: 8, chosen: new Set(), key: true, title: "", last: null };

  // What each activity asks pupils to do on paper
  const INSTRUCTIONS = {
    typed: "Write the Latin for each one.",
    table: "Fill in the gaps.",
    tableBank: "Fill in the gaps using the word bank. Some words in the bank are not needed.",
    mcq: "Circle the correct answer.",
    match: "Match each Latin word on the left to its partner on the right. Write the letter.",
    anagram: "Unscramble the letters to make the Latin.",
    robot: "Put the missing vowels back and write the whole word.",
    boxing: "Circle the correct translation.",
    climb: "Build each sentence: circle the correct word in each row, then write the Latin sentence.",
    flow: "Romans wrote without spaces. Draw lines between the words, then write the sentence out with spaces.",
    sort: "Write each word in the correct column.",
    toEnglish: "Translate into English.",
    parse: "Give the case and number of each form. Some could be more than one."
  };

  function allActs() { return [...W.cfg.activities, ...(W.cfg.extra || [])].filter(a => a.printable !== false); }

  // ---------- Options panel ----------
  function render() {
    const acts = allActs();
    if (!W.chosen.size) acts.slice(0, 4).forEach(a => W.chosen.add(a.id));
    W.root.innerHTML = `
      <div class="panel-head" style="margin-bottom:4px">
        <div><h2>Worksheets</h2><p>Printable worksheets built from the filters above. Pick a mix or choose the activities, then print.</p></div>
      </div>
      ${W.cfg.controls ? W.cfg.controls() : ""}
      <div class="panel ws-options">
        <div class="filter-group">
          <span class="label">Build</span>
          <div class="seg seg-sm seg-red">
            <button type="button" class="seg-btn${W.mode === "quick" ? " is-active" : ""}" data-ws-mode="quick">A random mix</button>
            <button type="button" class="seg-btn${W.mode === "choose" ? " is-active" : ""}" data-ws-mode="choose">Choose activities</button>
          </div>
        </div>
        <div class="ws-row" ${W.mode === "quick" ? "" : 'style="display:none"'}>
          <label class="text-sm font-semibold">Number of activities <input type="number" min="1" max="${acts.length}" value="${W.count}" class="ws-num" id="ws-count"></label>
        </div>
        <div ${W.mode === "choose" ? "" : 'style="display:none"'}>
          <div class="ws-checks">${acts.map(a => `
            <label class="ws-check"><input type="checkbox" data-ws-act="${a.id}" ${W.chosen.has(a.id) ? "checked" : ""}>
              <div><b>${a.icon || ""} ${a.printTitle || a.title}</b><span>${a.printDesc || a.desc}</span></div></label>`).join("")}</div>
        </div>
        <div class="ws-row">
          <label class="text-sm font-semibold">Questions per activity <input type="number" min="3" max="12" value="${W.perAct}" class="ws-num" id="ws-per"></label>
          <label class="text-sm font-semibold">Title <input type="text" class="ws-title-in" id="ws-title" value="${esc(W.title || W.cfg.appName + " worksheet")}"></label>
          <label class="text-sm font-semibold flex items-center gap-2"><input type="checkbox" id="ws-key" ${W.key ? "checked" : ""} style="accent-color:var(--red)"> Answer key on a separate page</label>
        </div>
        <div class="ws-row">
          <button type="button" class="btn btn-primary" id="ws-make">Make worksheet</button>
          <button type="button" class="btn btn-ghost" id="ws-print" ${W.last ? "" : "disabled"}>&#128424; Print</button>
          <span class="text-xs muted">Print, or save as PDF from the print window. Make it again for a new version.</span>
        </div>
      </div>
      <div class="ws-preview-wrap" id="ws-preview">${W.last ? W.last.html : `<p class="text-center muted" style="padding:30px">Your worksheet will appear here.</p>`}</div>`;

    W.root.querySelectorAll("[data-ws-mode]").forEach(b => b.onclick = () => { W.mode = b.dataset.wsMode; render(); });
    W.root.querySelectorAll("[data-ws-act]").forEach(c => c.onchange = () => { c.checked ? W.chosen.add(c.dataset.wsAct) : W.chosen.delete(c.dataset.wsAct); });
    document.getElementById("ws-count").onchange = e => W.count = clamp(+e.target.value, 1, acts.length);
    document.getElementById("ws-per").onchange = e => W.perAct = clamp(+e.target.value, 3, 12);
    document.getElementById("ws-title").oninput = e => W.title = e.target.value;
    document.getElementById("ws-key").onchange = e => W.key = e.target.checked;
    document.getElementById("ws-make").onclick = make;
    document.getElementById("ws-print").onclick = print;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v || a));

  // ---------- Build ----------
  function pickActivities() {
    const acts = allActs();
    if (W.mode === "choose") return acts.filter(a => W.chosen.has(a.id));
    // A mix: spread across groups first so a short sheet still varies
    const groups = {};
    shuffle(acts).forEach(a => (groups[a.group] = groups[a.group] || []).push(a));
    const order = [];
    const lists = shuffle(Object.values(groups));
    while (order.length < acts.length) lists.forEach(l => { if (l.length) order.push(l.shift()); });
    return order.slice(0, W.count);
  }

  function make() {
    W.count = clamp(+document.getElementById("ws-count").value, 1, allActs().length);
    W.perAct = clamp(+document.getElementById("ws-per").value, 3, 12);
    const acts = pickActivities();
    if (!acts.length) { alertBox("Tick at least one activity."); return; }
    const secs = [], keys = [], skipped = [];
    acts.forEach(a => {
      const s = a.make();
      if (!s || s.error || !s.rounds || !s.rounds.length) { skipped.push(a.title); return; }
      const out = section(a, s, secs.length + 1);
      if (!out) { skipped.push(a.title); return; }
      secs.push(out.q); keys.push(out.k);
    });
    const title = esc(W.title || W.cfg.appName + " worksheet");
    const head = (t, key) => `
      <div class="ws-head"><div><h1>${t}</h1><div class="meta">${esc(W.cfg.summary())}</div></div>${W.cfg.icon ? `<img src="${W.cfg.icon}" alt="">` : ""}</div>
      ${key ? "" : `<div class="ws-name"><div>Name</div><div>Date</div><div>Score &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/</div></div>`}`;
    let html = `<div class="ws-sheet">${head(title)}${secs.join("")}</div>`;
    if (W.key && keys.length) html += `<div class="ws-sheet ws-key">${head(title + ": answers", true)}${keys.join("")}</div>`;
    if (!secs.length) html = `<p class="text-center muted" style="padding:30px">There aren't enough words for these activities with the current filters. Try a wider level or more options.</p>`;
    W.last = secs.length ? { html } : null;
    const prev = document.getElementById("ws-preview");
    prev.innerHTML = html + (skipped.length ? `<p class="text-center text-sm muted mt-3">Left out (not enough words with these filters): ${skipped.map(esc).join(", ")}.</p>` : "");
    document.getElementById("ws-print").disabled = !W.last;
    prev.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function alertBox(msg) { document.getElementById("ws-preview").innerHTML = `<p class="text-center muted" style="padding:30px">${esc(msg)}</p>`; }

  function print() {
    if (!W.last) return;
    let holder = document.querySelector(".ws-print-root");
    if (!holder) { holder = document.createElement("div"); holder.className = "ws-print-root"; document.body.appendChild(holder); }
    holder.innerHTML = W.last.html;
    window.print();
  }

  // ---------- Sections: one renderer per activity type ----------
  function section(a, s, num) {
    const n = W.perAct;
    const rounds = s.rounds;
    const kind = a.kind || s.type;
    const ins = a.instruction || INSTRUCTIONS[kind === "table" && rounds[0].bank ? "tableBank" : kind] || "";
    const wrap = (body, key) => ({
      q: `<div class="ws-sec"><h2>${num}. ${esc(a.printTitle || a.title)}</h2><div class="ins">${esc(ins)}</div>${body}</div>`,
      k: `<div class="ws-sec"><h2>${num}. ${esc(a.printTitle || a.title)}</h2>${key}</div>`
    });
    const list = items => `<ol>${items.map(i => `<li>${i}</li>`).join("")}</ol>`;
    const lat = s => `<span class="ws-lat">${esc(s)}</span>`;

    if (kind === "typed" || kind === "toEnglish" || kind === "parse") {
      const rs = rounds.slice(0, n);
      return wrap(`<div class="ws-items">${rs.map((r, i) => `
          <div class="ws-item"><span class="n">${i + 1}.</span><div style="flex:1">${r.printPrompt || prompt(r)}${r.sub ? `<div style="font-size:9pt;color:#666">${strip(r.sub)}</div>` : ""}<div class="ws-line"></div></div></div>`).join("")}</div>`,
        list(rs.map(r => kind === "typed" ? lat(r.show) : esc(r.show))));
    }
    if (kind === "mcq" || kind === "boxing") {
      const rs = rounds.slice(0, n);
      return wrap(`<div class="ws-items">${rs.map((r, i) => `
          <div class="ws-item"><span class="n">${i + 1}.</span><div>${prompt(r)}${r.sub && !r.latinPrompt ? `<div style="font-size:9pt;color:#666">${strip(r.sub)}</div>` : ""}
            <div class="ws-opts">${r.options.map((o, k) => `<span>${L[k]}) ${r.latinOptions ? lat(o) : esc(o)}</span>`).join("")}</div></div></div>`).join("")}</div>`,
        list(rs.map(r => `${L[r.options.indexOf(r.answer)]}) ${r.latinOptions ? lat(r.answer) : esc(r.answer)}`)));
    }
    if (kind === "anagram" || kind === "robot") {
      const rs = rounds.slice(0, n);
      const clue = r => kind === "robot"
        ? r.answer.split("").map(ch => /[aeiouy]/i.test(ch) ? "_" : ch).join(" ")
        : scramble(r.answer).split("").join(" ");
      return wrap(`<div class="ws-items">${rs.map((r, i) => `
          <div class="ws-item"><span class="n">${i + 1}.</span><div style="flex:1">${prompt(r)}<div class="ws-lat" style="font-size:13pt;margin-top:1mm">${esc(clue(r))}</div><div class="ws-line"></div></div></div>`).join("")}</div>`,
        list(rs.map(r => lat(r.answer))));
    }
    if (kind === "match") {
      const r = rounds[0];
      const order = shuffle(r.right.map((_, i) => i));
      return wrap(`<div class="ws-match">${r.left.map((l, i) => `
          <div><b>${i + 1}.</b> ${r.latinLeft ? lat(l) : esc(l)} &nbsp;____</div>
          <div><b>${L[i]})</b> ${r.latinRight ? lat(r.right[order[i]]) : esc(r.right[order[i]])}</div>`).join("")}</div>`,
        list(r.left.map((l, i) => `${lat(l)}: ${L[order.indexOf(r.pairs[i])]}) ${esc(r.right[r.pairs[i]])}`)));
    }
    if (kind === "table") {
      const rs = rounds.slice(0, n >= 8 ? 2 : 1);
      const bank = rs[0].bank;
      const tables = rs.map(r => `
        <div><div style="font-weight:700;margin-bottom:1mm">${esc(strip(r.title))}</div><div style="font-size:9pt;color:#666;margin-bottom:1mm">${esc(strip(r.sub || "").split(":")[0])}</div>
          <table class="ws-table">${r.rows.map(row => `<tr><th>${esc(row.label)}</th>${row.hidden ? `<td class="blank"></td>` : `<td>${lat(row.answer)}</td>`}</tr>`).join("")}</table></div>`).join("");
      const words = bank ? shuffle(rs.flatMap(r => [...r.rows.filter(x => x.hidden).map(x => x.answer), ...(r.extra || [])])) : [];
      return wrap(`${bank ? `<div class="ws-box" style="margin-bottom:3mm">${words.map(lat).join("")}</div>` : ""}<div class="ws-tables">${tables}</div>`,
        rs.map(r => `<div style="margin-bottom:2mm"><b>${esc(strip(r.title))}</b>: ${r.rows.filter(x => x.hidden).map(x => `${esc(x.label)} ${lat(x.answer)}`).join(", ")}</div>`).join(""));
    }
    if (kind === "climb") {
      const rs = rounds.slice(0, Math.min(n, 6));
      return wrap(`<div class="ws-items one">${rs.map((r, i) => `
          <div class="ws-item"><span class="n">${i + 1}.</span><div style="flex:1"><b>${esc(r.english)}</b>
            ${r.rows.map(row => `<div class="ws-opts"><span style="min-width:34mm;color:#666;font-size:9.5pt">${esc(row.label)}</span>${shuffle(row.options).map(o => `<span>${lat(o)}</span>`).join("")}</div>`).join("")}
            <div class="ws-line"></div></div></div>`).join("")}</div>`,
        list(rs.map(r => lat(r.rows.map(x => x.answer).join(" ")))));
    }
    if (kind === "flow") {
      const rs = rounds.slice(0, Math.min(n, 6));
      return wrap(`<div class="ws-items one">${rs.map((r, i) => `
          <div class="ws-item"><span class="n">${i + 1}.</span><div style="flex:1">${esc(r.english)}<div class="ws-flow" style="margin-top:1mm">${esc(r.words.join(""))}</div><div class="ws-line"></div></div></div>`).join("")}</div>`,
        list(rs.map(r => lat(r.words.join(" ")))));
    }
    if (kind === "sort") {
      const r = rounds[0];
      const words = r.words.slice(0, Math.max(n, r.columns.length * 2));
      const rows = Math.ceil(words.length / r.columns.length) + 1;
      return wrap(`<div class="ws-box">${shuffle(words).map(w => lat(w.word)).join("")}</div>
          <table class="ws-sort"><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join("")}</tr>${Array.from({ length: rows }, () => `<tr>${r.columns.map(() => "<td></td>").join("")}</tr>`).join("")}</table>`,
        r.columns.map(c => `<div><b>${esc(c)}:</b> ${words.filter(w => w.col === c).map(w => lat(w.word)).join(", ") || "none"}</div>`).join(""));
    }
    return null;
  }

  function prompt(r) {
    const p = r.prompt || "";
    return r.latinPrompt ? `<span class="ws-lat" style="font-size:12.5pt">${esc(p)}</span>` : p.replace(/gym-latin/g, "ws-lat");
  }
  function scramble(w) {
    let s = w;
    for (let i = 0; i < 10 && s === w; i++) s = shuffle(w.split("")).join("");
    return s;
  }

  window.Worksheet = {
    init(cfg) { W.cfg = cfg; W.root = document.getElementById(cfg.root); render(); },
    show() { render(); }
  };
})();

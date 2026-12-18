/* Low Maintenance Millionheir Launch Kit - front end.
   Everything a buyer types is kept only in this browser (localStorage). */
(function () {
  "use strict";

  const STORE_KEY = "millionheir_launch_kit_v1";
  const CFG = window.KIT_CONFIG || { videos: {} };
  const STEPS = window.KIT_STEPS;
  const THINGS = window.KIT_THINGS;
  const BRAND = window.KIT_BRAND;
  const TOOLS = window.KIT_TOOLS;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- state ----------
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
  }
  const DEFAULTS = { name: "", email: "", passcode: "", view: "welcome", brand: {}, brandDone: false, steps: {} };
  let state = Object.assign({}, DEFAULTS, load());
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { toast("Your device's storage is full. Download a backup from the menu."); }
  }
  function stepState(n) {
    if (!state.steps[n]) state.steps[n] = { answers: {}, draft: "", checks: {}, complete: false };
    return state.steps[n];
  }
  const stepByN = (n) => STEPS.find((s) => s.n === n);
  const thingById = (id) => THINGS.find((t) => t.id === id);

  // ---------- helpers ----------
  function md(text) {
    const html = window.marked ? window.marked.parse(text || "", { breaks: true }) : esc(text);
    return window.DOMPurify ? window.DOMPurify.sanitize(html) : html;
  }
  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2400);
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("Copied");
  }
  // Readable text of a rendered draft, without the little Copy buttons.
  function plainText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll(".copy-mini").forEach((b) => b.remove());
    clone.style.cssText = "position:absolute;left:-99999px;top:0;width:700px;white-space:normal";
    document.body.appendChild(clone);
    const t = clone.innerText.trim();
    clone.remove();
    return t;
  }
  function videoEmbed(id, title) {
    if (!id) return "";
    return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1" title="${esc(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  }
  function brandColors() {
    const b = state.brand || {};
    if (b.colorId === "custom" && b.custom) return Object.assign({ name: "Your colors" }, b.custom);
    return BRAND.colors.find((c) => c.id === b.colorId) || BRAND.colors[0];
  }
  function brandFonts() {
    return BRAND.fonts.find((f) => f.id === (state.brand || {}).fontId) || BRAND.fonts[0];
  }
  const loadedFonts = new Set();
  function loadFont(family) {
    if (!family || loadedFonts.has(family)) return;
    loadedFonts.add(family);
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(family).replace(/%20/g, "+") + ":ital,wght@0,400;0,600;0,700;1,400&display=swap";
    document.head.appendChild(l);
  }
  function luminance(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return null;
    const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function contrast(a, b) {
    const la = luminance(a), lb = luminance(b);
    if (la == null || lb == null) return 21;
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  // ---------- screens ----------
  function showScreen(id) {
    ["gate", "welcome", "app"].forEach((s) => ($(s).hidden = s !== id));
  }
  function route() {
    if (!state.passcode) return showGate();
    if (state.view === "welcome") return showWelcome();
    showApp();
  }

  // Gate
  function showGate() {
    showScreen("gate");
    $("name").value = state.name || "";
    $("email").value = state.email || "";
    const code = new URLSearchParams(location.search).get("code");
    if (code) $("passcode").value = code;
  }
  $("gate-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("name").value.trim();
    const email = $("email").value.trim();
    const passcode = $("passcode").value.trim();
    const btn = $("gate-form").querySelector("button");
    $("gate-error").textContent = "";
    if (!name || !email || !passcode) return;
    btn.disabled = true;
    try {
      const res = await fetch("/api/kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode, check: true, name, email }),
      });
      if (res.ok) {
        Object.assign(state, { name, email, passcode });
        save();
        if (location.search) history.replaceState(null, "", location.pathname);
        route();
      } else {
        const data = await res.json().catch(() => ({}));
        $("gate-error").textContent = data.error || "Something went wrong (code " + res.status + "). Please try again.";
      }
    } catch {
      $("gate-error").textContent = "Can't connect right now. Check your internet and try again.";
    } finally {
      btn.disabled = false;
    }
  });

  // Welcome
  function showWelcome() {
    showScreen("welcome");
    const first = (state.name || "").trim();
    $("welcome-name").textContent = first ? first + ", t" : "T";
    $("welcome-name").nextSibling.textContent = "his is the weekend you ";
    const wrap = $("welcome-video");
    if (CFG.videos.welcome && !wrap.dataset.loaded) {
      wrap.outerHTML = videoEmbed(CFG.videos.welcome, "Welcome to your Launch Kit").replace('class="video"', 'class="video" id="welcome-video" data-loaded="1"');
    }
    window.scrollTo(0, 0);
  }
  $("start-btn").addEventListener("click", () => go("brand"));

  // ---------- app shell ----------
  function go(view) {
    state.view = view;
    save();
    $("nav").classList.remove("open");
    if (view === "welcome") return showWelcome();
    showApp();
    window.scrollTo(0, 0);
  }
  function completedCount() {
    let n = state.brandDone ? 1 : 0;
    for (const s of STEPS) if (state.steps[s.n] && state.steps[s.n].complete) n++;
    return n;
  }
  function renderProgress() {
    const total = STEPS.length + 1;
    const done = completedCount();
    $("progress-fill").style.width = Math.round((done / total) * 100) + "%";
    $("progress-text").textContent = done + " of " + total + " steps done";
  }
  function renderNav() {
    const v = state.view;
    let h = `<a href="#" data-go="welcome" class="${v === "welcome" ? "active" : ""}"><span class="dot">★</span><span class="label">Welcome</span></a>`;
    h += `<a href="#" data-go="brand" class="${v === "brand" ? "active" : ""} ${state.brandDone ? "done" : ""}"><span class="dot">${state.brandDone ? "✓" : "0"}</span><span class="label">Your brand kit</span></a>`;
    THINGS.forEach((t, i) => {
      h += `<div class="nav-group">${i + 1} · ${esc(t.short)}<small>${esc(t.when)}</small></div>`;
      STEPS.filter((s) => s.thing === t.id).forEach((s) => {
        const done = state.steps[s.n] && state.steps[s.n].complete;
        h += `<a href="#" data-go="${s.n}" class="${v === s.n ? "active" : ""} ${done ? "done" : ""} ${s.anchor ? "anchor" : ""}"><span class="dot">${done ? "✓" : s.n}</span><span class="label">${esc(s.title)}</span></a>`;
      });
    });
    h += `<div class="nav-group">Finish line</div><a href="#" data-go="finish" class="${v === "finish" ? "active" : ""}"><span class="dot">♛</span><span class="label">Your Millionheir Map</span></a>`;
    $("nav").innerHTML = h;
  }
  $("nav").addEventListener("click", (e) => {
    const a = e.target.closest("[data-go]");
    if (!a) return;
    e.preventDefault();
    const g = a.dataset.go;
    go(/^\d+$/.test(g) ? Number(g) : g);
  });
  $("nav-toggle").addEventListener("click", () => $("nav").classList.toggle("open"));

  function showApp() {
    showScreen("app");
    renderNav();
    renderProgress();
    const v = state.view;
    if (v === "brand") return renderBrand();
    if (v === "finish") return renderFinish();
    const step = stepByN(Number(v));
    if (step) return renderStep(step);
    go("brand");
  }

  // ---------- step 0: brand kit ----------
  function renderBrand() {
    const b = state.brand;
    BRAND.fonts.forEach((f) => { loadFont(f.head); loadFont(f.body); });
    const colorCards = BRAND.colors.map((c) => `
      <button type="button" class="swatch ${b.colorId === c.id ? "on" : ""}" data-color="${c.id}">
        <span class="chips"><i style="background:${c.bg}"></i><i style="background:${c.text}"></i><i style="background:${c.accent}"></i><i style="background:${c.soft}"></i></span>
        <b>${esc(c.name)}</b></button>`).join("");
    const custom = b.custom || { bg: "#FFFFFF", text: "#111111", accent: "#C81818", soft: "#F2F2F2" };
    const fontCards = BRAND.fonts.map((f) => `
      <button type="button" class="swatch fontcard ${b.fontId === f.id ? "on" : ""}" data-font="${f.id}">
        <span class="sample" style="font-family:'${f.head}', serif">${esc(f.name)}</span>
        <small style="font-family:'${f.body}', sans-serif">${esc(f.head)} + ${esc(f.body)} · ${esc(f.feel)}</small></button>`).join("");
    const vibes = BRAND.vibes.map((v) => `<button type="button" class="vibe ${(b.vibes || []).includes(v) ? "on" : ""}" data-vibe="${v}">${v}</button>`).join("");

    $("main").innerHTML = `<div class="page">
      <p class="kicker">Step 0 · Before we build</p>
      <h1>Your brand kit</h1>
      <p class="why">Ten minutes here, and every draft from now on sounds like <em>you</em> and looks like your brand.</p>
      ${videoEmbed(CFG.videos.step0, "Your brand kit")}
      <form id="brand-form" autocomplete="off">
        <label for="b-brandName">Your business or brand name (or your own name for now)</label>
        <input id="b-brandName" data-k="brandName" value="${esc(b.brandName)}" maxlength="80" />
        <label for="b-client">Your dream client in one sentence</label>
        <input id="b-client" data-k="client" value="${esc(b.client)}" maxlength="300" placeholder="Homeschooling moms who feel overwhelmed and want a peaceful routine." />
        <label for="b-sample">Paste something you wrote that sounds like you on a good day (a caption, a text, an email)</label>
        <textarea id="b-sample" data-k="sample" maxlength="3000" rows="5">${esc(b.sample)}</textarea>
        <label>Pick up to three words for your vibe</label>
        <div class="vibes">${vibes}</div>
        <label>Your colors</label>
        <div class="swatches">${colorCards}
          <button type="button" class="swatch ${b.colorId === "custom" ? "on" : ""}" data-color="custom"><span class="chips"><i style="background:${custom.bg}"></i><i style="background:${custom.text}"></i><i style="background:${custom.accent}"></i><i style="background:${custom.soft}"></i></span><b>My own colors</b></button>
        </div>
        <div id="custom-wrap" ${b.colorId === "custom" ? "" : "hidden"}>
          <div class="custom-colors">
            ${["bg", "text", "accent", "soft"].map((k) => `<div><label for="c-${k}">${{ bg: "Background", text: "Text", accent: "Buttons", soft: "Boxes" }[k]}</label><input id="c-${k}" type="color" data-c="${k}" value="${esc(custom[k])}" /></div>`).join("")}
          </div>
          <p id="contrast-warn" class="contrast-warn" hidden></p>
        </div>
        <label>Your fonts</label>
        <div class="swatches">${fontCards}</div>
        <label>Where will you sell?</label>
        <div class="swatches">
          <button type="button" class="swatch ${b.tool === "systeme" ? "on" : ""}" data-tool="systeme"><b>Systeme.io</b><small>Free plan covers your page, checkout and emails</small></button>
          <button type="button" class="swatch ${b.tool === "stan" ? "on" : ""}" data-tool="stan"><b>Stan Store</b><small>Phone-first; emails need Creator Pro</small></button>
        </div>
      </form>
      <div class="stepnav">
        <button class="btn ghost" data-nav="welcome">← Welcome</button>
        <button class="btn primary" id="brand-done">Save my brand kit →</button>
      </div>
    </div>`;

    const form = $("brand-form");
    form.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (k) { state.brand[k] = e.target.value; save(); }
      const c = e.target.dataset.c;
      if (c) {
        state.brand.custom = Object.assign({}, custom, state.brand.custom, { [c]: e.target.value });
        save();
        checkContrast();
      }
    });
    form.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.vibe) {
        const list = state.brand.vibes || [];
        const i = list.indexOf(t.dataset.vibe);
        if (i >= 0) list.splice(i, 1);
        else if (list.length < 3) list.push(t.dataset.vibe);
        else return toast("Pick up to three");
        state.brand.vibes = list;
        t.classList.toggle("on", list.includes(t.dataset.vibe));
      }
      if (t.dataset.color) {
        state.brand.colorId = t.dataset.color;
        if (t.dataset.color === "custom" && !state.brand.custom) state.brand.custom = custom;
        form.querySelectorAll("[data-color]").forEach((x) => x.classList.toggle("on", x === t));
        $("custom-wrap").hidden = t.dataset.color !== "custom";
        checkContrast();
      }
      if (t.dataset.font) {
        state.brand.fontId = t.dataset.font;
        form.querySelectorAll("[data-font]").forEach((x) => x.classList.toggle("on", x === t));
      }
      if (t.dataset.tool) {
        state.brand.tool = t.dataset.tool;
        form.querySelectorAll("[data-tool]").forEach((x) => x.classList.toggle("on", x === t));
      }
      save();
    });
    function checkContrast() {
      const c = state.brand.custom;
      const w = $("contrast-warn");
      if (state.brand.colorId !== "custom" || !c) { w.hidden = true; return; }
      const issues = [];
      if (contrast(c.text, c.bg) < 4.5) issues.push("your text color is hard to read on your background");
      if (contrast("#FFFFFF", c.accent) < 4.5) issues.push("white button text is hard to read on your button color");
      w.hidden = !issues.length;
      w.textContent = issues.length ? "Heads up: " + issues.join(", and ") + ". Try a darker shade." : "";
    }
    checkContrast();
    $("brand-done").addEventListener("click", () => {
      const missing = [];
      if (!(state.brand.brandName || "").trim()) missing.push("your brand name");
      if (!state.brand.tool) missing.push("where you'll sell");
      if (missing.length) return toast("Add " + missing.join(" and ") + " first");
      if (!state.brand.colorId) state.brand.colorId = BRAND.colors[0].id;
      if (!state.brand.fontId) state.brand.fontId = BRAND.fonts[0].id;
      state.brandDone = true;
      save();
      go(1);
    });
    bindNavButtons();
  }

  function bindNavButtons() {
    $("main").querySelectorAll("[data-nav]").forEach((b) =>
      b.addEventListener("click", () => {
        const g = b.dataset.nav;
        go(/^\d+$/.test(g) ? Number(g) : g);
      })
    );
  }

  // ---------- steps 1-14 ----------
  function toolSteps(step) {
    if (!step.tool) return "";
    let items = [];
    let title = "Do it in your tool";
    if (step.tool === "ads") {
      items = TOOLS.ads;
      title = "Do it in Meta Ads Manager";
    } else {
      const path = TOOLS[(state.brand || {}).tool] || TOOLS.systeme;
      items = path[step.tool] || [];
      title = "Do it in " + path.name;
    }
    if (!items.length) return "";
    return `<div class="section"><details class="tool"><summary>${esc(title)}</summary><ol>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ol><p class="fine">Menu names inside each tool change from time to time, so look for the closest match.</p></details></div>`;
  }

  function renderStep(step) {
    const st = stepState(step.n);
    const thing = thingById(step.thing);
    const qs = step.questions.map((q) => {
      const val = st.answers[q.id] || "";
      const id = "q-" + q.id;
      let field;
      if (q.type === "textarea") field = `<textarea id="${id}" data-q="${q.id}" rows="4" maxlength="3000" placeholder="${esc(q.placeholder || "")}">${esc(val)}</textarea>`;
      else if (q.type === "select") field = `<select id="${id}" data-q="${q.id}">${q.options.map((o) => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
      else field = `<input id="${id}" data-q="${q.id}" value="${esc(val)}" maxlength="300" placeholder="${esc(q.placeholder || "")}" />`;
      return `<label for="${id}">${esc(q.label)}</label>${field}`;
    }).join("");
    const checks = step.done.map((d, i) => `<li><label><input type="checkbox" data-check="${i}" ${st.checks[i] ? "checked" : ""} /> ${esc(d)}</label></li>`).join("");
    const prev = step.n === 1 ? "brand" : step.n - 1;
    const next = step.n === STEPS.length ? "finish" : step.n + 1;

    $("main").innerHTML = `<div class="page">
      <p class="kicker">${esc(thing.name)} · Step ${step.n} of ${STEPS.length}${step.anchor ? " · Anchor step" : ""}</p>
      <h1>${esc(step.title)}</h1>
      <p class="why">${esc(step.why)}</p>
      ${videoEmbed(CFG.videos["step" + step.n], step.title)}
      <div class="section"><p class="section-title">Your answers</p><form id="q-form" autocomplete="off">${qs}</form>
        <div class="actions"><button id="draft-btn" class="btn primary">${st.draft ? "Write a fresh draft" : esc(step.draftLabel)}</button></div>
      </div>
      <div class="section" id="draft-section" ${st.draft ? "" : "hidden"}>
        <p class="section-title">Your draft</p>
        <div class="actions" id="draft-actions">
          <button class="btn ghost small" data-act="copy">Copy all</button>
          <button class="btn ghost small" data-act="edit">Edit</button>
          <button class="btn ghost small" data-act="bolder">Make it bolder</button>
          <button class="btn ghost small" data-act="voice">Sound more like me</button>
          <button class="btn ghost small" data-act="revise">Change something…</button>
          ${step.preview ? '<button class="btn ghost small" data-act="preview">Preview my page</button>' : ""}
          <button class="btn ghost small" data-act="undo" ${st.prev ? "" : "hidden"}>Undo</button>
        </div>
        <div id="draft" class="draft"></div>
      </div>
      ${toolSteps(step)}
      <div class="section"><p class="section-title">Done when</p><ul class="checklist" id="checks">${checks}</ul></div>
      <div class="stepnav">
        <button class="btn ghost" data-nav="${prev}">← Back</button>
        <button class="btn primary" id="complete-btn">${st.complete ? "Next step →" : "Mark done & continue →"}</button>
      </div>
    </div>`;

    if (st.draft) paintDraft(st.draft);

    $("q-form").addEventListener("input", (e) => {
      const q = e.target.dataset.q;
      if (q) { st.answers[q] = e.target.value; save(); }
    });
    $("q-form").addEventListener("change", (e) => {
      const q = e.target.dataset.q;
      if (q) { st.answers[q] = e.target.value; save(); }
    });
    $("checks").addEventListener("change", (e) => {
      const i = e.target.dataset.check;
      if (i != null) { st.checks[i] = e.target.checked; save(); }
    });
    $("draft-btn").addEventListener("click", () => {
      if (st.draft && !window.confirm("Write a fresh draft? Your current draft will be replaced (you can Undo).")) return;
      generate(step, "draft");
    });
    $("draft-actions").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b || busy) return;
      const act = b.dataset.act;
      if (act === "copy") return copyText(plainText($("draft")));
      if (act === "edit") return toggleEdit(step);
      if (act === "bolder" || act === "voice") return generate(step, act);
      if (act === "revise") {
        $("revise-input").value = "";
        $("revise-sheet").hidden = false;
        $("revise-input").focus();
        $("revise-go").onclick = () => {
          const ins = $("revise-input").value.trim();
          if (!ins) return;
          $("revise-sheet").hidden = true;
          generate(step, "revise", ins);
        };
        return;
      }
      if (act === "preview") return openPreview();
      if (act === "undo" && st.prev) {
        st.draft = st.prev;
        st.prev = "";
        save();
        renderStep(step);
      }
    });
    $("complete-btn").addEventListener("click", () => {
      if (!st.draft && !st.complete && !window.confirm("You haven't drafted this step yet. Mark it done anyway?")) return;
      st.complete = true;
      save();
      go(next);
    });
    bindNavButtons();
  }

  function paintDraft(text) {
    const el = $("draft");
    el.innerHTML = md(text);
    // A copy button on each ## section, so emails, posts and page blocks copy one at a time.
    el.querySelectorAll("h2").forEach((h) => {
      const btn = document.createElement("button");
      btn.className = "copy-mini";
      btn.type = "button";
      btn.textContent = "Copy";
      btn.addEventListener("click", () => {
        const parts = [];
        let n = h.nextElementSibling;
        while (n && n.tagName !== "H2") { parts.push(n.innerText); n = n.nextElementSibling; }
        copyText(parts.join("\n\n").trim());
      });
      h.appendChild(btn);
    });
  }

  function toggleEdit(step) {
    const st = stepState(step.n);
    const existing = document.querySelector(".draft-edit");
    if (existing) {
      st.draft = existing.value;
      save();
      existing.remove();
      $("draft").hidden = false;
      paintDraft(st.draft);
      document.querySelector('[data-act="edit"]').textContent = "Edit";
      toast("Saved");
      return;
    }
    const ta = document.createElement("textarea");
    ta.className = "draft-edit";
    ta.value = st.draft;
    $("draft").hidden = true;
    $("draft").after(ta);
    document.querySelector('[data-act="edit"]').textContent = "Save edits";
    ta.focus();
  }

  // ---------- drafting ----------
  let busy = false;
  function earlierDrafts() {
    const out = {};
    for (const s of STEPS) {
      const d = state.steps[s.n] && state.steps[s.n].draft;
      if (d) out[s.n] = d.slice(0, 9000);
    }
    return out;
  }
  function brandPayload() {
    const b = state.brand || {};
    const tool = TOOLS[b.tool];
    return { yourName: state.name, brandName: b.brandName, client: b.client, vibes: b.vibes || [], sample: b.sample, toolName: tool ? tool.name : "" };
  }
  async function generate(step, mode, instruction) {
    if (busy) return;
    const st = stepState(step.n);
    const answers = {};
    step.questions.forEach((q) => { if (st.answers[q.id]) answers[q.label] = st.answers[q.id]; });
    if (mode === "draft" && !Object.keys(answers).length && !window.confirm("You haven't answered the questions yet. Draft anyway?")) return;
    busy = true;
    document.querySelectorAll("#draft-btn, #draft-actions button").forEach((b) => (b.disabled = true));
    $("draft-section").hidden = false;
    document.querySelector(".draft-edit")?.remove();
    const el = $("draft");
    el.hidden = false;
    el.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    document.querySelectorAll(".note-error").forEach((n) => n.remove());

    let text = "";
    try {
      const res = await fetch("/api/kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passcode: state.passcode, step: step.n, mode, instruction,
          brand: brandPayload(), answers, earlier: earlierDrafts(), current: st.draft,
        }),
      });
      if (res.status === 401) {
        state.passcode = "";
        save();
        busy = false;
        showGate();
        $("gate-error").textContent = "Your access code has changed. Please enter the new one from your email.";
        return;
      }
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong (code " + res.status + ").");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let last = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        if (Date.now() - last > 80) {
          el.innerHTML = md(text.replace(/\[\[ERROR\]\]/g, ""));
          last = Date.now();
        }
      }
      const clean = text.replace(/\[\[ERROR\]\]/g, "").trim();
      if (!clean || (text.includes("[[ERROR]]") && clean.length < 200)) throw new Error("The draft got interrupted.");
      if (st.draft) st.prev = st.draft;
      st.draft = clean;
      save();
      busy = false;
      renderStep(step);
      setTimeout(() => $("draft-section").scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      if (text.includes("[[ERROR]]")) toast("The draft may be cut short. Try again if it is.");
    } catch (err) {
      busy = false;
      if (st.draft) paintDraft(st.draft); else el.innerHTML = "";
      const n = document.createElement("div");
      n.className = "note-error";
      n.textContent = (err && err.message ? err.message : "Something went wrong.") + " Please try again.";
      el.after(n);
      document.querySelectorAll("#draft-btn, #draft-actions button").forEach((b) => (b.disabled = false));
      if (!st.draft) $("draft-section").hidden = true, $("draft-section").before(n);
    }
  }

  // ---------- sales page preview ----------
  function openPreview() {
    const st = stepState(9);
    if (!st.draft) return toast("Write your sales page first");
    const c = brandColors(), f = brandFonts();
    loadFont(f.head); loadFont(f.body);
    // Split the draft into its ## blocks.
    const blocks = {};
    let order = [];
    let cur = "_intro";
    blocks[cur] = [];
    st.draft.split("\n").forEach((line) => {
      const m = /^##\s+(.+?)\s*$/.exec(line);
      if (m) { cur = m[1].trim(); blocks[cur] = []; order.push(cur); }
      else blocks[cur].push(line);
    });
    const get = (name) => {
      const key = order.find((k) => k.toLowerCase().startsWith(name));
      return key ? blocks[key].join("\n").trim() : "";
    };
    const strip = (s) => s.replace(/^[#>*\s-]+/, "").replace(/\*\*/g, "").trim();
    const used = ["headline", "subheadline", "button"];
    const head = strip(get("headline").split("\n")[0] || "");
    const sub = strip(get("subheadline"));
    const btn = strip(get("button").split("\n")[0] || "Get instant access");
    const page = $("preview-page");
    page.style.background = c.bg;
    page.style.color = c.text;
    page.style.fontFamily = `'${f.body}', sans-serif`;
    const hstyle = `font-family:'${f.head}', serif; color:${c.text}`;
    const button = `<a class="pv-btn" style="background:${c.accent}">${esc(btn)}</a>`;
    let h = `<div class="pv-brand" style="color:${c.accent}">${esc(state.brand.brandName || "")}</div>`;
    h += `<h1 style="${hstyle}">${esc(head)}</h1>`;
    if (sub) h += `<p class="pv-sub">${esc(sub)}</p>`;
    h += button;
    order.filter((k) => !used.some((u) => k.toLowerCase().startsWith(u))).forEach((k) => {
      const body = md(blocks[k].join("\n"));
      const soft = /offer|inside/i.test(k);
      h += `<h2 style="${hstyle}">${esc(k)}</h2>`;
      h += soft ? `<div class="pv-soft" style="background:${c.soft}">${body}</div>` : body;
      if (/offer|final/i.test(k)) h += button;
    });
    page.innerHTML = h;
    page.parentElement.style.background = c.bg;
    $("design-sheet").innerHTML =
      `<span><i style="background:${c.bg}"></i>Background ${esc(c.bg)}</span><span><i style="background:${c.text}"></i>Text ${esc(c.text)}</span><span><i style="background:${c.accent}"></i>Buttons ${esc(c.accent)}</span><span><i style="background:${c.soft}"></i>Boxes ${esc(c.soft)}</span><span>Headlines: ${esc(f.head)}</span><span>Body: ${esc(f.body)}</span>`;
    $("design-sheet").style.background = "#000";
    $("preview").hidden = false;
    $("preview").scrollTop = 0;
  }
  $("close-preview").addEventListener("click", () => {
    $("preview").hidden = true;
    $("preview").style.background = "";
  });

  // ---------- finish + map ----------
  function renderFinish() {
    const done = completedCount();
    const total = STEPS.length + 1;
    $("main").innerHTML = `<div class="page finish">
      <p class="kicker">The finish line</p>
      <h1>Look at what you just did.</h1>
      <p class="why">${done} of ${total} steps done. Everything you built lives in <em>your Millionheir Map</em>.</p>
      ${videoEmbed(CFG.videos.finish, "Your finish line")}
      <div class="actions" style="justify-content:center"><button class="btn primary" id="map-btn">Open my Millionheir Map</button></div>
      ${inviteHtml()}
      <div class="stepnav"><button class="btn ghost" data-nav="${STEPS.length}">← Back to step ${STEPS.length}</button><span></span></div>
    </div>`;
    $("map-btn").addEventListener("click", openMap);
    bindNavButtons();
  }
  function inviteHtml() {
    const url = CFG.membershipUrl || "https://club.millionheir.co";
    return `<div class="invite">
      <p class="kicker">Your next level</p>
      <h2>Keep building with Robyn-Ann</h2>
      <p>Your ad is learning this week. If you want weekly coaching, the full Millionheir Multiplier and a room of women building alongside you, the MILLIONHEIR Membership is open.</p>
      <a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener">Join the MILLIONHEIR Membership</a>
    </div>`;
  }
  function openMap() {
    const b = state.brand || {};
    const c = brandColors(), f = brandFonts();
    const date = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    let h = `<div class="report-head"><div class="wordmark">MILLION<span>HEIR</span></div><p class="kicker" style="margin-top:1rem">Low Maintenance Millionheir Launch Kit</p><h1>${esc(b.brandName || state.name)}'s Millionheir Map</h1><p class="fine">Prepared for ${esc(state.name)} · ${esc(date)}</p></div>`;
    h += `<div class="step-title first">Your brand kit</div><p><strong>Dream client:</strong> ${esc(b.client || "")}<br><strong>Vibe:</strong> ${esc((b.vibes || []).join(", "))}<br><strong>Colors:</strong> ${esc(c.name)} · background ${esc(c.bg)}, text ${esc(c.text)}, buttons ${esc(c.accent)}, boxes ${esc(c.soft)}<br><strong>Fonts:</strong> ${esc(f.head)} + ${esc(f.body)}<br><strong>Selling with:</strong> ${esc((TOOLS[b.tool] || {}).name || "")}</p>`;
    THINGS.forEach((t) => {
      STEPS.filter((s) => s.thing === t.id).forEach((s) => {
        const d = state.steps[s.n] && state.steps[s.n].draft;
        if (!d) return;
        h += `<div class="step-title">Step ${s.n} · ${esc(s.title)}</div>` + md(d);
      });
    });
    h += inviteHtml();
    $("map-body").innerHTML = h;
    $("map").hidden = false;
    $("map").scrollTop = 0;
    $("menu-sheet").hidden = true;
  }
  $("close-map").addEventListener("click", () => ($("map").hidden = true));
  $("print-map").addEventListener("click", () => {
    const prev = document.title;
    document.title = "Millionheir Map - " + (state.brand.brandName || state.name);
    window.print();
    setTimeout(() => (document.title = prev), 1000);
  });

  // ---------- menu ----------
  document.querySelectorAll(".sheet").forEach((s) =>
    s.addEventListener("click", (e) => {
      if (e.target === s || e.target.hasAttribute("data-close")) s.hidden = true;
    })
  );
  $("menu-btn").addEventListener("click", () => ($("menu-sheet").hidden = false));
  $("member-link").href = CFG.membershipUrl || "https://club.millionheir.co";
  $("open-map").addEventListener("click", openMap);
  $("backup-btn").addEventListener("click", () => {
    const copy = Object.assign({}, state, { passcode: "" });
    const blob = new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "launch-kit-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $("restore-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== "object" || !data.steps) throw new Error();
      if (!window.confirm("Replace what's on this device with your backup?")) return;
      const keep = { passcode: state.passcode, name: state.name || data.name, email: state.email || data.email };
      state = Object.assign({}, DEFAULTS, data, keep);
      save();
      $("menu-sheet").hidden = true;
      toast("Backup restored");
      route();
    } catch {
      toast("That file isn't a Launch Kit backup");
    }
    e.target.value = "";
  });
  $("erase-btn").addEventListener("click", () => {
    if (window.confirm("Erase all your Launch Kit work from this device? Download a backup first if you want to keep it. This can't be undone.")) {
      localStorage.removeItem(STORE_KEY);
      location.reload();
    }
  });

  route();
})();

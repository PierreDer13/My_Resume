/* CV Pierre Der Gazerian · interactions */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SVGNS = "http://www.w3.org/2000/svg";
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg, ms = 3200) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), ms);
  }

  /* ---------- Barre de progression ---------- */
  const progress = $("#progress");
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Terminal du hero ---------- */
  const term = $("#heroTerm");
  const session = [
    ["whoami", "pierre.der-gazerian"],
    ["cat objectif.txt", "alternance dev web & IA · 33 mois · Marseille"],
    ["git checkout -b bleuebuzz", "Switched to a new branch 'bleuebuzz'"],
  ];
  if (term) {
    const done = [];
    const render = (current = "") =>
      (term.innerHTML = done.join("\n") + (done.length ? "\n" : "") + current + '<span class="caret"></span>');
    if (reduced) {
      session.forEach(([c, o]) => done.push(`<span class="ps">$</span> ${esc(c)}`, `<span class="out">${esc(o)}</span>`));
      render();
    } else {
      let i = 0;
      const typeCmd = () => {
        if (i >= session.length) return render();
        const [cmd, out] = session[i];
        let n = 0;
        const step = () => {
          render(`<span class="ps">$</span> ${esc(cmd.slice(0, n))}`);
          if (n++ < cmd.length) return setTimeout(step, 45 + Math.random() * 60);
          setTimeout(() => {
            done.push(`<span class="ps">$</span> ${esc(cmd)}`, `<span class="out">${esc(out)}</span>`);
            i++;
            render();
            setTimeout(typeCmd, 500);
          }, 260);
        };
        step();
      };
      setTimeout(typeCmd, 900);
    }
  }

  /* ---------- Touches qui défilent ---------- */
  const rows = [
    ["Esc", "A", "Z", "E", "R", "T", "Y", "PHP", "U", "I", "O", "P", "WordPress", "Tab", "Q", "S", "D", "WooCommerce"],
    ["F", "G", "H", "Python", "J", "K", "L", "M", "FastAPI", "Ctrl", "W", "X", "n8n", "C", "V", "JSON-LD", "B", "N"],
    ["Shift", "React", "SQL", "Enter ↵", "Git", "GEO", "SEO", "Java", "Alt", "Space", "Flask", "R", "HTML", "CSS", "JS", "{ }", "</>", "llms.txt"],
  ];
  const SPECIAL = { "Enter ↵": "ENTER", Space: " ", Esc: "ESCAPE", Tab: "TAB", Ctrl: "CONTROL", Shift: "SHIFT", Alt: "ALT" };
  $$(".keyrow").forEach((row, r) => {
    const items = rows[r];
    const make = (label) => {
      const k = document.createElement("span");
      k.className = "key";
      k.textContent = label;
      if (label.length === 1) k.dataset.k = label.toUpperCase();
      else if (SPECIAL[label]) { k.dataset.k = SPECIAL[label]; k.classList.add("key--wide"); }
      else k.classList.add("key--word");
      return k;
    };
    const frag = document.createDocumentFragment();
    for (let rep = 0; rep < 4; rep++) items.forEach((l) => frag.appendChild(make(l)));
    row.appendChild(frag);
    row.style.setProperty("--dur", `${70 + r * 12}s`);
  });

  /* ---------- Clavier AZERTY sur le bureau ---------- */
  const kbd = $("#deskKbd");
  if (kbd) {
    const base = document.createElementNS(SVGNS, "rect");
    Object.entries({ width: 296, height: 26, rx: 4, class: "kbd-base" }).forEach(([a, v]) => base.setAttribute(a, v));
    kbd.appendChild(base);
    const layout = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN"];
    layout.forEach((line, r) => {
      [...line].forEach((ch, c) => {
        const k = document.createElementNS(SVGNS, "rect");
        const x = 8 + r * 6 + c * 28;
        Object.entries({ x, y: 3 + r * 7.5, width: 25, height: 5.5, rx: 1.5, class: "k" }).forEach(([a, v]) => k.setAttribute(a, v));
        k.dataset.k = ch;
        kbd.appendChild(k);
      });
    });
    const space = document.createElementNS(SVGNS, "rect");
    Object.entries({ x: 188, y: 18, width: 96, height: 5.5, rx: 1.5, class: "k" }).forEach(([a, v]) => space.setAttribute(a, v));
    space.dataset.k = " ";
    kbd.appendChild(space);
  }

  /* ---------- Clavier réel → touches + easter egg ---------- */
  const badge = $("#badge");
  let buffer = "";
  const press = (keyName) => {
    const sel = `[data-k="${CSS.escape(keyName)}"]`;
    const els = $$(`.key${sel}, .desk-kbd .k${sel}`);
    els.forEach((el) => el.classList.add("is-down"));
    setTimeout(() => els.forEach((el) => el.classList.remove("is-down")), 180);
  };
  addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.metaKey || e.ctrlKey) return;
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key.toUpperCase();
    press(k === " " ? " " : k);
    if (e.key.length === 1) {
      buffer = (buffer + e.key.toLowerCase()).slice(-10);
      if (buffer === "alternance") unlock();
      // Touche L : allume / éteint la lampe (sauf au milieu de « alternance »)
      else if (e.key.toLowerCase() === "l" && !e.repeat && !buffer.endsWith("al")) toggleLamp();
    }
  });
  function unlock() {
    buffer = "";
    if (!badge) return;
    $("#badgeStatus").textContent = "ACCÈS OK ✓";
    badge.classList.remove("is-granted");
    void badge.offsetWidth;
    badge.classList.add("is-granted");
    document.body.classList.add("buzz-flash");
    setTimeout(() => document.body.classList.remove("buzz-flash"), 900);
    toast("Badge activé. Il ne manque plus que le contrat 😉", 4200);
  }

  /* ---------- Écran du bureau : code qui s'écrit ---------- */
  const screenCode = $("#screenCode");
  const screenFile = $("#screenFile");
  const snippets = [
    ["bleuebuzz.php", [
      "<?php",
      "add_action('init', function () {",
      "  $pierre = new Alternant();",
      "  $pierre->apprendre('WordPress');",
      "  $pierre->apprendre('agents IA');",
      "  $pierre->rejoindre('bleuebuzz');",
      "});",
    ]],
    ["agent.py", [
      "from fastapi import FastAPI",
      "app = FastAPI()",
      "",
      "@app.post('/devis')",
      "def devis(demande: Demande):",
      "    # un agent IA pour une TPE",
      "    return agent.repondre(demande)",
    ]],
    ["llms.txt", [
      "# Pierre Der Gazerian",
      "> Alternant dev web & IA",
      "> Epitech Marseille, 33 mois",
      "",
      "## Stack",
      "- PHP, JS, Python, SQL",
      "- Java, R, React, Flask",
    ]],
  ];
  const tokenize = (line) => {
    if (/^\s*(#|\/\/|>)/.test(line)) return [["t-c", line]];
    const out = [];
    const re = /('[^']*'|"[^"]*")|\b(function|new|return|from|import|def|add_action)\b|(<\?php|@app\.\w+)/g;
    let last = 0, m;
    while ((m = re.exec(line))) {
      if (m.index > last) out.push(["", line.slice(last, m.index)]);
      out.push([m[1] ? "t-s" : "t-k", m[0]]);
      last = re.lastIndex;
    }
    if (last < line.length) out.push(["", line.slice(last)]);
    return out;
  };
  function drawLine(y, tokens, upto, cursor) {
    const t = document.createElementNS(SVGNS, "text");
    t.setAttribute("x", 440);
    t.setAttribute("y", y);
    t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");
    let left = upto;
    for (const [cls, txt] of tokens) {
      if (left <= 0) break;
      const s = document.createElementNS(SVGNS, "tspan");
      if (cls) s.setAttribute("class", cls);
      s.textContent = txt.slice(0, left);
      left -= txt.length;
      t.appendChild(s);
    }
    if (cursor) {
      const c = document.createElementNS(SVGNS, "tspan");
      c.setAttribute("class", "t-cur");
      c.textContent = "▌";
      t.appendChild(c);
    }
    return t;
  }
  if (screenCode) {
    let si = 0;
    const play = () => {
      const [file, lines] = snippets[si];
      screenFile.textContent = file;
      const toks = lines.map(tokenize);
      let li = 0, ci = 0;
      const tick = () => {
        screenCode.replaceChildren();
        for (let i = 0; i <= li && i < lines.length; i++) {
          const full = i < li;
          screenCode.appendChild(drawLine(204 + i * 22, toks[i], full ? Infinity : ci, !full));
        }
        if (li >= lines.length) {
          si = (si + 1) % snippets.length;
          return setTimeout(play, 2600);
        }
        if (ci < lines[li].length) { ci++; setTimeout(tick, 28 + Math.random() * 40); }
        else { li++; ci = 0; setTimeout(tick, 160); }
      };
      tick();
    };
    if (reduced) {
      snippets[0][1].forEach((l, i) => screenCode.appendChild(drawLine(204 + i * 22, tokenize(l), Infinity, false)));
    } else {
      const io = new IntersectionObserver((ents) => {
        if (ents[0].isIntersecting) { io.disconnect(); play(); }
      });
      io.observe(screenCode.closest("svg"));
    }
  }

  /* ---------- Horloge à l'heure réelle ---------- */
  const hH = $("#hHand"), mH = $("#mHand");
  const setClock = () => {
    const d = new Date();
    const m = d.getMinutes(), h = d.getHours() % 12 + m / 60;
    mH && mH.setAttribute("transform", `rotate(${m * 6})`);
    hH && hH.setAttribute("transform", `rotate(${h * 30})`);
  };
  setClock();
  setInterval(setClock, 20000);

  /* ---------- Lampe : jour / nuit ---------- */
  const desk = $("#desk"), lamp = $("#lamp");
  const themeMeta = $('meta[name="theme-color"]');
  // Un seul état « nuit » pour le bureau et toute la page
  const setNight = (on) => {
    document.documentElement.classList.toggle("night", on);
    desk && desk.classList.toggle("night", on);
    lamp && lamp.setAttribute("aria-pressed", String(on));
    themeMeta && themeMeta.setAttribute("content", on ? "#0e1233" : "#141a4a");
  };
  const toggleLamp = () => setNight(!document.documentElement.classList.contains("night"));
  const hour = new Date().getHours();
  if (hour >= 20 || hour < 7) setNight(true);
  if (lamp) {
    lamp.addEventListener("click", toggleLamp);
    lamp.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleLamp(); }
    });
  }

  /* ---------- Étiquettes des objets ---------- */
  const labels = $$(".desk__labels > *");
  const lampLabel = $(".desk__labels .lbl-lamp");
  if (lampLabel && lamp) lampLabel.addEventListener("click", toggleLamp);
  $$(".desk .hotspot").forEach((hs) => {
    const name = hs.dataset.label;
    const lbl = labels.find((l) => l.textContent.trim().toLowerCase() === name);
    if (!lbl) return;
    const on = () => lbl.classList.add("is-hot");
    const off = () => lbl.classList.remove("is-hot");
    hs.addEventListener("mouseenter", on);
    hs.addEventListener("mouseleave", off);
    hs.addEventListener("focus", on);
    hs.addEventListener("blur", off);
  });

  /* ---------- Onglets de l'éditeur ---------- */
  const tabs = $$(".editor__tabs button");
  const LANG = { php: "PHP", py: "Python", json: "JSON-LD", js: "JavaScript React" };
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      $$(".editor__code").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
      $("#editorLang").textContent = LANG[tab.dataset.tab];
    })
  );

  /* ---------- Apparitions au scroll ---------- */
  const revealIO = new IntersectionObserver(
    (ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); } }),
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* ---------- Pinboard : aperçus en direct ---------- */
  const scaleFrame = (slot) => {
    const f = slot.querySelector("iframe");
    if (f) f.style.transform = `scale(${slot.clientWidth / 1280})`;
  };
  const ro = "ResizeObserver" in window ? new ResizeObserver((ents) => ents.forEach((e) => scaleFrame(e.target))) : null;
  const loadLive = (pin) => {
    const url = pin.dataset.live;
    const slot = pin.querySelector(".frame-slot");
    if (!url || !slot || slot.dataset.loaded) return;
    slot.dataset.loaded = "1";
    slot.classList.add("is-loading");
    const f = document.createElement("iframe");
    f.src = url;
    f.title = `Aperçu de ${url}`;
    f.loading = "lazy";
    f.tabIndex = -1;
    f.setAttribute("sandbox", "allow-scripts allow-same-origin");
    f.addEventListener("load", () => slot.classList.remove("is-loading"));
    slot.appendChild(f);
    scaleFrame(slot);
    ro && ro.observe(slot);
  };
  $$(".pin").forEach((pin) => {
    ["mouseenter", "focusin"].forEach((ev) => pin.addEventListener(ev, () => loadLive(pin)));
    const btn = pin.querySelector(".pin__toggle");
    if (btn) btn.addEventListener("click", () => {
      const open = pin.classList.toggle("is-open");
      btn.textContent = open ? "Fermer" : "Aperçu";
      if (open) loadLive(pin);
    });
  });

  /* ---------- Menu actif + bouton flottant ---------- */
  const navLinks = $$(".menubar li a");
  const fab = $(".fab");
  const secIO = new IntersectionObserver(
    (ents) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
      if (fab) fab.classList.toggle("is-hidden", e.target.id === "contact" || e.target.id === "top");
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("header[id], section[id]").forEach((s) => secIO.observe(s));

  /* ---------- Formulaire (Formspree en AJAX) ---------- */
  const form = $(".tform");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector("button");
      btn.disabled = true;
      try {
        const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        if (!res.ok) {
          // Formspree refuse l'envoi en arrière-plan (captcha, domaine…) :
          // on repasse par l'envoi classique, qui ouvre sa page de confirmation.
          HTMLFormElement.prototype.submit.call(form);
          return;
        }
        form.reset();
        toast("Message envoyé. Je vous réponds très vite !");
      } catch {
        toast("Oups, l'envoi a échoué. Écrivez-moi à pierre.der-gazerian@epitech.eu", 5000);
      } finally {
        btn.disabled = false;
      }
    });
  }
})();

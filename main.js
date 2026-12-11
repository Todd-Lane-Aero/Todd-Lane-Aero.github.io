{
  // Skill tree data. Put a number from 1 to 5 in "lv" for each skill (half steps like 3.5 are fine).
  // null shows dashed bars until it's rated.
  const TREE = [
    { id: "mech", name: "Mechanical", color: "var(--mech)", about: "Designing and building physical parts", branches: [
      { id: "cad", name: "CAD", kids: [
        { id: "solidworks", name: "SolidWorks", lv: 2, used: "Designed the L1 rocket and its fins. The TVC gimbal is next." },
        { id: "onshape", name: "Onshape", lv: 4, used: "TSA Mars base and the CO2 car" },
        { id: "revit", name: "Revit", lv: 3, used: "TSA Mars base" },
        { id: "drawings", name: "Engineering drawings", lv: 4, used: "Drawings made from the L1 rocket's CAD model" },
      ] },
      { id: "fab", name: "Fabrication", kids: [
        { id: "printing", name: "3D printing", lv: 4, used: "Rocket parts on a Bambu P2S" },
        { id: "cnc", name: "CNC machining", lv: 3, used: "TSA Mars base" },
        { id: "calipers", name: "Measuring", lv: 4, used: "Measured printed rocket parts with calipers" },
      ] },
      { id: "flight", name: "Flight and aero", kids: [
        { id: "aero", name: "Aerodynamics", lv: 3, used: "Drag on the CO2 car" },
        { id: "dynamics", name: "Flight dynamics", lv: 2, used: "L1 apogee and velocity predictions before flight" },
      ] },
    ] },
    { id: "elec", name: "Electrical", color: "var(--elec)", about: "Wiring and sensing for flight computers", branches: [
      { id: "elec", name: "Electronics", kids: [
        { id: "soldering", name: "Soldering and wiring", lv: 3, used: "Wired and soldered the rocket flight computer" },
        { id: "sensors", name: "Sensors", lv: 2, used: "Altimeter and accelerometer on the flight computer" },
        { id: "arduino", name: "Arduino boards", lv: 2, used: "The rocket flight computer board" },
      ] },
    ] },
    { id: "soft", name: "Software", color: "var(--soft-c)", about: "Code and data for flights", branches: [
      { id: "code", name: "Programming", kids: [
        { id: "python", name: "Python", lv: 1, used: "Rocket flight computer code" },
        { id: "cpp", name: "Arduino C++", lv: 2, used: "TVC flight computer code: reads the tilt and steers the motor with a PID controller (in progress)" },
      ] },
      { id: "data", name: "Data analysis", kids: [
        { id: "matlab", name: "MATLAB", lv: 2, used: "Models the L1 flight and plots apogee and velocity" },
        { id: "excel", name: "Excel", lv: 3, used: "Tracks rocket data" },
      ] },
    ] },
    { id: "other", name: "Other", color: "var(--other)", about: "Working with people", branches: [
      { id: "comms", name: "Communication", kids: [
        { id: "office", name: "Word and PowerPoint", lv: 4, used: "Mars base write-up and presentation" },
        { id: "presenting", name: "Presenting", lv: 4, used: "Presented the Mars base to TSA judges" },
      ] },
      { id: "lead", name: "Leadership", kids: [
        { id: "leading", name: "Leading a crew", lv: 5, used: "Led a 5-person crew at Silver Oak Homes" },
        { id: "plans", name: "Reading plans", lv: 3, used: "Read framing and support plans at Silver Oak Homes" },
      ] },
    ] },
  ];

  const INTERESTS = [
    { icon: "i-rocket", name: "Rockets and space", text: "Artemis and the push to explore space. It's the work I want to do, and it's why I build rockets.", tags: ["TVC rocket", "L1 rocket", "TSA Mars base"] },
    { icon: "i-plane", name: "Military aircraft", text: "The engineering behind the B-2, the SR-71 and the F-22.", tags: ["Aerodynamics"] },
    { icon: "i-flag", name: "Formula 1 engineering", text: "How teams trade off downforce, drag and weight.", tags: ["CO2 dragster", "Aerodynamics"] },
    { icon: "i-bike", name: "Motorcycles", text: "Sport and cruiser bikes and how they're built.", tags: ["Machines"] },
    { icon: "i-printer", name: "3D printing", text: "Printing strong engineering filaments on my Bambu P2S.", tags: ["TVC rocket", "L1 rocket"] },
    { icon: "i-mountain", name: "Outdoors and hiking", text: "I love the outdoors and nature, and hiking is my favorite way to get out in it. Here I'm on the Grandfather Trail in the snow.", tags: ["Hiking", "Nature"], img: "assets/hiking.jpg" },
    { icon: "i-trophy", name: "Sports", text: "I played football, track and field, wrestling and golf in high school and was captain of all four.", tags: ["Leadership", "Most Decorated award"] },
    { icon: "i-dumbbell", name: "Weightlifting and fitness", text: "I'm into weightlifting and every kind of fitness competition, from strongman to Ironman. I also post fitness content on social media.", tags: ["Strongman", "Ironman", "Social media"] },
  ];

  const TOOLS = [["SW", "SolidWorks", "var(--mech)"], ["On", "Onshape", "var(--mech)"], ["Rv", "Revit", "var(--mech)"], ["ML", "MATLAB", "var(--soft-c)"], ["Py", "Python", "var(--soft-c)"], ["Ar", "Arduino", "var(--elec)"], ["3D", "Bambu P2S", "var(--mech)"], ["CNC", "CNC machining", "var(--mech)"], ["Xl", "Excel", "var(--soft-c)"], ["PP", "PowerPoint", "var(--other)"]];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = window.Motion; // Motion from motion.dev, if its CDN script loaded

  // ---------- skill tree ----------
  const initials = (n) => {
    const w = n.split(/\s+/).filter((x) => !/^(and|of)$/i.test(x));
    if (w.length > 1) return w.map((x) => x[0].toUpperCase()).join("").slice(0, 3);
    return /^[A-Z0-9]{2,3}$/.test(w[0]) ? w[0] : w[0][0].toUpperCase() + w[0].slice(1, 2).toLowerCase();
  };
  const all = TREE.flatMap((d) => d.branches.flatMap((b) => b.kids));
  const avg = (kids) => { const r = kids.map((k) => k.lv).filter((v) => typeof v === "number"); return r.length ? Math.round((r.reduce((a, b) => a + b, 0) / r.length) * 2) / 2 : null; };
  const seg = (lv) => `<span class="seg${lv == null ? " unrated" : ""}">${[1, 2, 3, 4, 5].map((n) => `<i class="${lv != null && n <= Math.ceil(lv) ? "on" : ""}"></i>`).join("")}</span>`;
  const tile = (s, color, used) => `<button class="tile" data-id="${esc(s.id)}" data-used="${esc(used)}" data-name="${esc(s.name)}" data-lv="${s.lv ?? ""}" aria-pressed="false"><span class="ico" style="background:${color}">${esc(initials(s.name))}</span><span><span class="nm">${esc(s.name)}</span><span class="lv">Lv. ${s.lv ?? "?"} ${seg(s.lv)}</span></span></button>`;
  const char = document.getElementById("char");
  const tabs = document.getElementById("tabs");
  const pane = document.getElementById("pane");
  const detail = document.getElementById("detail");
  const cards = [...document.querySelectorAll(".project[data-skills]")];

  if (char && tabs && pane) {
    const rated = all.filter((s) => typeof s.lv === "number");
    char.innerHTML = `<img class="portrait" src="assets/liftoff-crest.svg" alt="">
      <div><small>NAME</small><b>Todd Lane</b></div>
      <div><small>CLASS</small><b>Aerospace Engineer and Physicist</b></div>
      <div><small>SKILLS</small><b>${all.length}</b></div>
      <div><small>LV 4+</small><b>${rated.length ? rated.filter((s) => s.lv >= 4).length : "?"}</b></div>
      <div><small>BASE</small><b>UNG, Gainesville</b></div>
      <div><small>DISCIPLINES</small><b>${TREE.length}</b></div>
      <div><small>PROJECTS</small><b>${cards.length}</b></div>
      <div><small>QUEST</small><b>Space exploration</b></div>`;
    tabs.innerHTML = TREE.map((d, i) => `<button class="tab" role="tab" id="tab-${d.id}" aria-selected="${i === 0}" data-tab="${d.id}"><i style="background:${d.color}"></i>${esc(d.name)}</button>`).join("");
    const show = (id) => {
      const d = TREE.find((x) => x.id === id);
      const count = d.branches.reduce((n, b) => n + b.kids.length, 0);
      pane.setAttribute("aria-labelledby", "tab-" + d.id);
      pane.innerHTML = `<p>${count} ${esc(d.name.toLowerCase())} skills · ${esc(d.about)}</p><div class="trees">${d.branches.map((b) => `<div class="branch">${tile({ id: b.id, name: b.name, lv: avg(b.kids) }, d.color, b.kids.map((k) => k.used).join(". "))}<div class="kids" style="--h:${b.kids.length * 56}px">${b.kids.map((k) => tile(k, d.color, k.used)).join("")}</div></div>`).join("")}</div>`;
      tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === id)));
      if (M && !reduce) { try { M.animate(pane.querySelectorAll(".tile"), { opacity: [0, 1], y: [8, 0] }, { duration: 0.35, delay: M.stagger(0.03) }); } catch (err) {} }
    };
    show(TREE[0].id);
    tabs.addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) show(t.dataset.tab); });
    tabs.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const list = [...tabs.querySelectorAll(".tab")];
      const i = list.findIndex((t) => t.getAttribute("aria-selected") === "true");
      const next = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
      show(next.dataset.tab); next.focus();
    });
    const explain = (id, name, lv, used) => {
      detail.innerHTML = `<b>${esc(name)}</b> <span class="muted">· ${esc(lv ? `Lv. ${lv}` : "Not rated yet")}</span><br>${esc(used)}`;
      let hits = 0;
      cards.forEach((c) => { const on = c.dataset.skills.split(" ").includes(id); c.classList.toggle("lit", on); hits += on; });
      if (hits) detail.innerHTML += `<br><a class="link" href="#projects">See the ${hits} project${hits > 1 ? "s" : ""} that use it ↓</a>`;
    };
    pane.addEventListener("click", (e) => {
      const t = e.target.closest(".tile");
      if (!t) return;
      pane.querySelectorAll(".tile").forEach((x) => x.setAttribute("aria-pressed", String(x === t)));
      explain(t.dataset.id, t.dataset.name, t.dataset.lv, t.dataset.used);
    });

    // ---------- skill graph: a radial tree, Todd in the middle, skills on the outer ring ----------
    const body = char.parentElement;
    body.querySelector(".views").addEventListener("click", (e) => {
      const v = e.target.closest(".view");
      if (!v) return;
      body.dataset.view = v.dataset.view;
      body.querySelectorAll(".view").forEach((x) => x.setAttribute("aria-pressed", String(x === v)));
    });
    const graph = document.getElementById("sk-graph");
    const chips = document.getElementById("pchips");
    const R = [0, 95, 195, 290], step = (Math.PI * 2) / (all.length + TREE.length);
    const f = (n) => n.toFixed(1);
    const pt = (a, r) => [r * Math.sin(a), -r * Math.cos(a)];
    const curve = (a0, r0, a1, r1) => { const m = (r0 + r1) / 2; return "M" + [pt(a0, r0), pt(a0, m), pt(a1, m), pt(a1, r1)].map((p, i) => (i === 1 ? "C" : i ? " " : "") + f(p[0]) + "," + f(p[1])).join(""); };
    const label = (a, r, text, cls, dy = "0.32em") => { const flip = a > Math.PI; return `<text class="${cls}" transform="rotate(${f((a * 180) / Math.PI - 90)}) translate(${r},0)${flip ? " rotate(180)" : ""}" text-anchor="${flip ? "end" : "start"}" dy="${dy}">${esc(text)}</text>`; };
    const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const parent = {};
    let i = 0, links = "", dots = "";
    TREE.forEach((d) => {
      i += 0.5;
      const bas = d.branches.map((b) => {
        const kas = b.kids.map((k) => {
          const a = i++ * step, r = 3.5 + (k.lv || 1) * 1.7, [x, y] = pt(a, R[3]);
          parent[k.id] = ["d-" + d.id, "b-" + b.id];
          links += `<path class="lnk" data-id="s-${k.id}" stroke="${d.color}" d="${curve(a, R[3], a, R[3])}"/>`;
          dots += `<g class="sk" data-id="s-${k.id}" data-sk="${k.id}" tabindex="0" role="button" aria-label="${esc(k.name)}, level ${k.lv ?? "not rated"}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k.lv ? d.color : "var(--card)"}" stroke="${d.color}" stroke-width="2"/>${label(a, R[3] + r + 7, k.name, "sl")}</g>`;
          return a;
        });
        const ba = mean(kas), [x, y] = pt(ba, R[2]);
        b.kids.forEach((k, j) => (links += `<path class="lnk" data-id="s-${k.id}" stroke="${d.color}" d="${curve(ba, R[2], kas[j], R[3])}"/>`));
        dots += `<g data-id="b-${b.id}"><circle cx="${f(x)}" cy="${f(y)}" r="7" fill="${d.color}"/>${label(ba, R[2] + 10, b.name, "bl", "-0.6em")}</g>`;
        return ba;
      });
      i += 0.5;
      const da = mean(bas), [x, y] = pt(da, R[1]), vx = Math.cos(da), vy = Math.sin(da);
      d.branches.forEach((b, j) => (links += `<path class="lnk" data-id="b-${b.id}" stroke="${d.color}" d="${curve(da, R[1], bas[j], R[2])}"/>`));
      links += `<path class="lnk" data-id="d-${d.id}" stroke="${d.color}" d="${curve(da, 0, da, R[1])}"/>`;
      dots += `<g data-id="d-${d.id}"><circle cx="${f(x)}" cy="${f(y)}" r="11" fill="${d.color}"/><text class="dl" x="${f(x + vx * 20)}" y="${f(y + vy * 20)}" dy="0.32em" text-anchor="${Math.abs(vx) > 0.6 ? (vx < 0 ? "end" : "start") : "middle"}">${esc(d.name)}</text></g>`;
    });
    graph.innerHTML = links + dots + `<circle r="24" fill="var(--foreground)"/><text class="root" text-anchor="middle" dy="0.35em">Todd</text>`;
    const sc = graph.parentElement;
    sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2; // phones: start centered on Todd
    // light up a set of skill ids and the branches and disciplines they hang from
    const lightUp = (ids) => {
      const on = new Set();
      (ids || []).forEach((id) => parent[id] && on.add("s-" + id).add(parent[id][0]).add(parent[id][1]));
      graph.classList.toggle("focus", !!ids);
      graph.querySelectorAll("[data-id]").forEach((el) => el.classList.toggle("on", on.has(el.dataset.id)));
    };
    let held = null;
    const hold = (ids) => { held = ids; lightUp(ids); };
    const pickSkill = (g) => {
      const k = all.find((x) => x.id === g.dataset.sk);
      graph.querySelectorAll(".sk").forEach((x) => x.classList.toggle("sel", x === g));
      chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
      hold([k.id]);
      explain(k.id, k.name, k.lv, k.used);
    };
    graph.addEventListener("click", (e) => { const g = e.target.closest(".sk"); if (g) pickSkill(g); });
    graph.addEventListener("keydown", (e) => { const g = e.target.closest(".sk"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickSkill(g); } });
    graph.addEventListener("mouseover", (e) => { const g = e.target.closest(".sk"); if (g) lightUp([g.dataset.sk]); });
    graph.addEventListener("mouseout", (e) => { if (e.target.closest(".sk")) lightUp(held); });
    chips.insertAdjacentHTML("beforeend", cards.map((c, n) => `<button class="chip" data-n="${n}" aria-pressed="false">${esc(c.querySelector("h3").textContent)}</button>`).join(""));
    chips.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      const was = b.getAttribute("aria-pressed") === "true";
      chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b && !was)));
      graph.querySelectorAll(".sk").forEach((x) => x.classList.remove("sel"));
      if (was) { hold(null); detail.innerHTML = `<span class="muted">Pick a skill to see where it came from.</span>`; return; }
      const card = cards[b.dataset.n], used = all.filter((k) => card.dataset.skills.split(" ").includes(k.id));
      hold(used.map((k) => k.id));
      detail.innerHTML = `<b>${esc(b.textContent)}</b> <span class="muted">· ${used.length} skills</span><br>${esc(used.map((k) => k.name).join(", "))}<br><a class="link" href="${card.getAttribute("href")}">Open the project →</a>`;
    });
  }

  // ---------- skill snapshot: a small radial graph ----------
  const snap = document.getElementById("snap");
  const legend = document.getElementById("snap-legend");
  if (snap && legend) {
    const cx = 85, cy = 85;
    let out = `<circle cx="${cx}" cy="${cy}" r="9" fill="var(--foreground)"/>`;
    const n = TREE.length;
    TREE.forEach((d, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
      const hx = cx + Math.cos(a0) * 38, hy = cy + Math.sin(a0) * 38;
      out += `<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="var(--border)" stroke-width="1.5"/>`;
      const kids = d.branches.flatMap((b) => b.kids);
      kids.forEach((k, j) => {
        const a = a0 + ((j - (kids.length - 1) / 2) / Math.max(kids.length, 1)) * (Math.PI * 2 / n) * 0.9;
        const r = 64 + (j % 2) * 12;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        out += `<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k.lv ? 2.5 + k.lv : 4}" fill="${k.lv ? d.color : "var(--card)"}" stroke="${d.color}" stroke-width="1.6"><title>${esc(k.name)}</title></circle>`;
      });
      out += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6" fill="${d.color}"/>`;
    });
    snap.innerHTML = out;
    legend.innerHTML = TREE.map((d) => `<li><i style="background:${d.color}"></i><span>${esc(d.name)}</span><span>${d.branches.reduce((s, b) => s + b.kids.length, 0)}</span></li>`).join("");
  }

  // ---------- tool marquee ----------
  const tracks = document.querySelectorAll(".marquee .track");
  const toolHtml = TOOLS.map(([ab, name, c]) => `<span class="tool"><i style="background:color-mix(in srgb, ${c} 72%, #000)">${esc(ab)}</i>${esc(name)}</span>`).join("");
  tracks.forEach((t) => (t.innerHTML = toolHtml));

  // ---------- interests ----------
  const ilist = document.getElementById("int-list");
  const idetail = document.getElementById("int-detail");
  if (ilist && idetail) {
    ilist.innerHTML = INTERESTS.map((x, i) => `<button class="magic int" aria-pressed="${i === 0}" data-i="${i}"><span class="dot"><svg class="i"><use href="#${x.icon}"/></svg></span><span><b>${esc(x.name)}</b><small>${x.tags.length} connection${x.tags.length > 1 ? "s" : ""}</small></span></button>`).join("");
    const pick = (i) => {
      const x = INTERESTS[i];
      idetail.innerHTML = `<div class="label">INTEREST</div><h3>${esc(x.name)}</h3><p>${esc(x.text)}</p><div class="tags">${x.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>${x.img ? `<img class="int-img" src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy">` : ""}`;
      ilist.querySelectorAll(".int").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.i === String(i))));
      // phones: show the details right under the tapped card; wide screens: keep them in the side column
      if (stacked.matches) ilist.querySelector(`.int[data-i="${i}"]`).after(idetail);
      else if (idetail.parentElement !== home) home.append(idetail);
      if (M && !reduce) { try { M.animate([...idetail.children], { opacity: [0, 1], y: [6, 0] }, { duration: 0.3, delay: M.stagger(0.04) }); } catch (err) {} }
    };
    const home = idetail.parentElement, stacked = matchMedia("(max-width: 980px)");
    stacked.addEventListener("change", () => pick(Number(ilist.querySelector('.int[aria-pressed="true"]').dataset.i)));
    pick(0);
    ilist.addEventListener("click", (e) => { const b = e.target.closest(".int"); if (b) pick(Number(b.dataset.i)); });
  }

  // ---------- resume "see more" ----------
  document.querySelectorAll(".more-btn").forEach((b) => b.addEventListener("click", () => {
    const job = b.closest(".job");
    const open = job.classList.toggle("open");
    b.setAttribute("aria-expanded", String(open));
    b.textContent = open ? "See less" : "See more";
  }));

  // ---------- Magic UI magic-card spotlight ----------
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".magic");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });

  // ---------- orbit: tap a tool bubble to see its full name ----------
  const orbit = document.querySelector(".orbit");
  if (orbit) {
    let t;
    orbit.addEventListener("click", (e) => {
      const sat = e.target.closest(".sat");
      orbit.querySelectorAll(".sat").forEach((x) => x.classList.toggle("show", x === sat && !x.classList.contains("show")));
      orbit.classList.toggle("held", !!orbit.querySelector(".sat.show"));
      clearTimeout(t);
      t = setTimeout(() => { orbit.querySelectorAll(".sat.show").forEach((x) => x.classList.remove("show")); orbit.classList.remove("held"); }, 2500);
    });
  }

  // ---------- pause looping motion while it is off screen ----------
  if ("IntersectionObserver" in window) {
    const idle = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle("paused", !en.isIntersecting)));
    document.querySelectorAll(".orbit, .marquee").forEach((el) => idle.observe(el));
  }

  // ---------- Magic UI dock magnify ----------
  document.querySelectorAll(".dock").forEach((dock) => {
    const items = [...dock.querySelectorAll(".d")];
    dock.addEventListener("pointermove", (e) => items.forEach((it) => {
      const r = it.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      it.style.transform = `scale(${(1 + Math.max(0, 1 - d / 120) * 0.38).toFixed(3)})`;
    }));
    dock.addEventListener("pointerleave", () => items.forEach((it) => (it.style.transform = "")));
  });

  // ---------- Magic UI number ticker ----------
  const tick = (el) => {
    const to = Number(el.dataset.count);
    if (reduce) { el.textContent = to; return; }
    if (M) { try { M.animate(0, to, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = Math.round(v)) }); return; } catch (err) {} }
    const t0 = performance.now();
    const step = (now) => { const p = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  // ---------- Magic UI blur fade, with Motion when it loaded ----------
  const reveals = [...document.querySelectorAll(".reveal")];
  const counters = [...document.querySelectorAll("[data-count]")];
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
    counters.forEach(tick);
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.dataset.count) tick(el);
      else {
        const sibs = [...el.parentElement.children].filter((x) => x.classList.contains("reveal"));
        el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * 60}ms`;
        el.classList.add("in");
      }
      io.unobserve(el);
    }), { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
    counters.forEach((el) => io.observe(el));
  }

  // ---------- scroll progress (Motion scroll() when available) ----------
  const bar = document.getElementById("progress");
  if (bar) {
    let done = false;
    if (M && M.scroll && !reduce) { try { M.scroll(M.animate(bar, { scaleX: [0, 1] }, { ease: "linear" })); done = true; } catch (err) {} }
    if (!done) {
      const upd = () => { const h = document.documentElement; bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; };
      addEventListener("scroll", upd, { passive: true }); upd();
    }
  }

  // ---------- nav: active section with a sliding pill ----------
  const nav = document.getElementById("nav");
  const pill = document.getElementById("pill");
  const links = nav ? [...nav.querySelectorAll("a")] : [];
  const movePill = (a) => { if (!pill || !a) return; pill.style.width = `${a.offsetWidth}px`; pill.style.transform = `translateX(${a.offsetLeft}px)`; };
  const sections = links.map((a) => a.getAttribute("href")).filter((h) => h.startsWith("#")).map((h) => document.querySelector(h)).filter(Boolean);
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const a = links.find((l) => l.getAttribute("href") === "#" + en.target.id);
    links.forEach((l) => l.classList.toggle("on", l === a));
    movePill(a);
  }), { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));
  if (sections.length) { movePill(links[0]); links[0].classList.add("on"); }

  const menu = document.getElementById("menu");
  if (menu && nav) {
    menu.addEventListener("click", () => { const open = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); } });
  }
}

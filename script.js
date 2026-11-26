/* ============================================================
   Anshuj Rawat — Portfolio interactions
   Vanilla JS. No dependencies.
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  /* ---------- Accent switcher (persisted) ---------- */
  const accents = ["fire", "ember", "gold", "magma"];
  function setAccent(name) {
    if (!accents.includes(name)) return;
    document.documentElement.dataset.accent = name;
    localStorage.setItem("anshuj-accent", name);
    $$(".swatch").forEach((s) => s.classList.toggle("active", s.dataset.accent === name));
  }
  const savedAccent = localStorage.getItem("anshuj-accent");
  setAccent(accents.includes(savedAccent) ? savedAccent : "fire");
  $$(".swatch").forEach((s) => s.addEventListener("click", () => {
    setAccent(s.dataset.accent);
    toast(`Accent changed to ${s.dataset.accent}`);
  }));

  /* ---------- Year, clock (IST), scroll progress, nav state ---------- */
  $("#year").textContent = new Date().getFullYear();
  function tickClock() {
    $("#clock").textContent = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true
    }).format(new Date());
  }
  tickClock();
  setInterval(tickClock, 30000);

  const sections = $$("main section[id]");
  const navLinks = $$("#navLinks a");
  const progress = $("#progress");
  const toTop = $("#toTop");
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", window.scrollY > 500);
    let active = "home";
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= 170) active = s.id; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + active));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Cursor spotlight ---------- */
  if (finePointer && !reduceMotion) {
    const cursor = $("#cursor");
    let raf = 0, cx = 0, cy = 0;
    window.addEventListener("pointermove", (e) => {
      cx = e.clientX; cy = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        cursor.style.left = cx + "px";
        cursor.style.top = cy + "px";
        raf = 0;
      });
    }, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = $("#menuBtn");
  const navMenu = $("#navLinks");
  function closeMenu() { navMenu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  navMenu.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("click", (e) => { if (!e.target.closest("header")) closeMenu(); });

  /* ---------- Typewriter ---------- */
  const roles = ["AI / ML Engineer", "Full-Stack Developer", "Data Scientist", "Problem Solver"];
  const typed = $("#typed");
  if (typed && !reduceMotion) {
    let role = 0, char = 0, deleting = false;
    (function type() {
      const current = roles[role];
      typed.textContent = current.slice(0, char);
      if (!deleting && char < current.length) { char++; setTimeout(type, 75); }
      else if (!deleting) { deleting = true; setTimeout(type, 1700); }
      else if (char > 0) { char--; setTimeout(type, 40); }
      else { deleting = false; role = (role + 1) % roles.length; setTimeout(type, 350); }
    })();
  }

  /* ---------- Reveal on scroll, skill bars, counters ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        $$(".skill-bar i", entry.target).forEach((bar) => { bar.style.width = bar.dataset.width + "%"; });
        $$(".count", entry.target).forEach(countUp);
        obs.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: "0px 0px -40px" });
    reveals.forEach((el) => io.observe(el));
    $$(".skill-bar").forEach((bar) => io.observe(bar.closest(".skill-card")));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
    $$(".skill-bar i").forEach((bar) => { bar.style.width = bar.dataset.width + "%"; });
    $$(".count").forEach((el) => { el.textContent = el.dataset.count; });
  }

  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (reduceMotion) { el.textContent = target.toFixed(decimals); return; }
    const start = performance.now(), duration = 1400;
    (function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .16;
        const y = (e.clientY - r.top - r.height / 2) * .22;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- 3D tilt on project cards ---------- */
  if (finePointer && !reduceMotion) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - .5) * -6;
        const ry = ((e.clientX - r.left) / r.width - .5) * 6;
        card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- Skill filters ---------- */
  $$("[data-skill-filter]").forEach((btn) => btn.addEventListener("click", () => {
    const filter = btn.dataset.skillFilter;
    $$("[data-skill-filter]").forEach((b) => b.classList.toggle("active", b === btn));
    $$(".skill-card").forEach((card) => {
      const show = filter === "all" || card.dataset.category === filter;
      card.hidden = !show;
      if (show) $$(".skill-bar i", card).forEach((bar) => { bar.style.width = bar.dataset.width + "%"; });
    });
  }));

  /* ---------- Project data & case studies ---------- */
  const projects = {
    satellite: {
      tag: "Case study · 2026 · Machine Learning",
      title: "Satellite Image Classifier & Deforestation Detection",
      summary: "A deep-learning pipeline that reads Sentinel-2 satellite imagery, classifies land cover, and spots where forests disappeared between 2018 and 2023.",
      stats: [["98.5%", "EuroSAT accuracy"], ["500+", "image tiles processed"], ["177", "deforestation patches"]],
      points: [
        "Built a PyTorch pipeline around a pre-trained ResNet50 CNN for 10-class land-cover classification, reaching 98.5% accuracy on EuroSAT.",
        "Processed 500+ temporal Sentinel-2 tiles covering 250+ km² through Google Earth Engine.",
        "Applied lighting and colour correction that improved feature-extraction accuracy by 12%.",
        "Automated the 2018 vs 2023 comparison and generated geospatial visualisations of detected change."
      ],
      tags: ["Python", "PyTorch", "ResNet50", "Google Earth Engine", "CNN", "GIS"],
      outcome: "A repeatable way to flag forest loss from satellite data, with visual output ready for analysis and reporting.",
      links: [{ label: "Explore GitHub", href: "https://github.com/AnshujRawat" }]
    },
    tree: {
      tag: "Case study · 2026 · Web & Data Visualisation",
      title: "Smart Tree Plantation Prediction System",
      summary: "An interactive dashboard for India that turns population and forest-cover data into a practical, state-wise plantation priority map.",
      stats: [["3 / person", "plantation benchmark"], ["28", "states mapped"], ["4", "live insight types"]],
      points: [
        "Designed a React + TypeScript dashboard with Leaflet maps and GeoJSON boundaries for state-wise exploration.",
        "Implemented a population-based model calculating existing trees, required trees, deficit and plantation priority.",
        "Added charts, filters, automated insights and downloadable reports for data-driven decisions.",
        "Focused on clear visual hierarchy so non-technical users can read the map quickly."
      ],
      tags: ["React", "TypeScript", "Leaflet", "GeoJSON", "Data Visualisation"],
      outcome: "A tool that helps identify where plantation effort matters most instead of guessing.",
      links: [
        { label: "Tree-O-Vision repo", href: "https://github.com/AnshujRawat/Tree-O-Vision" },
        { label: "More projects", href: "https://github.com/AnshujRawat?tab=repositories" }
      ]
    },
    salary: {
      tag: "Case study · 2025 · ML Deployment",
      title: "Salary Prediction Web App",
      summary: "A machine-learning model served through a friendly Streamlit interface for real-time salary prediction.",
      stats: [["85%", "model accuracy"], ["5,000+", "records"], ["12+", "input features"]],
      points: [
        "Trained and evaluated a Scikit-learn regression model on 5,000+ records.",
        "Built an end-to-end pipeline covering preprocessing, feature selection, training and evaluation.",
        "Reduced feature dimensionality by 25% while keeping predictive quality.",
        "Deployed the app on Streamlit Cloud for interactive, real-time predictions."
      ],
      tags: ["Python", "Scikit-learn", "Streamlit", "Pandas", "Model Deployment"],
      outcome: "A live app that turns a trained model into something anyone can use without touching code.",
      links: [{ label: "View live apps", href: "https://github.com/AnshujRawat?tab=repositories" }]
    }
  };

  const modal = $("#modal");
  let lastFocused = null;
  function openModal(id) {
    const p = projects[id];
    if (!p) return;
    lastFocused = document.activeElement;
    $("#modalTag").textContent = p.tag;
    $("#modalTitle").textContent = p.title;
    $("#modalSummary").textContent = p.summary;
    $("#modalStats").innerHTML = p.stats.map(([v, l]) => `<div class="modal-stat"><b>${v}</b><small>${l}</small></div>`).join("");
    $("#modalPoints").innerHTML = p.points.map((txt) => `<li>${txt}</li>`).join("");
    $("#modalTags").innerHTML = p.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    $("#modalOutcome").textContent = p.outcome;
    $("#modalActions").innerHTML = p.links.map((l) => `<a class="btn btn-ghost" href="${l.href}" target="_blank" rel="noopener noreferrer">${l.label} <svg class="icon"><use href="#i-external"/></svg></a>`).join("");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#modalClose").focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }
  $$(".project-card").forEach((card) => {
    card.addEventListener("click", () => openModal(card.dataset.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(card.dataset.id); }
    });
  });
  $("#modalClose").addEventListener("click", closeModal);
  $("[data-close]").addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") {
      const focusables = $$("button, a[href]", $(".modal-panel"));
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Project filters + search ---------- */
  let activeProjectFilter = "all";
  function filterProjects() {
    const q = $("#projectSearch").value.trim().toLowerCase();
    let visible = 0;
    $$(".project-card").forEach((card) => {
      const categoryOk = activeProjectFilter === "all" || card.dataset.category === activeProjectFilter;
      const text = card.textContent.toLowerCase();
      const searchOk = !q || text.includes(q);
      const show = categoryOk && searchOk;
      card.hidden = !show;
      if (show) visible++;
    });
    $("#projectEmpty").hidden = visible > 0;
  }
  $$("[data-project-filter]").forEach((btn) => btn.addEventListener("click", () => {
    activeProjectFilter = btn.dataset.projectFilter;
    $$("[data-project-filter]").forEach((b) => b.classList.toggle("active", b === btn));
    filterProjects();
  }));
  $("#projectSearch").addEventListener("input", filterProjects);

  /* ---------- Copy to clipboard ---------- */
  $$("[data-copy]").forEach((btn) => btn.addEventListener("click", async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      toast("Copied to clipboard: " + value);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = value; temp.style.position = "fixed"; temp.style.opacity = "0";
      document.body.appendChild(temp); temp.select(); document.execCommand("copy"); temp.remove();
      toast("Copied to clipboard: " + value);
    }
  }));

  /* ---------- Contact form → prefilled email ---------- */
  $("#messageForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#msgName").value.trim();
    const email = $("#msgEmail").value.trim();
    const message = $("#msgText").value.trim();
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:anshujrawat@gmail.com?subject=${subject}&body=${body}`;
    toast("Opening your email app...");
  });

  /* ---------- Interactive terminal ---------- */
  const termBody = $("#terminalBody");
  const termInput = $("#terminalInput");
  const history = [];
  let historyIndex = 0;

  function termLine(text, cls = "") {
    const div = document.createElement("div");
    div.className = "term-line";
    const span = document.createElement("span");
    if (cls) span.className = cls;
    span.textContent = text;
    div.appendChild(span);
    termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }

  const commands = {
    help: () => {
      termLine("Available commands:", "term-head");
      [
        "about       · who I am and what I do",
        "skills      · my technical toolkit",
        "projects    · list of featured work",
        "experience  · internships and journey",
        "education   · academic background",
        "contact     · how to reach me",
        "open <id>   · open a case study (satellite / tree / salary)",
        "theme <accent> · fire | ember | gold | magma",
        "resume      · download my resume",
        "github      · open my GitHub profile",
        "banner      · ascii art",
        "whoami      · quick intro",
        "date        · current date & time",
        "clear       · clear the terminal"
      ].forEach((l) => termLine("  " + l));
      termLine("Tip: use ↑ / ↓ for history and Tab to autocomplete.", "term-ok");
    },
    about: () => {
      termLine("Anshuj Rawat — MCA student at Christ University, aspiring software engineer.", "term-head");
      termLine("I build ML pipelines, geospatial dashboards and responsive web apps.");
      termLine("Based in New Delhi, India. Focused on AI + web, shipped end to end.");
    },
    skills: () => {
      termLine("Toolkit:", "term-head");
      termLine("  Languages : Python, Java, C++, JavaScript, TypeScript, SQL");
      termLine("  AI / ML   : PyTorch, Scikit-learn, CNNs, ResNet50, feature engineering");
      termLine("  Web       : React, Next.js, Tailwind CSS, Node.js, REST APIs, WordPress");
      termLine("  Data      : Pandas, NumPy, GIS, Google Earth Engine, Leaflet, GeoJSON");
      termLine("  GenAI     : GPT, Claude, Gemini, Llama · prompt engineering, RAG basics");
    },
    projects: () => {
      termLine("Featured work:", "term-head");
      termLine("  [satellite] Satellite Image Classifier & Deforestation Detection — 98.5% accuracy");
      termLine("  [tree]      Smart Tree Plantation Prediction System — React + Leaflet");
      termLine("  [salary]    Salary Prediction Web App — deployed on Streamlit Cloud");
      termLine("Run 'open satellite' (or tree / salary) for the full case study.", "term-ok");
    },
    experience: () => {
      termLine("Experience:", "term-head");
      termLine("  Website Developer Intern · Maneesh Media LLP · May–Jun 2026");
      termLine("  8+ pages shipped, 15+ bugs fixed, page load time down 30%.");
    },
    education: () => {
      termLine("Education:", "term-head");
      termLine("  MCA · Christ (Deemed to be University), Delhi NCR · 2025–2027");
      termLine("  BCA · St. Xavier's College, Jaipur · 71.87% · 2021–2024");
      termLine("  CBSE XII (2021) & X (2019) · St. Anselm's, Ajmer");
    },
    contact: () => {
      termLine("Let's talk:", "term-head");
      termLine("  Email    : anshujrawat@gmail.com");
      termLine("  Phone    : +91 9950262914");
      termLine("  GitHub   : github.com/AnshujRawat");
      termLine("  LinkedIn : linkedin.com/in/anshujrawat");
      termLine("Or use the contact form below the terminal.", "term-ok");
    },
    whoami: () => termLine("anshuj — builder of things that think and things that click."),
    date: () => termLine(new Date().toString()),
    banner: () => {
      [
        "    _    ____   __  __  __ _  _   _ ",
        "   / \\  |  _ \\  \\ \\/ / |  \\/ || | | |",
        "  / _ \\ | |_) |  \\  /  | |\\  /|| |_| |",
        " / ___ \\|  __/   /  \\  | | \\/ ||  _  |",
        "/_/   \\_\\_|     /_/\\_\\ |_|  \\_||_| |_|"
      ].forEach((l) => termLine(l, "term-head"));
    },
    resume: () => { window.open("assets/Anshuj_Rawat_Resume.pdf", "_blank"); termLine("Opening resume…", "term-ok"); },
    github: () => { window.open("https://github.com/AnshujRawat", "_blank", "noopener"); termLine("Opening GitHub…", "term-ok"); }
  };

  function runCommand(raw) {
    const input = raw.trim();
    if (!input) return;
    termLine("anshuj@portfolio ~ % " + input, "term-user");
    history.push(input); historyIndex = history.length;
    const [cmd, ...args] = input.split(/\s+/);
    const command = cmd.toLowerCase();

    if (command === "clear") { termBody.innerHTML = ""; return; }
    if (command === "theme") {
      const choice = (args[0] || "").toLowerCase();
      if (accents.includes(choice)) { setAccent(choice); termLine("Accent set to " + choice, "term-ok"); }
      else termLine("Usage: theme <fire|ember|gold|magma>", "term-warn");
      return;
    }
    if (command === "open") {
      const id = (args[0] || "").toLowerCase();
      if (projects[id]) { termLine("Opening case study: " + projects[id].title, "term-ok"); openModal(id); }
      else termLine("Unknown project. Try: satellite, tree, salary", "term-warn");
      return;
    }
    if (command === "email" || command === "mail") { window.location.href = "mailto:anshujrawat@gmail.com"; termLine("Opening email…", "term-ok"); return; }
    if (commands[command]) { commands[command](); return; }
    termLine(`command not found: ${command}. Type 'help' for a list.`, "term-warn");
  }

  $("#terminalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    runCommand(termInput.value);
    termInput.value = "";
  });
  termInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIndex > 0) termInput.value = history[--historyIndex] || "";
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex < history.length - 1) termInput.value = history[++historyIndex] || "";
      else { historyIndex = history.length; termInput.value = ""; }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const partial = termInput.value.trim().toLowerCase();
      const match = [...Object.keys(commands), "open", "clear"].find((c) => c.startsWith(partial) && partial);
      if (match) termInput.value = match + " ";
    }
  });
  $$(".term-btn").forEach((btn) => btn.addEventListener("click", () => {
    runCommand(btn.dataset.cmd);
    termInput.focus();
  }));
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing && modal.hidden) { e.preventDefault(); termInput.focus(); $("#terminal-section").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
  });
})();

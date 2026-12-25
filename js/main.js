(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Create elements with textContent only, so JSON text is never run as HTML.
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false || v === "") continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    el.append(...kids.flat().filter(Boolean));
    return el;
  }
  const safe = (u) => (u && !/^\s*(javascript|data|vbscript):/i.test(u) ? u : "");
  const list = (a) => (Array.isArray(a) ? a.filter(Boolean) : []);
  const link = (label, url, cls) => {
    if (!safe(url)) return null;
    const ext = /^https?:/i.test(url);
    return h("a", { href: url, class: cls, target: ext && "_blank", rel: ext && "noopener" }, label);
  };
  const chips = (a) => list(a).length && h("ul", { class: "chips" }, list(a).map((x) => h("li", {}, x)));
  const section = (id, title, ...kids) =>
    h("section", { id }, h("div", { class: "wrap reveal" }, h("h2", {}, title), ...kids));
  const fields = (obj, pairs) =>
    pairs.flatMap(([key, label]) => {
      const v = obj[key];
      if (!v || (Array.isArray(v) && !v.length)) return [];
      return [h("h3", {}, label), Array.isArray(v) ? chips(v) : h("p", {}, v)];
    });

  /* Theme */
  const store = {
    get() { try { return localStorage.getItem("theme"); } catch { return null; } },
    set(v) { try { localStorage.setItem("theme", v); } catch { /* storage blocked */ } }
  };
  const setTheme = (t) => (document.documentElement.dataset.theme = t);
  setTheme(store.get() || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    store.set(next);
  });

  /* Sections */
  function hero(d) {
    const { identity: me, contact: c = {} } = d;
    const initials = me.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2);
    const role = h("span", {}, me.role);
    if (!reduced) {
      let i = 0;
      role.className = "caret";
      role.textContent = "";
      const type = () => {
        role.textContent = me.role.slice(0, ++i);
        if (i < me.role.length) setTimeout(type, 90);
      };
      setTimeout(type, 300);
    }
    return h("section", { id: "home", class: "hero" }, h("div", { class: "wrap hero-in" },
      me.photo
        ? h("img", { class: "avatar", src: me.photo, alt: "Photo of " + me.name })
        : h("div", { class: "avatar", "aria-hidden": "true" }, initials),
      h("div", {},
        me.availability && h("span", { class: "badge" }, me.availability),
        h("h1", {}, me.name),
        h("p", { class: "role", "aria-label": me.role }, role),
        h("p", {}, me.valueProposition || ""),
        me.location && h("p", {}, me.location),
        h("div", { class: "row" },
          list(d.projects).length ? link("View Projects", "#projects", "btn primary") : link("Contact Me", "#contact", "btn primary"),
          me.resume && h("a", { class: "btn", href: safe(me.resume), download: true }, "Download Résumé")),
        h("div", { class: "row" },
          link("GitHub", c.github, "social"),
          link("LinkedIn", c.linkedin, "social"),
          c.email && link("Email", "mailto:" + c.email, "social")))));
  }

  function openCase(p) {
    const m = $("#modal");
    m.replaceChildren(
      h("button", { class: "btn", onclick: () => m.close() }, "Close"),
      h("h2", { id: "modalTitle" }, p.title),
      ...fields(p, [["problem", "Problem"], ["solution", "Solution"], ["stack", "Stack"], ["evaluation", "Evaluation"], ["contribution", "My contribution"], ["limitations", "Limitations"]]));
    m.showModal();
  }
  $("#modal").addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...e.currentTarget.querySelectorAll("a[href],button")];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function projects(d) {
    const all = list(d.projects);
    if (!all.length) return null;
    let domain = "All", query = "";
    const grid = h("div", { class: "grid" });
    const status = h("p", { class: "muted", "aria-live": "polite" });
    const draw = () => {
      const shown = all.filter((p) =>
        (domain === "All" || p.domain === domain) &&
        [p.title, p.problem, p.solution, ...list(p.stack), ...list(p.keywords)].join(" ").toLowerCase().includes(query));
      grid.replaceChildren(...shown.map((p) => h("article", { class: "card" },
        p.image && h("img", { src: p.image, alt: "Screenshot of " + p.title, loading: "lazy" }),
        h("h3", {}, p.title),
        p.domain && h("span", { class: "tag" }, p.domain),
        p.problem && h("p", {}, h("strong", {}, "Problem: "), p.problem),
        p.solution && h("p", {}, h("strong", {}, "Solution: "), p.solution),
        chips(p.stack),
        h("div", { class: "row" },
          link("Live Demo", p.demo, "btn primary"),
          link("GitHub", p.github, "btn"),
          h("button", { class: "btn", onclick: () => openCase(p) }, "View Case Study")))));
      status.textContent = shown.length ? "" : "No projects match.";
    };
    const names = ["All", ...new Set(all.map((p) => p.domain).filter(Boolean))];
    const bar = h("div", { class: "filters" }, names.map((n) =>
      h("button", { class: "btn", "aria-pressed": String(n === domain), onclick: (e) => {
        domain = n;
        [...bar.children].forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
        draw();
      } }, n)));
    const search = h("input", { type: "search", placeholder: "Search by title, stack or keyword", "aria-label": "Search projects",
      oninput: (e) => { query = e.target.value.trim().toLowerCase(); draw(); } });
    draw();
    return section("projects", "Featured Projects", bar, search, status, grid);
  }

  const about = (d) => list(d.about).length && section("about", "About Me", list(d.about).map((t) => h("p", {}, t)));

  const skills = (d) => list(d.skills).length && section("skills", "Technical Skills",
    h("div", { class: "grid" }, list(d.skills).map((s) => h("div", { class: "card" }, h("h3", {}, s.category), chips(s.items)))));

  function capstone(d) {
    const c = d.capstone;
    if (!c || !c.title) return null;
    return section("capstone", "Flagship Capstone", h("div", { class: "card" },
      h("h3", {}, c.title),
      c.tagline && h("p", { class: "muted" }, c.tagline),
      c.image && h("img", { src: c.image, alt: "Screenshot of " + c.title, loading: "lazy" }),
      ...fields(c, [["problem", "Problem"], ["users", "Target users"], ["features", "Key features"], ["architecture", "Architecture"], ["stack", "Stack"], ["deployment", "Deployment"], ["evaluation", "Evaluation"], ["contribution", "My contribution"], ["limitations", "Limitations"]]),
      h("div", { class: "row" }, link("Live Product", c.demo, "btn primary"), link("GitHub", c.github, "btn"), link("Demo Video", c.video, "btn"))));
  }

  function training(d) {
    const t = d.training;
    if (!t || !list(t.stages).length) return null;
    return section("training", "Training Journey",
      h("p", { class: "muted" }, t.summary || ""),
      h("ol", { class: "timeline" }, list(t.stages).map((s) => h("li", {}, h("h3", {}, s.title), h("p", {}, s.detail || "")))));
  }

  const education = (d) => list(d.education).length && section("education", "Education",
    h("div", { class: "grid" }, list(d.education).map((e) => h("div", { class: "card" },
      h("h3", {}, e.degree), h("p", {}, e.institution),
      h("p", { class: "muted" }, [e.year, e.score].filter(Boolean).join(" · "))))));

  function credentials(d) {
    const certs = list(d.certifications), wins = list(d.achievements);
    if (!certs.length && !wins.length) return null;
    return section("certifications", wins.length ? "Certifications and Achievements" : "Certifications",
      h("div", { class: "grid" },
        certs.map((c) => h("div", { class: "card" }, h("h3", {}, c.name), h("p", {}, c.issuer || ""),
          h("p", { class: "muted" }, c.date || ""), link("View credential", c.url))),
        wins.map((a) => h("div", { class: "card" }, h("h3", {}, a.title), h("p", {}, a.detail || ""), link("View", a.url)))));
  }

  const blog = (d) => list(d.blog).length && section("blog", "Blog",
    h("div", { class: "grid" }, list(d.blog).map((b) => h("article", { class: "card" },
      h("h3", {}, b.title), h("p", {}, b.summary || ""), link("Read", b.url)))));

  function contact(d) {
    const c = d.contact || {};
    const msg = h("p", { role: "status" });
    const field = (id, label, type) => [h("label", { for: id }, label),
      type === "textarea" ? h("textarea", { id, name: id, rows: "5", required: true })
        : h("input", { id, name: id, type, required: true })];
    const form = h("form", { novalidate: true },
      field("name", "Your name", "text"), field("email", "Your email", "email"), field("message", "Message", "textarea"),
      h("button", { class: "btn primary", type: "submit" }, "Send message"), msg);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const bad = [...data.values()].some((v) => !v.trim()) || !form.elements.email.validity.valid;
      if (bad) { msg.textContent = "Please enter your name, a valid email and a message."; return; }
      if (c.formspree) {
        try {
          const r = await fetch(c.formspree, { method: "POST", body: data, headers: { Accept: "application/json" } });
          if (!r.ok) throw new Error(r.status);
          msg.textContent = "Thank you. Your message was sent.";
          form.reset();
        } catch { msg.textContent = "Sending failed. Please email " + c.email + " instead."; }
      } else {
        const body = `${data.get("message")}\n\nFrom: ${data.get("name")} (${data.get("email")})`;
        location.href = `mailto:${c.email}?subject=${encodeURIComponent("Portfolio enquiry")}&body=${encodeURIComponent(body)}`;
        msg.textContent = "Your email app should open with the message ready. Press send there.";
      }
    });
    return section("contact", "Contact", h("p", {}, "Email me at ", link(c.email, "mailto:" + c.email)), c.email && form);
  }

  async function repos(d, before) {
    const g = d.githubRepos;
    if (!g || !g.username) return;
    try {
      const r = await fetch(`https://api.github.com/users/${encodeURIComponent(g.username)}/repos?sort=pushed&per_page=30`);
      if (!r.ok) return;
      const skip = list(g.exclude).map((x) => x.toLowerCase());
      const items = (await r.json()).filter((x) => !x.fork && !skip.includes(x.name.toLowerCase())).slice(0, g.count || 6);
      if (!items.length) return;
      const s = section("repos", "Latest on GitHub", h("div", { class: "grid" }, items.map((x) => h("article", { class: "card" },
        h("h3", {}, link(x.name, x.html_url)),
        h("p", {}, x.description || ""),
        h("p", { class: "muted" }, [x.language, "★ " + x.stargazers_count].filter(Boolean).join(" · "))))));
      before.before(s);
      reveal(s);
    } catch { /* hide the section silently */ }
  }

  /* Scroll effects */
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }));
  function reveal(root) {
    if (reduced) return;
    root.querySelectorAll(".reveal").forEach((el) => { el.classList.add("reveal"); seen.observe(el); });
  }

  function nav(d) {
    $("#logo").textContent = d.identity.logo || d.identity.name;
    const links = $("#navLinks");
    [["home", "Home"], ["about", "About"], ["skills", "Skills"], ["projects", "Projects"], ["capstone", "Capstone"], ["contact", "Contact"]]
      .filter(([id]) => document.getElementById(id))
      .forEach(([id, label]) => links.append(h("a", { href: "#" + id }, label)));
    if (d.identity.resume) links.append(h("a", { class: "btn primary", href: safe(d.identity.resume), download: true }, "Download Résumé"));
    const menu = $("#menuBtn");
    const toggle = (open) => { links.classList.toggle("open", open); menu.setAttribute("aria-expanded", String(open)); };
    menu.addEventListener("click", () => toggle(!links.classList.contains("open")));
    links.addEventListener("click", (e) => e.target.closest("a") && toggle(false));
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      const a = links.querySelector(`a[href="#${e.target.id}"]`);
      if (!e.isIntersecting || !a) return;
      links.querySelectorAll("a").forEach((x) => x.classList.toggle("active", x === a));
    }), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main section").forEach((s) => spy.observe(s));
  }

  function footer(d) {
    const c = d.contact || {};
    $("#footer").append(h("div", { class: "wrap" },
      h("p", {}, `© ${new Date().getFullYear()} ${d.identity.name}`),
      h("div", { class: "row" }, link("GitHub", c.github), link("LinkedIn", c.linkedin), c.email && link("Email", "mailto:" + c.email)),
      d.lastUpdated && h("p", {}, "Last updated: " + d.lastUpdated)));
  }

  const top = $("#toTop");
  addEventListener("scroll", () => (top.hidden = scrollY < 500), { passive: true });
  top.addEventListener("click", () => scrollTo({ top: 0 }));

  fetch("data/portfolio.json")
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      const main = $("#main");
      main.append(...[hero, projects, about, skills, capstone, training, education, credentials, blog, contact]
        .map((f) => f(d)).filter(Boolean));
      nav(d);
      footer(d);
      reveal(main);
      repos(d, $("#contact"));
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    })
    .catch((err) => {
      console.error(err);
      $("#main").append(h("p", { class: "wrap error", role: "alert" },
        "Sorry, the portfolio content could not be loaded. Please refresh. If you are running it locally, use a local server."));
    });
})();

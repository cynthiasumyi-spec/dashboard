(function () {
  const AREAS = [
    {
      id: "current",
      title: "現行主線與 ASO",
      copy: "時間表、硬牆；商店頁、命名、關鍵字、文案、截圖文案等。",
      color: "#E25B45",
      icon: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>'
    },
    {
      id: "reports",
      title: "報告",
      copy: "定位、Premium、定價、市場、競品、App Store Brief。",
      color: "#F39357",
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>'
    },
    {
      id: "tasks",
      title: "任務與行事",
      copy: "團隊任務追蹤、行動日曆。",
      color: "#FAC172",
      icon: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'
    },
    {
      id: "community",
      title: "社群",
      copy: "社交媒體、社群日曆。",
      color: "#80D5C8",
      icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
    },
    {
      id: "other",
      title: "其他",
      copy: "封存、網站、狀態說明。",
      color: "#A8DC65",
      icon: '<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>'
    }
  ];

  const views = {
    login: document.getElementById("view-login"),
    gate: document.getElementById("view-gate"),
    home: document.getElementById("view-home"),
    area: document.getElementById("view-area")
  };

  let client = null;
  let session = null;
  let allowed = false;
  let state = null;
  let starting = false;

  function supabaseClient() {
    if (client) return client;
    const cfg = window.WorkspaceConfig;
    client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storage: window.localStorage
      }
    });
    return client;
  }

  function show(name) {
    Object.keys(views).forEach((key) => {
      const el = views[key];
      if (!el) return;
      const on = key === name;
      el.hidden = !on;
      el.setAttribute("aria-hidden", on ? "false" : "true");
    });
    const shell = document.querySelector("#view-" + name + " .shell");
    if (shell) {
      shell.classList.toggle("is-inner", name === "area");
    }
    WorkspaceClock.start(document.getElementById("app"));
  }

  function parseRoute() {
    const raw = (location.hash || "#/").replace(/^#/, "") || "/";
    const parts = raw.split("/").filter(Boolean);
    if (parts.length === 0) return { name: "home" };
    if (parts[0] === "page" && parts[1]) return { name: "page", id: parts[1] };
    const area = AREAS.find((a) => a.id === parts[0]);
    if (area) return { name: "area", area, pageId: parts[1] || null };
    return { name: "home" };
  }

  function communityIsViewOnly() {
    const until = window.WorkspaceConfig.communityViewOnlyUntil;
    const now = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Hong_Kong",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
    return now < until;
  }

  function formatWow(pct) {
    if (pct == null || pct === "") return "";
    const n = Number(pct);
    if (Number.isNaN(n)) return "";
    const abs = Math.abs(n);
    const num = Number.isInteger(abs) ? String(abs) : String(abs);
    if (n > 0) return "比上週多 " + num + "%";
    if (n < 0) return "比上週少 " + num + "%";
    return "與上週相同";
  }

  function setText(sel, value) {
    document.querySelectorAll(sel).forEach((el) => {
      el.textContent = value == null ? "" : String(value);
    });
  }

  function renderHome(data) {
    const home = data && data.home ? data.home : null;
    const summary = home && home.summary_text ? home.summary_text : "";
    setText("#home-summary", summary);

    const regions = (home && home.first_downloads_regions) || [];
    const total = home && home.first_downloads_total != null ? home.first_downloads_total : null;
    WorkspaceCharts.renderRing(document.getElementById("first-ring"), regions, total);
    setText("#first-window", home && home.first_downloads_period_label ? home.first_downloads_period_label : "");
    const legend = document.getElementById("first-legend");
    legend.innerHTML = "";
    regions.forEach((r) => {
      const li = document.createElement("li");
      const sw = document.createElement("i");
      sw.className = "swatch";
      sw.style.background = WorkspaceCharts.regionStyle(r.code).color;
      const count = document.createElement("span");
      count.className = "count";
      count.textContent = r.count != null ? String(r.count) : "";
      li.appendChild(sw);
      li.appendChild(document.createTextNode(r.label || r.code || ""));
      li.appendChild(count);
      legend.appendChild(li);
    });
    setText("#first-wow", home && home.first_downloads_wow_pct != null ? formatWow(home.first_downloads_wow_pct) : "");

    const activeNum = document.getElementById("active-num");
    if (home && home.active_users != null) {
      activeNum.textContent = String(home.active_users);
      activeNum.classList.toggle("is-zero", Number(home.active_users) === 0);
    } else {
      activeNum.textContent = "";
      activeNum.classList.remove("is-zero");
    }
    setText("#active-window", home && home.active_users_window ? home.active_users_window : "");
    setText("#active-unknown", home && home.active_users_unknown_label ? home.active_users_unknown_label : "");
    setText("#active-note", home && home.active_users_note ? home.active_users_note : "");

    const paidNum = document.getElementById("paid-num");
    if (home && home.paid_users != null) {
      paidNum.textContent = String(home.paid_users);
      paidNum.classList.toggle("is-zero", Number(home.paid_users) === 0);
    } else {
      paidNum.textContent = "";
      paidNum.classList.remove("is-zero");
    }
    setText("#paid-window", home && home.paid_users_window ? home.paid_users_window : "");
    setText("#paid-note", home && home.paid_users_note ? home.paid_users_note : "");

    setText("#top-window", home && home.top_regions_window ? home.top_regions_window : "");
    setText("#top-note", home && home.top_regions_note ? home.top_regions_note : "");
    const bars = document.getElementById("top-bars");
    bars.innerHTML = "";
    const top = (home && home.top_regions) || [];
    const max = top.reduce((m, r) => Math.max(m, Number(r.count) || 0), 0);
    top.forEach((r) => {
      const row = document.createElement("div");
      row.className = "bar-row";
      const width = max > 0 ? ((Number(r.count) / max) * 100).toFixed(2) + "%" : "0%";
      row.innerHTML =
        '<div class="bar-label"></div><div class="bar-track"><div class="bar-fill"></div></div><div class="bar-val"></div>';
      row.querySelector(".bar-label").textContent = r.label || r.code || "";
      row.querySelector(".bar-fill").style.width = width;
      row.querySelector(".bar-val").textContent = r.count != null ? String(r.count) : "";
      bars.appendChild(row);
    });

    setText("#trend-window", home && home.trend_window ? home.trend_window : "");
    const trend = {
      weeks: (home && home.trend_weeks) || [],
      series: (home && home.trend_series) || []
    };
    WorkspaceCharts.renderTrend(document.getElementById("trend-chart"), trend);
    WorkspaceCharts.renderTrendLegend(document.getElementById("trend-legend"), trend.series);

    renderHomeTodos((data && data.todos) || []);
  }

  function renderHomeTodos(todos) {
    const open = todos.filter((t) => !t.is_done);
    const doneCount = todos.filter((t) => t.is_done).length;
    const status = document.getElementById("todo-status");
    const list = document.getElementById("todo-list");
    const more = document.getElementById("todo-more");
    list.innerHTML = "";
    if (open.length === 0) {
      status.textContent = "目前沒有未完成事項";
    } else {
      status.textContent = "未完成 " + open.length + " 項";
      open.forEach((t) => list.appendChild(todoRow(t, false)));
    }
    more.textContent = doneCount > 0 ? "已完成 " + doneCount + " 項。" : "";
  }

  function todoRow(todo, showDoneStyle) {
    const row = document.createElement("div");
    row.className = "todo" + (todo.is_done ? "" : " is-open");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "check";
    box.checked = !!todo.is_done;
    box.setAttribute("aria-label", todo.title || "待辦");
    box.addEventListener("change", () => tickTodo(todo.id, box.checked, box));
    const title = document.createElement("span");
    title.className = "todo-title";
    title.textContent = todo.title || "";
    row.appendChild(box);
    row.appendChild(title);
    if (showDoneStyle && todo.is_done) box.classList.add("is-done");
    return row;
  }

  function areaPages(areaId) {
    return ((state && state.pages) || []).filter((p) => p.area === areaId);
  }

  function renderArea(route) {
    const area = route.area;
    const title = document.getElementById("area-title");
    const card = document.getElementById("area-card");
    title.textContent = area.title;
    card.innerHTML = "";
    const kicker = document.createElement("div");
    kicker.className = "area-kicker";
    kicker.textContent = area.title;
    card.appendChild(kicker);

    if (area.id === "community" && communityIsViewOnly()) {
      const note = document.createElement("p");
      note.className = "note";
      note.textContent = "這一區目前只供查看。";
      card.appendChild(note);
    }

    if (area.id === "tasks") {
      const h = document.createElement("h2");
      h.textContent = "個人待辦";
      card.appendChild(h);
      const list = document.createElement("div");
      list.className = "todo-list";
      const todos = (state && state.todos) || [];
      if (todos.length === 0) {
        const p = document.createElement("p");
        p.className = "note";
        p.textContent = "目前沒有待辦。";
        card.appendChild(p);
      } else {
        todos.forEach((t) => list.appendChild(todoRow(t, true)));
        card.appendChild(list);
      }
    }

    if (route.pageId) {
      const page = ((state && state.pages) || []).find((p) => p.id === route.pageId);
      if (!page) {
        const p = document.createElement("p");
        p.className = "note";
        p.textContent = "這一頁還沒有內容。";
        card.appendChild(p);
        return;
      }
      const h = document.createElement("h2");
      h.textContent = page.title || "";
      card.appendChild(h);
      if (page.link_url) {
        const a = document.createElement("a");
        a.className = "ext-link";
        a.href = page.link_url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = page.link_url;
        card.appendChild(a);
      }
      if (page.body_text) {
        const body = document.createElement("div");
        body.className = "page-body";
        body.textContent = page.body_text;
        card.appendChild(body);
      }
      const decisions = ((state && state.decisions) || []).filter((d) => d.page_id === page.id);
      if (decisions.length) {
        const box = document.createElement("div");
        box.className = "decision-list";
        decisions.forEach((d) => {
          const row = document.createElement("div");
          row.className = "decision";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "check";
          cb.checked = !!d.is_ticked;
          cb.setAttribute("aria-label", d.prompt || "需要回饋的決定");
          const canTick = area.id !== "community" || !communityIsViewOnly();
          if (!canTick) cb.disabled = true;
          else cb.addEventListener("change", () => tickDecision(d.id, cb.checked, cb));
          const t = document.createElement("span");
          t.className = "decision-title";
          t.textContent = d.prompt || "";
          row.appendChild(cb);
          row.appendChild(t);
          box.appendChild(row);
        });
        card.appendChild(box);
      } else if (!page.body_text && !page.link_url) {
        const p = document.createElement("p");
        p.className = "note";
        p.textContent = "這一頁還沒有內容。";
        card.appendChild(p);
      }
      return;
    }

    const pages = areaPages(area.id).filter((p) => !p.parent_id);
    const list = document.createElement("div");
    list.className = "page-list";
    if (pages.length === 0 && area.id !== "tasks") {
      const p = document.createElement("p");
      p.className = "note";
      p.textContent = "這一區還沒有內容。";
      card.appendChild(p);
      return;
    }
    pages.forEach((p) => {
      if (p.link_url && !p.has_body) {
        const a = document.createElement("a");
        a.className = "ext-link";
        a.href = p.link_url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = p.title || p.link_url;
        list.appendChild(a);
      } else {
        const a = document.createElement("a");
        a.href = "#/" + area.id + "/" + p.id;
        a.textContent = p.title || "";
        list.appendChild(a);
      }
    });
    if (pages.length) card.appendChild(list);
  }

  async function tickTodo(id, isDone, box) {
    try {
      const { error } = await supabaseClient().rpc("workspace_set_todo_tick", {
        p_todo_id: id,
        p_is_done: isDone
      });
      if (error) throw error;
      const todo = ((state && state.todos) || []).find((t) => t.id === id);
      if (todo) todo.is_done = isDone;
      const route = parseRoute();
      if (route.name === "home") renderHomeTodos((state && state.todos) || []);
    } catch (err) {
      box.checked = !isDone;
    }
  }

  async function tickDecision(id, isTicked, box) {
    try {
      const { error } = await supabaseClient().rpc("workspace_set_decision_tick", {
        p_decision_id: id,
        p_is_ticked: isTicked
      });
      if (error) throw error;
      const item = ((state && state.decisions) || []).find((d) => d.id === id);
      if (item) item.is_ticked = isTicked;
    } catch (err) {
      box.checked = !isTicked;
    }
  }

  async function loadState() {
    const { data, error } = await supabaseClient().rpc("workspace_get_state");
    if (error) {
      const code = error.code || "";
      const msg = (error.message || "").toLowerCase();
      if (code === "42501" || msg.includes("not allowed") || msg.includes("not_allowed")) {
        return { allowed: false, state: null };
      }
      throw error;
    }
    if (data && data.allowed === false) return { allowed: false, state: null };
    return { allowed: true, state: data || { home: null, todos: [], pages: [], decisions: [] } };
  }

  async function enterWorkspace() {
    try {
      const result = await loadState();
      allowed = result.allowed;
      state = result.state;
      if (!allowed) {
        show("gate");
        return;
      }
      const route = parseRoute();
      if (route.name === "area" || route.name === "page") {
        if (route.name === "page") {
          /* fall through if hash is #/page/id — resolve area from the page record */
          const page = ((state && state.pages) || []).find((p) => p.id === route.id);
          const area = page ? AREAS.find((a) => a.id === page.area) : null;
          if (area) {
            renderArea({ name: "area", area, pageId: page.id });
            show("area");
            return;
          }
        } else {
          renderArea(route);
          show("area");
          return;
        }
      }
      renderHome(state);
      show("home");
    } catch (err) {
      allowed = false;
      state = null;
      show("gate");
    }
  }

  async function onLogin(event) {
    event.preventDefault();
    const form = event.target;
    const username = form.elements.username.value.trim();
    const password = form.elements.password.value;
    const errorEl = document.getElementById("login-error");
    const submit = form.querySelector(".login-submit");
    errorEl.textContent = "";
    if (!username || !password) {
      errorEl.textContent = "請填寫使用者名稱和密碼。";
      return;
    }
    submit.disabled = true;
    submit.textContent = "正在登入…";
    try {
      const { error } = await supabaseClient().auth.signInWithPassword({
        email: username,
        password
      });
      if (error) {
        errorEl.textContent = "無法登入。請核對使用者名稱和密碼。";
        return;
      }
      const { data } = await supabaseClient().auth.getSession();
      session = data.session || null;
      if (!session) {
        errorEl.textContent = "無法登入。請核對使用者名稱和密碼。";
        return;
      }
      await enterWorkspace();
    } catch (err) {
      errorEl.textContent = "無法登入。請核對使用者名稱和密碼。";
    } finally {
      submit.disabled = false;
      submit.textContent = "登入";
    }
  }

  async function onSignOut() {
    await supabaseClient().auth.signOut({ scope: "local" });
    session = null;
    allowed = false;
    state = null;
    document.getElementById("login-form").reset();
    document.getElementById("login-error").textContent = "";
    show("login");
  }

  function onHash() {
    if (!session || !allowed) return;
    const route = parseRoute();
    if (route.name === "area") {
      renderArea(route);
      show("area");
    } else if (route.name === "page") {
      enterWorkspace();
    } else {
      renderHome(state);
      show("home");
    }
  }

  async function start() {
    if (starting) return;
    starting = true;
    document.getElementById("login-form").addEventListener("submit", onLogin);
    document.querySelectorAll("[data-sign-out]").forEach((btn) => {
      btn.addEventListener("click", onSignOut);
    });
    window.addEventListener("hashchange", onHash);

    const cfg = window.WorkspaceConfig || {};
    if (!cfg.supabaseUrl || !cfg.supabasePublishableKey) {
      show("login");
      return;
    }

    const { data } = await supabaseClient().auth.getSession();
    session = data.session || null;
    supabaseClient().auth.onAuthStateChange((_event, next) => {
      session = next;
    });

    if (!session) {
      show("login");
      return;
    }
    await enterWorkspace();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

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

  const ICON_COLORS = ["#E25B45", "#F39357", "#FAC172", "#80D5C8", "#A8DC65"];

  /* Feather-style 24 viewBox stroke-2 paths. The ten 現行主線與 ASO icons match the approved preview exactly. */
  const PAGE_ICONS = {
    "859bd55c-258b-5e30-898a-4dabfb3f50df": '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    "df8629f9-fc7f-5f53-bdf9-dcb712d9b9d1": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    "165c107b-795c-5d2e-992f-1993571db52f": '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    "aa837ce6-dfd8-598a-849e-5fe92f08f8d2": '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    "1f795587-e30f-5525-894e-a4c0f4ce6253": '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
    "c0442b58-5d80-5032-bcc6-e1bb60155213": '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    "be957f27-46f1-5424-b47d-49541fc481e6": '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    "041414e2-d99a-53d3-a4bd-4627f6095c6b": '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    "7206428c-a032-591f-91a8-6b576072f1f3": '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
    "180e4fff-5a05-5eef-9ceb-47995103f934": '<line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/>',
    "d7c424bf-adb9-5e0b-83c1-a7a894b177a6": '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    "c359556a-d12c-567b-b80b-f447c15549d9": '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    "c364c4ed-6340-5885-9305-1a8379c10f17": '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    "7acd60af-47ff-5c18-ad35-cd1576a6a664": '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    "89ad7f83-0d06-51ac-b7e4-5edd949cfc94": '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    "99009f75-730c-557b-b234-0227e39e91b7": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>',
    "41ed326c-c9b4-5f1b-a3e3-f8722099a49b": '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    "54e42ea1-3457-591e-8132-86d9c08fe2cd": '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    "f3e3d44e-2aa2-56c8-8c38-fa291bc94a41": '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    "950217fc-65ad-5ebb-a4c8-463605401a96": '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    "4c7c1694-adc8-5d26-ac0a-21fdef83fd89": '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/>',
    "656179cf-a3cd-54d0-8ec2-5b7b86513c6a": '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    "2487d11b-f286-5557-894d-d86bb321a2b6": '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    "03e98d35-ee41-55ec-b13d-ff16f91fe5aa": '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    "d6cb2fac-a879-55ea-8b66-5d25a250b48c": '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    "8fa267fb-efbd-5e52-be0b-01ee904aef94": '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    "2e54e694-70b0-57a0-b012-af1607655de5": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    "de95db41-c068-5f57-9f27-5374f97e10b6": '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    "31f97e6a-ab3a-534c-96cf-00f36cf3375e": '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    "1a8da55a-33ea-589f-9ae3-fc8360d5b4ac": '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    "d13d35d3-2ce1-520a-9ae1-da82bacd2f5c": '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>',
    "1182f0ba-40bd-53da-8a99-4d5395ba6536": '<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>',
    "f448c876-de2b-571c-be87-b1fed910dbbf": '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    "b5b521cf-75a9-57ca-a827-e74d2b1163a8": '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    "c32addcf-a6df-5332-96d1-70d3e45c130f": '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    "8f7966d5-da71-513b-9096-001960c35fe3": '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    "28df1338-67f5-5f7a-af65-0afdbe357b2f": '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>',
    "edbb2b96-c8c0-5a34-9c78-7f00635edfcd": '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    "13a0350d-9c76-55a1-84b5-e6b2eae7f9f8": '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    "baa2a270-ce70-51cd-a021-558466cbd110": '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    "af9928a2-cc54-5b93-9412-643425551249": '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
    "dbb93f21-1a21-5406-8d79-2bde862971ca": '<polyline points="20 6 9 17 4 12"/>'
  };

  const FALLBACK_ICON = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>';

  const NOTION_TEAM_PAGE_ID = "2487d11b-f286-5557-894d-d86bb321a2b6";
  const NOTION_PERSONAL_PAGE_ID = "d6cb2fac-a879-55ea-8b66-5d25a250b48c";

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
  let openPersonalNoteId = null;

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
    if (name !== "area") {
      setNativeBriefingMode(false);
      /* Drop the calendar mount so body:has(.acc) does not restyle other views. */
      const card = document.getElementById("area-card");
      if (card) card.innerHTML = "";
    }
    const shell = document.querySelector("#view-" + name + " .shell");
    if (shell) {
      shell.classList.toggle("is-inner", name === "area");
    }
    if (name === "area" && isNativeBriefingMode()) {
      requestAnimationFrame(syncAllNativeBriefingScales);
    }
    if (name === "home") syncPersonalNote();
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

  /* Preview snapshot. Not written to workspace.home_weeks.
     訂閱量 counts subscriptions that have not been cancelled.
     The 2026-12-12 yearly Apple free trial had auto-renew turned off
     and expired on 2026-12-19, so the fallback volume is 0.
     Paid users still come only from paid_users. */
  const SUBSCRIPTION_PREVIEW = { volume: 0 };

  function previewNote(value) {
    const text = value == null ? "" : String(value).trim();
    if (!text) return "";
    if (text.indexOf("內部誤買") !== -1) return "";
    if (text.indexOf("包括免費試用") !== -1) return "";
    return text;
  }

  function renderSubscriptionLine(home) {
    const line = document.getElementById("sub-line");
    const num = document.getElementById("sub-num");
    if (!line || !num) return;
    if (!home) {
      line.hidden = true;
      num.textContent = "";
      setText("#sub-note", "");
      return;
    }
    const fromRow = home.subscription_volume != null && home.subscription_volume !== "";
    const volume = fromRow ? home.subscription_volume : SUBSCRIPTION_PREVIEW.volume;
    num.textContent = String(volume);
    line.hidden = false;
    setText("#sub-note", previewNote(home.subscription_note));
  }

  function renderHome(data) {
    setNativeBriefingMode(false);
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
    setText("#paid-note", home ? previewNote(home.paid_users_note) : "");
    renderSubscriptionLine(home);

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
    if (openPersonalNoteId && !todos.some((t) => t.id === openPersonalNoteId)) {
      openPersonalNoteId = null;
    }
    syncPersonalNote();
  }

  function todoById(id) {
    if (!id || !state || !Array.isArray(state.todos)) return null;
    return state.todos.find((t) => t.id === id) || null;
  }

  function fillTodoDetail(panel, todo) {
    if (!panel) return;
    panel.replaceChildren();
    if (!todo) {
      panel.hidden = true;
      return;
    }
    const title = document.createElement("p");
    title.className = "todo-detail-title";
    title.textContent = todo.title || "";
    panel.appendChild(title);
    if (todo.note) {
      const note = document.createElement("p");
      note.className = "todo-detail-note";
      note.textContent = String(todo.note);
      panel.appendChild(note);
    }
    const actions = document.createElement("div");
    actions.className = "todo-detail-actions";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "todo-detail-close";
    close.textContent = "關閉";
    close.addEventListener("click", closePersonalNote);
    actions.appendChild(close);
    const homeOn = document.getElementById("view-home") && !document.getElementById("view-home").hidden;
    const homeRow = homeOn
      ? document.querySelector("#todo-list .todo[data-id='" + String(todo.id).replace(/'/g, "") + "']")
      : null;
    if (homeRow) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "todo-detail-edit";
      edit.textContent = "改標題";
      edit.addEventListener("click", function () {
        beginEditTodo(homeRow, todo);
      });
      actions.appendChild(edit);
    }
    panel.appendChild(actions);
    panel.hidden = false;
  }

  function syncPersonalNote() {
    const todo = todoById(openPersonalNoteId);
    if (openPersonalNoteId && !todo) openPersonalNoteId = null;
    document.querySelectorAll("#todo-list .todo").forEach((row) => {
      const on = !!openPersonalNoteId && row.getAttribute("data-id") === String(openPersonalNoteId);
      row.classList.toggle("is-selected", on);
      const btn = row.querySelector("button.todo-title");
      if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
    });
    document.querySelectorAll("#view-area .nl-panel[data-nl-kind='personal'] .nl-row").forEach((row) => {
      const on = !!openPersonalNoteId && row.getAttribute("data-id") === String(openPersonalNoteId);
      row.classList.toggle("is-selected", on);
      const btn = row.querySelector(".nl-open");
      if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
    });
    fillTodoDetail(document.getElementById("todo-detail"), todo);
    const listDetail = document.querySelector("#view-area .nl-panel[data-nl-kind='personal'] .todo-detail");
    fillTodoDetail(listDetail, todo);
    placePersonalListDetail(listDetail);
  }

  function placePersonalListDetail(detail) {
    if (!detail || detail.hidden) return;
    const panel = detail.closest(".nl-panel");
    const row = panel && panel.querySelector(".nl-row.is-selected");
    if (row) row.after(detail);
  }

  function openPersonalNote(todo) {
    if (!todo) return;
    openPersonalNoteId = todo.id;
    syncPersonalNote();
  }

  function closePersonalNote() {
    openPersonalNoteId = null;
    syncPersonalNote();
  }

  let detachTodoConfirm = function () {};
  let todoConfirmButton = null;
  let todoRemoveArmedAt = 0;

  function todoRemoveIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M4.5 4.5l7 7M11.5 4.5l-7 7");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.5");
    path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path);
    return svg;
  }

  function disarmTodoConfirm() {
    detachTodoConfirm();
    const button = todoConfirmButton;
    todoConfirmButton = null;
    todoRemoveArmedAt = 0;
    if (!button || !button.isConnected || button.dataset.confirm !== "1") return;
    const label = button.getAttribute("data-title") || "待辦";
    button.dataset.confirm = "";
    button.classList.remove("is-confirm");
    button.disabled = false;
    button.textContent = "";
    button.setAttribute("aria-label", "刪除「" + label + "」");
    button.appendChild(todoRemoveIcon());
  }

  function todoRow(todo, showDoneStyle) {
    const row = document.createElement("div");
    const selected = openPersonalNoteId === todo.id;
    row.className = "todo" + (todo.is_done ? "" : " is-open") + (selected ? " is-selected" : "");
    row.setAttribute("data-id", todo.id == null ? "" : String(todo.id));
    const label = todo.title || "待辦";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "check";
    box.checked = !!todo.is_done;
    box.setAttribute("aria-label", label);
    box.addEventListener("change", () => tickTodo(todo.id, box.checked, box));
    const title = document.createElement("button");
    title.type = "button";
    title.className = "todo-title";
    title.textContent = todo.title || "";
    title.setAttribute("aria-expanded", selected ? "true" : "false");
    title.setAttribute("aria-label", "打開「" + label + "」");
    title.addEventListener("mousedown", function (event) {
      if (document.querySelector("#todo-list .todo-title-input")) event.preventDefault();
    });
    title.addEventListener("click", function () {
      const editing = document.querySelector("#todo-list .todo-title-input");
      if (editing) {
        pendingEditId = String(todo.id);
        editing.blur();
        return;
      }
      if (openPersonalNoteId === todo.id) closePersonalNote();
      else openPersonalNote(todo);
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "todo-remove";
    remove.setAttribute("data-title", label);
    remove.setAttribute("aria-label", "刪除「" + label + "」");
    remove.appendChild(todoRemoveIcon());
    remove.addEventListener("mousedown", function (event) { event.preventDefault(); });
    remove.addEventListener("click", function () { onTodoRemove(remove, row, todo); });
    row.appendChild(box);
    row.appendChild(title);
    row.appendChild(remove);
    if (showDoneStyle && todo.is_done) box.classList.add("is-done");
    return row;
  }

  function onTodoRemove(button, row, todo) {
    if (button.dataset.busy === "1") return;
    if (button.dataset.confirm !== "1") {
      disarmTodoConfirm();
      button.dataset.confirm = "1";
      button.classList.add("is-confirm");
      button.textContent = "刪除";
      button.setAttribute("aria-label", "再按一次刪除「" + (todo.title || "待辦") + "」");
      todoConfirmButton = button;
      todoRemoveArmedAt = Date.now();
      function onDoc(event) {
        if (row.contains(event.target)) return;
        disarmTodoConfirm();
      }
      function onKey(event) {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        disarmTodoConfirm();
      }
      document.addEventListener("click", onDoc, true);
      document.addEventListener("keydown", onKey, true);
      detachTodoConfirm = function () {
        document.removeEventListener("click", onDoc, true);
        document.removeEventListener("keydown", onKey, true);
        detachTodoConfirm = function () {};
      };
      return;
    }
    if (Date.now() - todoRemoveArmedAt < 450) return;
    button.dataset.busy = "1";
    button.disabled = true;
    detachTodoConfirm();
    todoConfirmButton = null;
    removeTodo(todo.id).then(function () {
      setTodoError("");
      paintTodos();
    }).catch(function (err) {
      button.dataset.busy = "";
      button.disabled = false;
      setTodoError(todoErrorMessage(err, "delete"));
    });
  }

  function todoTitle(raw) {
    const title = String(raw == null ? "" : raw).trim();
    if (!title) return { error: "請寫下待辦。" };
    if (title.length > 200) return { error: "待辦請在 200 字以內。" };
    return { title: title };
  }

  function setTodoError(message) {
    const el = document.getElementById("todo-form-error");
    if (el) el.textContent = message || "";
  }

  function previewTodos() {
    return !!(window.WorkspacePreview && window.WorkspacePreview.enabled);
  }

  function todoList() {
    if (!state) state = { home: null, todos: [], pages: [], decisions: [] };
    if (!Array.isArray(state.todos)) state.todos = [];
    return state.todos;
  }

  function nextTodoSort(todos) {
    return todos.reduce(function (max, todo) {
      return Math.max(max, Number(todo.sort_order) || 0);
    }, 0) + 10;
  }

  function todoErrorMessage(err, action) {
    const code = err && err.code ? String(err.code) : "";
    const msg = ((err && (err.message || err.details)) || "").toLowerCase();
    if (code === "22023" || msg.indexOf("invalid_title") !== -1) {
      return "請寫下待辦，並保持在 200 字以內。";
    }
    if (code === "42501" || msg.indexOf("not_allowed") !== -1 || msg.indexOf("not allowed") !== -1) {
      return "這個帳號目前不能改待辦。";
    }
    return action === "delete" ? "無法刪除，請再試一次。" : "無法儲存，請再試一次。";
  }

  let pendingEditId = null;

  function paintTodos() {
    detachTodoConfirm();
    todoConfirmButton = null;
    renderHomeTodos(todoList());
    repaintPersonalNotion();
    if (!pendingEditId) return;
    const id = pendingEditId;
    pendingEditId = null;
    const item = todoList().find(function (todo) { return String(todo.id) === id; });
    let next = null;
    document.querySelectorAll("#todo-list .todo").forEach(function (el) {
      if (el.getAttribute("data-id") === id) next = el;
    });
    if (next && item) beginEditTodo(next, item);
  }

  function beginEditTodo(row, todo) {
    if (!row || row.classList.contains("is-editing")) return;
    disarmTodoConfirm();
    row.classList.add("is-editing");
    const box = row.querySelector(".check");
    if (box) box.disabled = true;
    const title = row.querySelector(".todo-title");
    if (!title) return;
    const input = document.createElement("input");
    input.type = "text";
    input.className = "todo-title-input";
    input.maxLength = 200;
    input.value = todo.title || "";
    input.setAttribute("aria-label", "待辦標題");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("enterkeyhint", "done");
    title.replaceWith(input);
    input.focus();
    const end = input.value.length;
    input.setSelectionRange(end, end);
    let settled = false;
    function finish(commit) {
      if (settled) return;
      const parsed = todoTitle(input.value);
      const blank = !String(input.value || "").trim();
      if (parsed.error) {
        if (!commit || blank || pendingEditId) {
          if (pendingEditId && !blank && commit) setTodoError("");
          settled = true;
          if (!pendingEditId) setTodoError("");
          paintTodos();
          return;
        }
        setTodoError(parsed.error);
        input.focus();
        return;
      }
      if (!commit || parsed.title === (todo.title || "")) {
        settled = true;
        setTodoError("");
        paintTodos();
        return;
      }
      settled = true;
      input.disabled = true;
      updateTodoTitle(todo.id, parsed.title).then(function () {
        setTodoError("");
        paintTodos();
      }).catch(function (err) {
        pendingEditId = null;
        settled = false;
        input.disabled = false;
        setTodoError(todoErrorMessage(err, "save"));
        input.focus();
      });
    }
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        finish(false);
      } else if (event.key === "Enter") {
        event.preventDefault();
        finish(true);
      }
    });
    input.addEventListener("blur", function () {
      finish(true);
    });
  }

  function bindTodoEditor() {
    const form = document.getElementById("todo-add");
    if (!form || form.dataset.bound === "1") return;
    form.dataset.bound = "1";
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const input = document.getElementById("todo-add-title");
      const parsed = todoTitle(input ? input.value : "");
      if (!input || !String(input.value || "").trim()) {
        setTodoError("請寫下待辦。");
        if (input) input.focus();
        return;
      }
      if (parsed.error) {
        setTodoError(parsed.error);
        input.focus();
        return;
      }
      setTodoError("");
      input.disabled = true;
      createTodo(parsed.title).then(function () {
        input.disabled = false;
        input.value = "";
        paintTodos();
        input.focus();
      }).catch(function (err) {
        input.disabled = false;
        setTodoError(todoErrorMessage(err, "save"));
        input.focus();
      });
    });
  }

  async function createTodo(title) {
    const todos = todoList();
    if (previewTodos()) {
      const row = {
        id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
        title: title,
        sort_order: nextTodoSort(todos),
        is_done: false
      };
      todos.push(row);
      return row;
    }
    const { data, error } = await supabaseClient().rpc("workspace_create_todo", {
      p_title: title
    });
    if (error) throw error;
    if (!data || data.ok !== true || !data.id) throw new Error("save_failed");
    todos.push({
      id: data.id,
      title: data.title || title,
      sort_order: data.sort_order,
      is_done: false
    });
    return data;
  }

  async function updateTodoTitle(id, title) {
    const todos = todoList();
    const todo = todos.find(function (item) { return String(item.id) === String(id); });
    if (previewTodos()) {
      if (todo) todo.title = title;
      return { ok: true, id: id, title: title };
    }
    const { data, error } = await supabaseClient().rpc("workspace_update_todo_title", {
      p_todo_id: id,
      p_title: title
    });
    if (error) throw error;
    if (!data || data.ok !== true) throw new Error("save_failed");
    if (todo) todo.title = data.title || title;
    return data;
  }

  async function removeTodo(id) {
    const todos = todoList();
    if (!previewTodos()) {
      const { data, error } = await supabaseClient().rpc("workspace_delete_todo", {
        p_todo_id: id
      });
      if (error) throw error;
      if (!data || data.ok !== true) throw new Error("save_failed");
    }
    state.todos = todos.filter(function (item) { return String(item.id) !== String(id); });
  }

  function areaPages(areaId) {
    return ((state && state.pages) || []).filter((p) => p.area === areaId);
  }

  function sortPages(pages) {
    return pages.slice().sort(function (a, b) {
      return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0);
    });
  }

  function childPages(parentId) {
    return sortPages(((state && state.pages) || []).filter((p) => p.parent_id === parentId));
  }

  function pageIntro(pageId) {
    const map = window.WorkspacePageIntros || {};
    return map[pageId] || "";
  }

  function openDecisionCount(pageId) {
    return ((state && state.decisions) || []).filter((d) => {
      return d.page_id === pageId && !d.is_ticked && !d.used_at;
    }).length;
  }


  /* Area phone directory overlay (live inject). Portrait only via CSS.
     Classes are area-dir-*; does not use briefing-dir-* or is-briefing-reflow. */
  let areaDirBound = false;

  function isAreaPortrait() {
    return window.innerWidth <= 700 && window.innerHeight >= window.innerWidth;
  }

  function areaView() {
    return document.getElementById("view-area");
  }

  function setAreaDirOpen(on) {
    const view = areaView();
    if (!view) return;
    view.classList.toggle("is-area-dir-open", !!on);
    const toggle = view.querySelector(".area-dir-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", on ? "true" : "false");
  }

  function closeAreaDir() {
    setAreaDirOpen(false);
  }

  function toggleAreaDir() {
    const view = areaView();
    if (!view) return;
    setAreaDirOpen(!view.classList.contains("is-area-dir-open"));
  }

  function ensureAreaDirHead(nav) {
    if (!nav || nav.querySelector(".area-dir-head")) return;
    const head = document.createElement("div");
    head.className = "area-dir-head";
    const label = document.createElement("p");
    label.className = "area-dir-label";
    label.textContent = "目錄";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "area-dir-close";
    close.textContent = "關閉";
    close.addEventListener("click", closeAreaDir);
    head.appendChild(label);
    head.appendChild(close);
    nav.insertBefore(head, nav.firstChild);
  }

  function ensureAreaDirChrome() {
    const view = areaView();
    if (!view) return;
    const header = view.querySelector(".header");
    const nav = document.getElementById("area-nav");
    if (header && !header.querySelector(".area-dir-toggle")) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "area-dir-toggle";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-controls", "area-nav");
      toggle.textContent = "目錄";
      toggle.addEventListener("click", function (event) {
        event.preventDefault();
        toggleAreaDir();
      });
      header.appendChild(toggle);
    }
    if (!view.querySelector(":scope > .area-dir-backdrop")) {
      const backdrop = document.createElement("div");
      backdrop.className = "area-dir-backdrop";
      backdrop.addEventListener("click", closeAreaDir);
      view.insertBefore(backdrop, view.firstChild);
    }
    if (nav) ensureAreaDirHead(nav);
    if (!areaDirBound) {
      areaDirBound = true;
      window.addEventListener("resize", function () {
        if (!isAreaPortrait()) closeAreaDir();
      });
      window.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeAreaDir();
      });
      if (nav) {
        nav.addEventListener("click", function (event) {
          const link = event.target && event.target.closest ? event.target.closest("a") : null;
          if (link) closeAreaDir();
        });
      }
    }
  }

  function renderAreaNav(currentArea) {
    const nav = document.getElementById("area-nav");
    nav.innerHTML = "";
    const home = document.createElement("a");
    home.className = "area-nav-home";
    home.href = "#/";
    home.textContent = "主頁";
    nav.appendChild(home);
    AREAS.forEach((a) => {
      const link = document.createElement("a");
      link.href = "#/" + a.id;
      link.textContent = a.title;
      if (a.id === currentArea.id) link.classList.add("is-current");
      nav.appendChild(link);
    });
    ensureAreaDirChrome();
  }

  function renderPageCard(area, page, colorIndex) {
    const a = document.createElement("a");
    a.className = "page-card";
    a.href = "#/" + area.id + "/" + page.id;

    const icon = document.createElement("span");
    icon.className = "page-card-icon";
    icon.style.background = ICON_COLORS[colorIndex % ICON_COLORS.length];
    icon.setAttribute("aria-hidden", "true");
    const paths = PAGE_ICONS[page.id] || FALLBACK_ICON;
    icon.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      paths +
      "</svg>";
    a.appendChild(icon);

    const title = document.createElement("span");
    title.className = "page-card-title";
    title.textContent = page.title || "";
    a.appendChild(title);

    const intro = pageIntro(page.id);
    if (intro) {
      const line = document.createElement("span");
      line.className = "page-card-intro";
      line.textContent = intro;
      a.appendChild(line);
    }

    const open = openDecisionCount(page.id);
    if (open > 0) {
      const meta = document.createElement("span");
      meta.className = "page-card-meta";
      meta.textContent = "需要你回饋 " + open + " 項";
      a.appendChild(meta);
    }

    const n = childPages(page.id).length;
    if (n > 0) {
      const kids = document.createElement("span");
      kids.className = "page-card-children";
      kids.textContent = "內有 " + n + " 頁";
      a.appendChild(kids);
    }
    return a;
  }

  function renderPageCardGrid(area, pages) {
    const grid = document.createElement("div");
    grid.className = "page-cards";
    pages.forEach((page, i) => {
      grid.appendChild(renderPageCard(area, page, i));
    });
    return grid;
  }

  function appendCommunityNote(card) {
    if (!communityIsViewOnly()) return;
    const note = document.createElement("p");
    note.className = "note";
    note.textContent = "這一區目前只供查看。";
    card.appendChild(note);
  }


  function briefingSlideHtml(slide) {
    if (!slide) return "";
    const html = slide.html || slide.markup;
    return typeof html === "string" ? html : "";
  }

  function sanitizeBriefingStyle(value) {
    if (!value) return "";
    const parts = String(value).split(";");
    const kept = [];
    const okName = /^(background|background-color|width|height|margin|margin-top|margin-bottom|margin-left|margin-right|text-align)$/i;
    const okValue = /^(#([0-9a-f]{3}|[0-9a-f]{6})|var\(--[a-z0-9-]+\)|[0-9]+(\.[0-9]+)?(%|px)?|0|left|right|center|justify|auto)(\s+var\(--[a-z0-9-]+\))?$/i;
    parts.forEach((part) => {
      const cut = part.split(":");
      if (cut.length < 2) return;
      const name = cut[0].trim();
      const val = cut.slice(1).join(":").trim();
      if (!okName.test(name)) return;
      const tokens = val.split(/\s+/).filter(Boolean);
      if (!tokens.length) return;
      if (tokens.every((tok) => okValue.test(tok) || /^var\(--[a-z0-9-]+\)$/i.test(tok))) {
        kept.push(name + ": " + val);
      }
    });
    return kept.join("; ");
  }

  function sanitizeBriefingHref(value) {
    if (!value) return "";
    const href = String(value).trim();
    if (href.charAt(0) === "#") return href;
    if (/^https:\/\//i.test(href)) return href;
    return "";
  }

  function sanitizeBriefingDataLabel(value) {
    if (!value) return "";
    const text = String(value);
    if (text.length > 120) return "";
    if (text.indexOf("<") !== -1 || text.indexOf(">") !== -1) return "";
    return text;
  }

  function sanitizeBriefingHtml(raw) {
    if (!raw) return "";
    const allowed = {
      SECTION: 1, HEADER: 1, FOOTER: 1, DIV: 1, SPAN: 1, P: 1,
      H1: 1, H2: 1, H3: 1, H4: 1, STRONG: 1, EM: 1, BR: 1, A: 1,
      ARTICLE: 1, I: 1, UL: 1, OL: 1, LI: 1, TIME: 1, LABEL: 1, INPUT: 1
    };
    const parse = document.implementation.createHTMLDocument("");
    parse.body.innerHTML = raw;
    const walk = (node, into) => {
      const children = Array.from(node.childNodes);
      children.forEach((child) => {
        if (child.nodeType === 3) {
          into.appendChild(document.createTextNode(child.nodeValue));
          return;
        }
        if (child.nodeType !== 1) return;
        const tag = child.tagName;
        if (tag === "INPUT" && (child.getAttribute("type") || "").toLowerCase() !== "checkbox") {
          walk(child, into);
          return;
        }
        if (!allowed[tag]) {
          walk(child, into);
          return;
        }
        const el = document.createElement(tag.toLowerCase());
        Array.from(child.attributes).forEach((attr) => {
          const name = attr.name.toLowerCase();
          if (name === "class" || name === "id" || name === "title" || name === "aria-label") {
            el.setAttribute(name, attr.value);
            return;
          }
          if (name === "data-decision-id") {
            const id = decisionId(attr.value);
            if (id) el.setAttribute("data-decision-id", id);
            return;
          }
          if (name === "data-acc-mount") {
            el.setAttribute("data-acc-mount", "");
            return;
          }
          if (name === "data-label") {
            const label = sanitizeBriefingDataLabel(attr.value);
            if (label) el.setAttribute("data-label", label);
            return;
          }
          if (name === "style") {
            const safe = sanitizeBriefingStyle(attr.value);
            if (safe) el.setAttribute("style", safe);
            return;
          }
          if (tag === "INPUT" && name === "type") {
            el.setAttribute("type", "checkbox");
            return;
          }
          if (tag === "A" && name === "href") {
            const href = sanitizeBriefingHref(attr.value);
            if (href) el.setAttribute("href", href);
            return;
          }
          if (tag === "A" && name === "target" && attr.value === "_blank") {
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener noreferrer");
          }
        });
        if (tag === "A" && el.getAttribute("target") === "_blank" && !el.getAttribute("rel")) {
          el.setAttribute("rel", "noopener noreferrer");
        }
        if (tag === "INPUT" && el.getAttribute("type") !== "checkbox") {
          el.setAttribute("type", "checkbox");
        }
        walk(child, el);
        into.appendChild(el);
      });
    };
    const box = document.createElement("div");
    walk(parse.body, box);
    return box.innerHTML;
  }

  /* App Store Brief page. The live deck still says there is nothing to tick.
     The confirmation itself lives in workspace.decisions and is drawn here. */
  const APP_STORE_BRIEF_PAGE_ID = "99009f75-730c-557b-b234-0227e39e91b7";
  const DECISION_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  function decisionId(value) {
    const id = String(value || "").trim().toLowerCase();
    return DECISION_ID_RE.test(id) ? id : "";
  }

  function pageDecisions(pageId) {
    return ((state && state.decisions) || []).filter((d) => d && d.page_id === pageId && decisionId(d.id));
  }

  function escapeBriefingText(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function appStoreBriefFeedbackMarkup(decisions) {
    const cards = decisions.map((d) => {
      const id = decisionId(d.id);
      const prompt = escapeBriefingText(d.prompt || "");
      return (
        '<article class="ab-card is-c2 ab-ask-card" data-decision-id="' + id + '">' +
          '<div class="ab-ask-row">' +
            '<input type="checkbox" class="check" data-decision-id="' + id + '" />' +
            '<h3>' + prompt + '</h3>' +
          '</div>' +
        '</article>'
      );
    }).join("");
    return (
      '<section class="slide ab ab-ask" aria-label="需要你回饋">' +
        '<header class="slide-chrome">' +
          '<div class="chrome-left">' +
            '<span class="chrome-product">Bricks工作空間</span>' +
            '<span class="chrome-dot"></span>' +
            '<span class="chrome-area">報告</span>' +
          '</div>' +
          '<div class="chrome-title">App Store Brief</div>' +
          '<div class="chrome-right"></div>' +
        '</header>' +
        '<div class="slide-body">' +
          '<div class="kicker">需要 Cynthia 回饋</div>' +
          '<h1 class="slide-title">需要你回饋</h1>' +
          '<p class="slide-lead">這不是新的產品選項。勾選表示同意照下面這句做；不勾表示先不要。</p>' +
          '<div class="panel is-field ab-band">' +
            '<div class="ab-ask-cluster">' +
              '<div class="band-label">需要你回饋</div>' +
              cards +
            '</div>' +
          '</div>' +
        '</div>' +
        '<footer class="slide-foot"><span>勾選會保留到下次打開</span><span></span></footer>' +
      '</section>'
    );
  }

  function slidesWithFeedback(page, slides) {
    const list = Array.isArray(slides) ? slides.slice() : [];
    if (!page || page.id !== APP_STORE_BRIEF_PAGE_ID) return list;
    const decisions = pageDecisions(page.id).slice().sort((a, b) => {
      return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0);
    });
    if (!decisions.length) return list;
    const html = list.map((slide) => briefingSlideHtml(slide)).join("\n");
    const missing = decisions.filter((d) => html.indexOf(decisionId(d.id)) === -1);
    if (!missing.length) return list;
    list.push({ title: "需要你回饋", html: appStoreBriefFeedbackMarkup(missing), feedback: true });
    return list;
  }

  function replaceTextPhrases(root, pairs) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let current = walker.nextNode();
    while (current) {
      nodes.push(current);
      current = walker.nextNode();
    }
    nodes.forEach((node) => {
      let text = node.nodeValue;
      if (!text) return;
      pairs.forEach((pair) => {
        if (text.indexOf(pair[0]) !== -1) text = text.split(pair[0]).join(pair[1]);
      });
      if (text !== node.nodeValue) node.nodeValue = text;
    });
  }

  function rewriteNothingToTick(viewer) {
    replaceTextPhrases(viewer, [
      ["沒有「需要 Cynthia 回饋」表。", "請在最後一頁勾選是否照這樣做。"],
      ["沒有待勾選項 · Apple 報表日為太平洋時間", "需要你回饋見最後一頁 · Apple 報表日為太平洋時間"],
      ["已定案 · 不是新的待批事項 · 沒有待勾選項", "已定案 · 確認見需要你回饋"],
      ["總結 · 例行與觸發 · 沒有待勾選項", "總結 · 例行與觸發"],
      ["沒有待勾選項", "需要你回饋見最後一頁"]
    ]);
  }

  function slideHasAbcOptions(card) {
    return Array.from(card.querySelectorAll(".opts li")).some((li) => {
      return /^\s*[ABC][.．、)]/.test(li.textContent || "");
    });
  }

  function alignDecisionPrompt(card, decision) {
    if (!decision || !decision.prompt || !slideHasAbcOptions(card)) return;
    const heading = card.querySelector("h3");
    if (heading) heading.textContent = decision.prompt;
    card.querySelectorAll(".opts").forEach((list) => list.remove());
    const slide = card.closest("section.slide");
    if (!slide) return;
    replaceTextPhrases(slide, [
      ["若選 B／C 或有修改，請寫在回饋。", "勾選表示同意照這樣做。"],
      ["若選 B/C 或有修改，請寫在回饋。", "勾選表示同意照這樣做。"],
      ["線上站上線後可直接勾；本預覽只展示樣式，不會寫入後台。", "勾選會保留到下次打開。"],
      ["本預覽只展示樣式，不會寫入後台。", "勾選會保留到下次打開。"],
      ["需要你回饋（未勾選）", "需要你回饋"]
    ]);
  }

  function decisionBoxes(id) {
    return Array.from(document.querySelectorAll('input[type="checkbox"][data-decision-id]')).filter((box) => {
      return box.getAttribute("data-decision-id") === id;
    });
  }

  function ensureBriefingCheckbox(card, id) {
    if (card.matches && card.matches('input[type="checkbox"]')) {
      card.classList.add("check");
      card.setAttribute("data-decision-id", id);
      return card;
    }
    const existing = card.querySelector('input[type="checkbox"]');
    if (existing) {
      existing.classList.add("check");
      existing.setAttribute("data-decision-id", id);
      return existing;
    }
    const stub = card.matches && card.matches(".co-check, .dr-check, .fd-check")
      ? card
      : card.querySelector(".co-check, .dr-check, .fd-check");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "check";
    box.setAttribute("data-decision-id", id);
    if (stub) stub.replaceWith(box);
    else card.insertBefore(box, card.firstChild);
    return box;
  }

  function mountBriefingDecisions(root, areaId) {
    if (!root) return;
    const canTick = areaId !== "community" || !communityIsViewOnly();
    const seen = new Set();
    Array.from(root.querySelectorAll("[data-decision-id]")).forEach((node) => {
      if (!node.isConnected) return;
      const id = decisionId(node.getAttribute("data-decision-id"));
      if (!id) return;
      const card = node.closest(".co-decision, .dr-decision, .fd-decision, .ab-ask-card") || node;
      if (seen.has(card)) return;
      seen.add(card);
      const decision = ((state && state.decisions) || []).find((d) => decisionId(d.id) === id);
      alignDecisionPrompt(card, decision);
      const box = ensureBriefingCheckbox(card, id);
      if (!box) return;
      const heading = card.querySelector("h3");
      if (heading) {
        if (!heading.id) heading.id = "decision-prompt-" + id;
        box.setAttribute("aria-labelledby", heading.id);
      } else {
        box.setAttribute("aria-label", (decision && decision.prompt) || "需要回饋的決定");
      }
      box.checked = !!(decision && decision.is_ticked);
      if (!decision || !canTick) {
        box.disabled = true;
        return;
      }
      box.disabled = false;
      if (!box.dataset.tickBound) {
        box.dataset.tickBound = "1";
        box.addEventListener("change", () => tickDecision(id, box.checked, box));
      }
      if (card !== box && !card.dataset.tickBound) {
        card.dataset.tickBound = "1";
        card.addEventListener("click", (event) => {
          if (box.disabled) return;
          const hit = event.target.closest("a, button, input, textarea, select, label");
          if (hit) return;
          box.checked = !box.checked;
          box.dispatchEvent(new Event("change", { bubbles: true }));
        });
      }
    });
  }


  function setNativeBriefingMode(on) {
    const root = document.documentElement;
    const body = document.body;
    if (root) root.classList.toggle("is-briefing-fullscreen", !!on);
    if (body) body.classList.toggle("is-briefing-fullscreen", !!on);
    if (!on) {
      if (root) root.classList.remove("is-briefing-reflow");
      if (body) body.classList.remove("is-briefing-reflow");
      return;
    }
    syncBriefingReflowClass();
    syncAllNativeBriefingScales();
  }

  /* Portrait phone reflow: width <= 700px and height >= width.
     Covers 375×667, 390×844, 430×932, and 500×852. Landscape and wider
     windows keep the 1440×900 uniform scale. */
  function briefingReflowViewport(size) {
    const view = size || briefingViewportSize();
    return view.w <= 700 && view.h >= view.w;
  }

  function syncBriefingReflowClass() {
    const on = isNativeBriefingMode() && briefingReflowViewport();
    const root = document.documentElement;
    const body = document.body;
    if (root) root.classList.toggle("is-briefing-reflow", on);
    if (body) body.classList.toggle("is-briefing-reflow", on);
    if (!on) {
      document.querySelectorAll(".briefing-deck").forEach((deck) => {
        closeBriefingDirectory(deck);
      });
    }
    return on;
  }

  function isNativeBriefingMode() {
    return !!(document.documentElement && document.documentElement.classList.contains("is-briefing-fullscreen"));
  }

  function briefingViewportSize() {
    const vv = window.visualViewport;
    if (isNativeBriefingMode() && vv && vv.width && vv.height) {
      return { w: vv.width, h: vv.height };
    }
    return { w: window.innerWidth, h: window.innerHeight };
  }

  function briefingStageSize(size) {
    const view = size || briefingViewportSize();
    if (!isNativeBriefingMode() || briefingReflowViewport(view)) return view;
    const viewer = document.querySelector("#view-area .briefing-viewer");
    if (!viewer) return view;
    const width = viewer.clientWidth;
    const height = viewer.clientHeight;
    if (width > 0 && height > 0) return { w: width, h: height };
    return view;
  }

  function syncNativeBriefingScale(frame) {
    const slide = frame && frame.querySelector(":scope > .slide");
    if (!frame || !slide) return;
    if (isNativeBriefingMode()) {
      const size = briefingViewportSize();
      if (briefingReflowViewport(size)) {
        frame.style.width = "";
        frame.style.height = "";
        slide.style.transform = "none";
        slide.style.transformOrigin = "";
        slide.style.zoom = "1";
        return;
      }
      const stage = briefingStageSize(size);
      const scale = Math.min(stage.w / 1440, stage.h / 900);
      if (!scale || !isFinite(scale)) return;
      frame.style.width = (1440 * scale) + "px";
      frame.style.height = (900 * scale) + "px";
      slide.style.transform = "none";
      slide.style.transformOrigin = "";
      slide.style.zoom = String(scale);
      return;
    }
    frame.style.width = "";
    frame.style.height = "";
    const width = frame.clientWidth;
    if (!width) return;
    slide.style.transform = "none";
    slide.style.transformOrigin = "";
    slide.style.zoom = String(width / 1440);
  }

  function syncAllNativeBriefingScales() {
    if (isNativeBriefingMode()) syncBriefingReflowClass();
    document.querySelectorAll(".briefing-slide-frame").forEach((frame) => {
      syncNativeBriefingScale(frame);
    });
  }

  function bindBriefingViewportSync() {
    if (bindBriefingViewportSync.bound) return;
    bindBriefingViewportSync.bound = true;
    window.addEventListener("resize", syncAllNativeBriefingScales);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncAllNativeBriefingScales);
    }
  }

  function observeNativeBriefingScale(frame) {
    bindBriefingViewportSync();
    if (!frame || typeof ResizeObserver === "undefined") {
      syncNativeBriefingScale(frame);
      return;
    }
    const ro = new ResizeObserver(() => syncNativeBriefingScale(frame));
    const host = frame.parentElement || frame;
    ro.observe(host);
    syncNativeBriefingScale(frame);
  }

  function scrollBriefingSlideIntoView(viewer, target) {
    if (!target) return;
    const page = target.querySelector(".slide");
    if (page) page.scrollTop = 0;
    const scroller = viewer && viewer.contains(target) ? viewer : target;
    if (scroller === target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTo({ top: top, behavior: "smooth" });
  }

  function bindBriefingJumpLinks(root, viewer) {
    if (!root || root.dataset.jumpsBound) return;
    root.dataset.jumpsBound = "1";
    const scroller = viewer || root;
    root.addEventListener("click", (event) => {
      const link = event.target.closest("a.briefing-link");
      if (!link || !root.contains(link)) return;
      const href = link.getAttribute("href") || "";
      if (href.indexOf("#briefing-slide-") !== 0) return;
      event.preventDefault();
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      scrollBriefingSlideIntoView(scroller, target);
      closeBriefingDirectory(root);
      updateBriefingDirectoryCurrent(root, scroller);
    });
  }

  function closeBriefingDirectory(root) {
    const deck = root && root.classList && root.classList.contains("briefing-deck")
      ? root
      : (root && root.closest ? root.closest(".briefing-deck") : null);
    if (!deck) return;
    deck.classList.remove("is-dir-open");
    const toggle = deck.querySelector(".briefing-dir-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  function updateBriefingDirectoryCurrent(root, viewer) {
    const deck = root && root.classList && root.classList.contains("briefing-deck")
      ? root
      : (root && root.closest ? root.closest(".briefing-deck") : null);
    const scroller = viewer || (deck && deck.querySelector(".briefing-viewer"));
    if (!deck || !scroller) return;
    const index = currentBriefingSlideIndex(scroller);
    deck.querySelectorAll(".briefing-dir-list a.briefing-link").forEach((link, i) => {
      const on = i === index;
      link.classList.toggle("is-current", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function buildBriefingDirectory(slides) {
    const nav = document.createElement("nav");
    nav.className = "briefing-dir";
    nav.setAttribute("aria-label", "本報告頁次");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "briefing-dir-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "briefing-dir-list");
    toggle.textContent = "目錄";
    const backdrop = document.createElement("div");
    backdrop.className = "briefing-dir-backdrop";
    const panel = document.createElement("div");
    panel.className = "briefing-dir-panel";
    const head = document.createElement("div");
    head.className = "briefing-dir-head";
    const label = document.createElement("p");
    label.className = "briefing-dir-label";
    label.textContent = "目錄";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "briefing-dir-close";
    close.textContent = "關閉";
    head.appendChild(label);
    head.appendChild(close);
    const list = document.createElement("div");
    list.className = "briefing-dir-list";
    list.id = "briefing-dir-list";
    slides.forEach((slide, i) => {
      const a = document.createElement("a");
      a.className = "briefing-link";
      a.href = "#briefing-slide-" + String(i + 1).padStart(2, "0");
      a.textContent = slide && slide.title ? slide.title : ("第 " + (i + 1) + " 頁");
      list.appendChild(a);
    });
    panel.appendChild(head);
    panel.appendChild(list);
    nav.appendChild(toggle);
    nav.appendChild(backdrop);
    nav.appendChild(panel);
    return nav;
  }

  function bindBriefingDirectory(deck, viewer) {
    if (!deck || !viewer || deck.dataset.dirBound) return;
    deck.dataset.dirBound = "1";
    const toggle = deck.querySelector(".briefing-dir-toggle");
    const close = deck.querySelector(".briefing-dir-close");
    const backdrop = deck.querySelector(".briefing-dir-backdrop");
    function openDir() {
      deck.classList.add("is-dir-open");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
    }
    function toggleDir() {
      if (deck.classList.contains("is-dir-open")) closeBriefingDirectory(deck);
      else openDir();
    }
    if (toggle) toggle.addEventListener("click", toggleDir);
    if (close) close.addEventListener("click", () => closeBriefingDirectory(deck));
    if (backdrop) backdrop.addEventListener("click", () => closeBriefingDirectory(deck));
    viewer.addEventListener("scroll", () => updateBriefingDirectoryCurrent(deck, viewer), { passive: true });
    updateBriefingDirectoryCurrent(deck, viewer);
  }

  function bindInSlideHomeCrumb(section) {
    if (!section) return;
    const product = section.querySelector(".slide-chrome .chrome-product");
    if (!product || product.tagName === "A" || product.closest("a")) return;
    const a = document.createElement("a");
    a.className = (product.className || "chrome-product") + " briefing-link";
    a.href = "#/";
    a.setAttribute("aria-label", "返回主頁");
    a.textContent = product.textContent;
    product.replaceWith(a);
  }

  function currentBriefingSlideIndex(viewer) {
    const slides = Array.from(viewer.querySelectorAll(".briefing-slide"));
    if (!slides.length) return 0;
    const mid = viewer.getBoundingClientRect().top + (viewer.clientHeight / 2);
    let best = 0;
    let bestDist = Infinity;
    slides.forEach((slide, i) => {
      const rect = slide.getBoundingClientRect();
      const dist = Math.abs((rect.top + rect.height / 2) - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  function bindBriefingKeyboard(viewer) {
    if (!viewer || viewer.dataset.keysBound) return;
    viewer.dataset.keysBound = "1";
    document.addEventListener("keydown", (event) => {
      if (!isNativeBriefingMode() || !viewer.isConnected) return;
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.target && event.target.closest && event.target.closest(".briefing-dir")) {
        if (event.key === "Escape") {
          event.preventDefault();
          location.hash = "#/";
        }
        return;
      }
      const slides = Array.from(viewer.querySelectorAll(".briefing-slide"));
      if (!slides.length) return;
      const index = currentBriefingSlideIndex(viewer);
      let next = -1;
      if (event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        next = Math.min(slides.length - 1, index + 1);
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        next = Math.max(0, index - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        next = 0;
      } else if (event.key === "End") {
        event.preventDefault();
        next = slides.length - 1;
      } else if (event.key === "Escape") {
        event.preventDefault();
        location.hash = "#/";
        return;
      }
      if (next >= 0 && next !== index) {
        scrollBriefingSlideIntoView(viewer, slides[next]);
        updateBriefingDirectoryCurrent(viewer, viewer);
      }
    });
  }

  function appendNativeBriefingSlide(viewer, slide, index) {
    const html = briefingSlideHtml(slide);
    if (!html) return false;
    const fig = document.createElement("figure");
    fig.className = "briefing-slide is-native";
    const n = String(index + 1).padStart(2, "0");
    fig.id = "briefing-slide-" + n;
    const frame = document.createElement("div");
    frame.className = "briefing-slide-frame";
    const hold = document.createElement("div");
    hold.innerHTML = sanitizeBriefingHtml(html);
    const section = hold.querySelector("section.slide") || hold.firstElementChild;
    if (!section) return false;
    frame.appendChild(section);
    bindInSlideHomeCrumb(section);
    fig.appendChild(frame);
    observeNativeBriefingScale(frame);
    if (slide.title) {
      const cap = document.createElement("figcaption");
      cap.textContent = slide.title;
      fig.appendChild(cap);
    }
    viewer.appendChild(fig);
    return true;
  }

  function appendBriefingFigure(viewer, slide, index) {
    if (!slide || !slide.url) return;
    const fig = document.createElement("figure");
    fig.className = "briefing-slide";
    const img = document.createElement("img");
    img.src = slide.url;
    img.alt = slide.title || ("第 " + (index + 1) + " 頁");
    img.decoding = "async";
    fig.appendChild(img);
    if (slide.title) {
      const cap = document.createElement("figcaption");
      cap.textContent = slide.title;
      fig.appendChild(cap);
    }
    viewer.appendChild(fig);
  }

  async function resolveBriefingSlideSources(slides) {
    const client = supabaseClient();
    const resolved = new Array(slides.length);
    const pending = [];
    slides.forEach((slide, i) => {
      if (!slide) return;
      const title = slide.title || "";
      if (slide.url) {
        resolved[i] = { title, url: slide.url };
        return;
      }
      const path = slide.path;
      if (!path) return;
      const bucket = slide.bucket || "workspace-briefings";
      pending.push(
        client.storage
          .from(bucket)
          .createSignedUrl(path, 3600)
          .then((res) => {
            const signed = res && res.data && res.data.signedUrl;
            if (!res || res.error || !signed) return;
            resolved[i] = { title, url: signed };
          })
          .catch(() => {})
      );
    });
    if (pending.length) await Promise.all(pending);
    return resolved.filter(Boolean);
  }

  function pageHasNativeBriefing(page) {
    const slides = page && Array.isArray(page.briefing_slides) ? page.briefing_slides : [];
    return slides.some((slide) => briefingSlideHtml(slide));
  }

  function appendBriefingViewer(card, page, area) {
    const source = page && Array.isArray(page.briefing_slides) ? page.briefing_slides : [];
    if (!source.length) return;
    const slides = slidesWithFeedback(page, source);
    const addedFeedback = slides.some((slide) => slide && slide.feedback);
    const viewer = document.createElement("div");
    viewer.className = "briefing-viewer";
    const hasNative = slides.some((slide) => briefingSlideHtml(slide));
    if (hasNative) {
      const deck = document.createElement("div");
      deck.className = "briefing-deck";
      deck.appendChild(buildBriefingDirectory(slides));
      deck.appendChild(viewer);
      card.appendChild(deck);
      bindBriefingJumpLinks(deck, viewer);
      bindBriefingDirectory(deck, viewer);
      bindBriefingKeyboard(viewer);
      slides.forEach((slide, i) => {
        if (briefingSlideHtml(slide)) appendNativeBriefingSlide(viewer, slide, i);
        else if (slide && (slide.url || slide.path)) {
          Promise.resolve()
            .then(() => resolveBriefingSlideSources([slide]))
            .then((resolved) => {
              if (!viewer.isConnected || !resolved[0]) return;
              appendBriefingFigure(viewer, resolved[0], i);
            })
            .catch(() => {});
        }
      });
      if (addedFeedback) rewriteNothingToTick(viewer);
      mountBriefingDecisions(viewer, area && area.id);
      requestAnimationFrame(function () {
        syncAllNativeBriefingScales();
        updateBriefingDirectoryCurrent(deck, viewer);
      });
      return;
    }
    card.appendChild(viewer);
    Promise.resolve()
      .then(() => resolveBriefingSlideSources(slides))
      .then((resolved) => {
        if (!viewer.isConnected) return;
        resolved.forEach((slide, i) => appendBriefingFigure(viewer, slide, i));
      })
      .catch(() => {});
  }

  function pageBodyHtml(page) {
    if (!page || pageHasNativeBriefing(page)) return "";
    return typeof page.body_html === "string" ? page.body_html.trim() : "";
  }

  function unwrapCalendarWrite(res) {
    if (!res || res.error) throw (res && res.error) || new Error("save_failed");
    if (!res.data || res.data.ok !== true) throw new Error("save_failed");
    return res.data;
  }

  function previewOccurrenceId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return "00000000-0000-4000-8000-" + String(Date.now()).padStart(12, "0").slice(-12);
  }

  function calendarWriters(recurrences) {
    const preview = window.WorkspacePreview;
    const rules = Array.isArray(recurrences) ? recurrences : [];
    if (preview && preview.enabled) {
      return {
        setStatus: function (id, status) {
          return Promise.resolve({ ok: true, id: id, status: status });
        },
        setNote: function (id, note) {
          return Promise.resolve({ ok: true, id: id, note: note });
        },
        saveOccurrence: function (seriesId, ymd, field, value) {
          let rule = null;
          for (let i = 0; i < rules.length; i++) {
            if (String(rules[i].id) === String(seriesId)) rule = rules[i];
          }
          if (!rule || typeof window.AccCalendarOccurrenceRow !== "function") {
            return Promise.reject(new Error("save_failed"));
          }
          const overrides = { id: previewOccurrenceId() };
          if (field === "status") overrides.status = value;
          if (field === "note") overrides.note = value;
          const row = window.AccCalendarOccurrenceRow(rule, ymd, overrides);
          return Promise.resolve({ ok: true, id: row.id, status: row.status, note: row.note, item: row });
        }
      };
    }
    return {
      setStatus: function (id, status) {
        return supabaseClient().rpc("workspace_set_calendar_item_status", {
          p_id: id,
          p_status: status
        }).then(unwrapCalendarWrite);
      },
      setNote: function (id, note) {
        return supabaseClient().rpc("workspace_set_calendar_item_note", {
          p_id: id,
          p_note: note
        }).then(unwrapCalendarWrite);
      },
      saveOccurrence: function (seriesId, ymd, field, value) {
        return supabaseClient().rpc("workspace_save_calendar_occurrence", {
          p_series_id: seriesId,
          p_occurrence_on: ymd,
          p_status: field === "status" ? value : null,
          p_note: field === "note" ? value : null,
          p_touch: field
        }).then(unwrapCalendarWrite);
      }
    };
  }

  async function loadCalendarItems() {
    const preview = window.WorkspacePreview;
    if (preview && preview.enabled && Array.isArray(preview.calendarItems)) {
      return {
        items: preview.calendarItems,
        recurrences: Array.isArray(preview.calendarRecurrences) ? preview.calendarRecurrences : []
      };
    }
    const { data, error } = await supabaseClient().rpc("workspace_get_calendar_items");
    if (error) throw error;
    if (!data || data.allowed === false || !Array.isArray(data.items)) throw new Error("not_allowed");
    return {
      items: data.items,
      recurrences: Array.isArray(data.recurrences) ? data.recurrences : []
    };
  }

  function mountActionCalendar(root) {
    if (!root || !root.querySelector("[data-acc-mount]")) return;
    const mount = root.querySelector("[data-acc-mount]");
    mount.innerHTML = '<p class="acc-loading">正在載入…</p>';
    loadCalendarItems().then(function (payload) {
      if (!mount.isConnected) return;
      if (typeof window.AccCalendarLoad !== "function" || typeof window.AccCalendarMount !== "function") {
        throw new Error("calendar_missing");
      }
      window.AccCalendarLoad(payload.items, calendarWriters(payload.recurrences), payload.recurrences);
      window.AccCalendarMount(root);
    }).catch(function () {
      if (!mount.isConnected) return;
      mount.innerHTML = '<p class="acc-loading">日曆暫時無法載入。請稍後再打開。</p>';
    });
  }

  function notionKind(page) {
    if (!page || page.area !== "tasks") return "";
    if (page.id === NOTION_TEAM_PAGE_ID) {
      if (page.slug && page.slug !== "team-tasks") return "";
      return "team";
    }
    if (page.id === NOTION_PERSONAL_PAGE_ID) {
      if (page.slug && page.slug !== "personal-todos-full") return "";
      return "personal";
    }
    return "";
  }

  function sortedPersonalTodos() {
    return ((state && state.todos) || []).slice().sort(function (a, b) {
      return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0);
    });
  }

  function normalizeTeamTask(raw) {
    const date = raw && raw.date ? String(raw.date) : "";
    return {
      id: raw && raw.id != null ? String(raw.id) : "",
      title: raw && raw.title ? String(raw.title) : "",
      owner: raw && raw.owner ? String(raw.owner) : "",
      date: date.length >= 10 ? date.slice(0, 10) : date,
      note: raw && raw.note ? String(raw.note) : "",
      sort_order: raw && raw.sort_order != null ? Number(raw.sort_order) : 0,
      is_done: !!(raw && raw.is_done)
    };
  }

  async function loadTeamTasks() {
    const preview = window.WorkspacePreview;
    if (preview && preview.enabled && Array.isArray(preview.teamTasks)) {
      return preview.teamTasks.map(normalizeTeamTask).filter(function (task) {
        return task.id;
      }).sort(function (a, b) {
        return a.sort_order - b.sort_order;
      });
    }
    const { data, error } = await supabaseClient().rpc("workspace_get_team_tasks");
    if (error) throw error;
    if (!data || data.allowed === false || !Array.isArray(data.tasks)) throw new Error("not_allowed");
    return data.tasks.map(normalizeTeamTask).filter(function (task) {
      return task.id;
    }).sort(function (a, b) {
      return a.sort_order - b.sort_order;
    });
  }

  function notionMeta(parent, text, className) {
    if (!text) return;
    if (parent.childNodes.length) {
      const dot = document.createElement("span");
      dot.setAttribute("aria-hidden", "true");
      dot.textContent = "·";
      parent.appendChild(dot);
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    span.textContent = text;
    parent.appendChild(span);
  }

  function notionRow(item, kind) {
    const done = !!item.is_done;
    const personal = kind === "personal";
    const row = document.createElement(personal ? "div" : "label");
    const selected = personal && openPersonalNoteId === item.id;
    row.className = "nl-row" + (done ? " is-done" : "") + (selected ? " is-selected" : "");
    row.setAttribute("data-id", item.id == null ? "" : String(item.id));

    const box = document.createElement("input");
    box.type = "checkbox";
    box.className = "nl-check";
    box.checked = done;
    box.setAttribute("aria-label", item.title || "項目");
    box.addEventListener("change", function () {
      const next = box.checked;
      box.disabled = true;
      if (kind === "team") tickTeamTask(item.id, next, box);
      else tickTodo(item.id, next, box);
    });

    const body = document.createElement("span");
    body.className = "nl-body";
    const title = document.createElement("span");
    title.className = "nl-title";
    title.textContent = item.title || "";
    const meta = document.createElement("span");
    meta.className = "nl-meta";
    if (kind === "team") {
      notionMeta(meta, item.owner, "");
      notionMeta(meta, item.date, "");
    }
    notionMeta(
      meta,
      done ? "已完成" : (kind === "team" ? "未開始" : "未完成"),
      "nl-status " + (done ? "is-done" : "is-open")
    );
    if (personal) {
      const open = document.createElement("button");
      open.type = "button";
      open.className = "nl-open";
      open.setAttribute("aria-expanded", selected ? "true" : "false");
      open.appendChild(title);
      open.addEventListener("click", function () {
        const todo = todoById(item.id) || item;
        if (openPersonalNoteId === item.id) closePersonalNote();
        else openPersonalNote(todo);
      });
      body.appendChild(open);
    } else {
      body.appendChild(title);
      if (item.note) {
        const note = document.createElement("span");
        note.className = "nl-note";
        note.textContent = String(item.note);
        body.appendChild(note);
      }
    }
    body.appendChild(meta);
    row.appendChild(box);
    row.appendChild(body);
    return row;
  }

  function notionSection(kind, items, open) {
    const section = document.createElement("section");
    section.className = "nl-section";
    const head = document.createElement("div");
    head.className = "nl-section-head";
    const title = document.createElement("h3");
    title.className = "nl-section-title " + (open ? "is-open" : "is-done");
    title.textContent = open ? (kind === "team" ? "未開始" : "未完成") : "已完成";
    const count = document.createElement("span");
    count.className = "nl-section-count";
    count.textContent = items.length + " 項";
    head.appendChild(title);
    head.appendChild(count);

    const white = document.createElement("div");
    white.className = "nl-panel-white";
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "nl-empty";
      empty.textContent = open
        ? (kind === "team" ? "目前沒有未開始項目" : "目前沒有未完成事項")
        : "尚無已完成項";
      white.appendChild(empty);
    } else {
      const list = document.createElement("div");
      list.className = "nl-list";
      items.forEach(function (item) {
        list.appendChild(notionRow(item, kind));
      });
      white.appendChild(list);
    }
    section.appendChild(head);
    section.appendChild(white);
    return section;
  }

  function fillNotionPanel(panel, kind, items, keepScroll) {
    const open = items.filter(function (item) { return !item.is_done; });
    const done = items.filter(function (item) { return item.is_done; });
    const y = keepScroll ? (window.scrollY || document.documentElement.scrollTop || 0) : 0;
    panel.innerHTML = "";
    panel.appendChild(notionSection(kind, open, true));
    panel.appendChild(notionSection(kind, done, false));
    if (kind === "personal") {
      const detail = document.createElement("div");
      detail.className = "todo-detail";
      detail.hidden = true;
      panel.appendChild(detail);
      syncPersonalNote();
    }
    if (keepScroll) window.scrollTo(0, y);
  }

  function repaintPersonalNotion() {
    const panel = document.querySelector("#view-area .nl-panel[data-nl-kind='personal']");
    if (!panel || !panel.isConnected) return;
    fillNotionPanel(panel, "personal", sortedPersonalTodos(), true);
  }

  function repaintTeamNotion() {
    const panel = document.querySelector("#view-area .nl-panel[data-nl-kind='team']");
    if (!panel || !panel.isConnected || !state || !Array.isArray(state.teamTasks)) return;
    fillNotionPanel(panel, "team", state.teamTasks, true);
  }

  function appendNotionList(card, page) {
    const kind = notionKind(page);
    const note = document.createElement("p");
    note.className = "nl-page-note";
    note.textContent = kind === "team"
      ? "未開始與已完成在同一頁，可直接勾選。狀態會保留到下次打開。"
      : "與主頁「任務與行事」同一批項目，可直接勾選。狀態會保留到下次打開。";
    card.appendChild(note);

    const panel = document.createElement("div");
    panel.className = "nl-panel";
    panel.setAttribute("data-nl-kind", kind);
    card.appendChild(panel);

    if (kind === "personal") {
      fillNotionPanel(panel, "personal", sortedPersonalTodos());
      return;
    }

    const loading = document.createElement("p");
    loading.className = "nl-empty";
    loading.textContent = "正在載入…";
    panel.appendChild(loading);
    loadTeamTasks().then(function (tasks) {
      if (!panel.isConnected) return;
      if (state) state.teamTasks = tasks;
      fillNotionPanel(panel, "team", tasks);
    }).catch(function () {
      if (!panel.isConnected) return;
      panel.innerHTML = "";
      const fail = document.createElement("p");
      fail.className = "nl-empty";
      fail.textContent = "清單暫時無法載入。請稍後再打開。";
      panel.appendChild(fail);
    });
  }

  function appendPageBody(card, area, page) {
    if (notionKind(page)) {
      appendNotionList(card, page);
      return;
    }
    const html = pageBodyHtml(page);
    if (html) {
      const body = document.createElement("div");
      body.className = "page-body";
      body.innerHTML = sanitizeBriefingHtml(html);
      card.appendChild(body);
      mountActionCalendar(body);
    } else if (page.body_text && !pageHasNativeBriefing(page)) {
      const body = document.createElement("div");
      body.className = "page-body";
      body.textContent = page.body_text;
      card.appendChild(body);
    }
    appendBriefingViewer(card, page, area);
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
        if (decisionId(d.id)) cb.setAttribute("data-decision-id", decisionId(d.id));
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
    }
  }

  function renderArea(route) {
    const area = route.area;
    const card = document.getElementById("area-card");
    card.innerHTML = "";
    renderAreaNav(area);

    if (area.id === "community") appendCommunityNote(card);

    if (route.pageId) {
      const page = ((state && state.pages) || []).find((p) => p.id === route.pageId);
      if (!page) {
        setNativeBriefingMode(false);
        const p = document.createElement("p");
        p.className = "note";
        p.textContent = "這一頁還沒有內容。";
        card.appendChild(p);
        return;
      }
      const notion = notionKind(page);
      setNativeBriefingMode(!notion && pageHasNativeBriefing(page));
      const h = document.createElement("h2");
      if (notion) h.className = "nl-heading";
      h.textContent = page.title || "";
      card.appendChild(h);
      if (page.link_url && !notion && !pageHasNativeBriefing(page)) {
        const a = document.createElement("a");
        a.className = "ext-link";
        a.href = page.link_url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = page.link_url;
        card.appendChild(a);
      }
      const children = childPages(page.id);
      if (children.length) card.appendChild(renderPageCardGrid(area, children));
      appendPageBody(card, area, page);
      const hasBriefing = Array.isArray(page.briefing_slides) && page.briefing_slides.length > 0;
      if (!notion && !page.body_text && !page.link_url && !children.length && !hasBriefing && !pageBodyHtml(page)) {
        const decisions = ((state && state.decisions) || []).filter((d) => d.page_id === page.id);
        if (!decisions.length) {
          const p = document.createElement("p");
          p.className = "note";
          p.textContent = "這一頁還沒有內容。";
          card.appendChild(p);
        }
      }
      return;
    }

    setNativeBriefingMode(false);
    const pages = sortPages(areaPages(area.id).filter((p) => !p.parent_id));
    if (pages.length === 0) {
      const p = document.createElement("p");
      p.className = "note";
      p.textContent = "這一區還沒有內容。";
      card.appendChild(p);
      return;
    }
    card.appendChild(renderPageCardGrid(area, pages));
  }

  async function tickTodo(id, isDone, box) {
    if (box) box.disabled = true;
    const preview = window.WorkspacePreview;
    if (preview && preview.enabled) {
      const todo = ((state && state.todos) || []).find((t) => t.id === id);
      if (todo) todo.is_done = isDone;
      if (box) box.disabled = false;
      renderHomeTodos((state && state.todos) || []);
      repaintPersonalNotion();
      return;
    }
    try {
      if (!previewTodos()) {
        const { error } = await supabaseClient().rpc("workspace_set_todo_tick", {
          p_todo_id: id,
          p_is_done: isDone
        });
        if (error) throw error;
      }
      const todo = ((state && state.todos) || []).find((t) => t.id === id);
      if (todo) todo.is_done = isDone;
      renderHomeTodos((state && state.todos) || []);
      repaintPersonalNotion();
    } catch (err) {
      if (box) {
        box.checked = !isDone;
        box.disabled = false;
      }
    }
  }

  async function tickTeamTask(id, isDone, box) {
    if (box) box.disabled = true;
    const preview = window.WorkspacePreview;
    if (preview && preview.enabled) {
      const task = ((state && state.teamTasks) || []).find((t) => t.id === id);
      if (task) task.is_done = isDone;
      if (box) box.disabled = false;
      repaintTeamNotion();
      return;
    }
    try {
      const { error } = await supabaseClient().rpc("workspace_set_team_task_tick", {
        p_task_id: id,
        p_is_done: isDone
      });
      if (error) throw error;
      const task = ((state && state.teamTasks) || []).find((t) => t.id === id);
      if (task) task.is_done = isDone;
      repaintTeamNotion();
    } catch (err) {
      if (box) {
        box.checked = !isDone;
        box.disabled = false;
      }
    }
  }

  async function tickDecision(id, isTicked, box) {
    const key = decisionId(id) || id;
    const targets = decisionBoxes(key);
    const boxes = targets.length ? targets : (box ? [box] : []);
    boxes.forEach((item) => { item.disabled = true; });
    try {
      const { error } = await supabaseClient().rpc("workspace_set_decision_tick", {
        p_decision_id: key,
        p_is_ticked: isTicked
      });
      if (error) throw error;
      const item = ((state && state.decisions) || []).find((d) => decisionId(d.id) === key || d.id === key);
      if (item) item.is_ticked = isTicked;
      boxes.forEach((item) => {
        item.checked = !!isTicked;
        item.disabled = false;
      });
    } catch (err) {
      boxes.forEach((item) => {
        item.checked = !isTicked;
        item.disabled = false;
      });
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
    if (window.WorkspacePreview && window.WorkspacePreview.enabled) {
      location.hash = "#/";
      return;
    }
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
    bindTodoEditor();
    window.addEventListener("hashchange", onHash);

    if (window.WorkspacePreviewReady && typeof window.WorkspacePreviewReady.then === "function") {
      try { await window.WorkspacePreviewReady; } catch (err) {}
    }
    const preview = window.WorkspacePreview;
    if (preview && preview.enabled) {
      session = { preview: true };
      allowed = true;
      state = preview.state || { home: null, todos: [], pages: [], decisions: [] };
      if (preview.defaultHash && !location.hash) {
        history.replaceState(null, "", preview.defaultHash);
      }
      onHash();
      return;
    }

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

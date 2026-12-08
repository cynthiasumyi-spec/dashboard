/* Action calendar status map and RPC → ACC payload.
   Live rows come from workspace_get_calendar_items. No frozen event list. */
window.AccCalendarFromItems = (function () {
  "use strict";

  var STATUS_META = {
    "已完成": { key: "done", label: "已完成", cls: "is-done" },
    "已確認": { key: "confirmed", label: "已確認", cls: "is-done" },
    "計劃中": { key: "planned", label: "計劃中", cls: "is-todo" },
    "進行中": { key: "inprogress", label: "進行中", cls: "is-todo" },
    "未開始": { key: "notstarted", label: "未開始", cls: "is-todo" },
    "待確認": { key: "pending", label: "待確認", cls: "is-warn" },
    "待後續": { key: "followup", label: "待後續", cls: "is-todo" }
  };

  var STATUSES = ["未開始", "計劃中", "已確認", "已完成", "待確認", "進行中"];

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function parseInstant(value) {
    if (value == null || value === "") return null;
    if (Object.prototype.toString.call(value) === "[object Date]") {
      return isNaN(value.getTime()) ? null : value;
    }
    var s = String(value).trim();
    if (!s) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + "T00:00:00Z");
    s = s.replace(" ", "T");
    if (/[+-]\d{2}$/.test(s) && !/[+-]\d{2}:\d{2}$/.test(s)) s += ":00";
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)) s += "Z";
    var d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function utcYmd(d) {
    return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
  }

  /* UTC instant → Hong Kong calendar day and clock. +8, no DST. */
  function hktFromInstant(d) {
    var hkt = new Date(d.getTime() + 8 * 3600 * 1000);
    return {
      ymd: utcYmd(hkt),
      timeLabel: pad2(hkt.getUTCHours()) + ":" + pad2(hkt.getUTCMinutes()) + " 香港時間"
    };
  }

  function expandDateOnlyRange(start, end) {
    var endDate = end || start;
    var out = [];
    var cur = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
    var last = Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate());
    if (last < cur) last = cur;
    while (cur <= last) {
      out.push(utcYmd(new Date(cur)));
      cur += 24 * 3600 * 1000;
    }
    return out;
  }

  function hktToday(now) {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Hong_Kong",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(now || new Date());
    function get(type) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
      return "";
    }
    return get("year") + "-" + get("month") + "-" + get("day");
  }

  function chipFor(name) {
    var text = name || "";
    if (text.indexOf("Analytics") !== -1 || text.indexOf("週更新") !== -1) return "週更新";
    if (text.indexOf("Brief 2026-10") !== -1 || text.indexOf("第 1 期") !== -1) return "Brief 第1期";
    if (text.indexOf("App Store Brief") !== -1) return "Brief";
    if (text.indexOf("1.0.0") === 0) return "1.0.0";
    if (text.indexOf("1.0.1") === 0) return "1.0.1";
    if (text.indexOf("1.0.2") === 0) return "1.0.2";
    if (text.indexOf("1.0.3") === 0) return "1.0.3";
    if (text.indexOf("首批社交") !== -1) return "首批社交";
    if (text.indexOf("社交媒體暫停") !== -1 || text.indexOf("社交暫停") !== -1) return "社交暫停";
    return text.length > 8 ? text.slice(0, 8) : text;
  }

  function kindFor(category, name) {
    var text = name || "";
    if (category === "數據檢視" || text.indexOf("Analytics") !== -1) return "analytics";
    if (category === "App 版本") return "app";
    if (category === "App Store" || text.indexOf("Brief") !== -1) return "brief";
    if (category === "營運") return "ops";
    return "other";
  }

  function marketsOf(value) {
    if (Array.isArray(value)) {
      return value.map(function (m) { return m == null ? "" : String(m); }).filter(Boolean);
    }
    if (typeof value === "string" && value) {
      var inner = value.replace(/^\{|\}$/g, "");
      if (!inner) return [];
      return inner.split(",").map(function (s) { return s.trim().replace(/^"|"$/g, ""); }).filter(Boolean);
    }
    return [];
  }

  function isDatetime(value) {
    return value === true || value === 1 || value === "1" || value === "true";
  }

  function scopeFor(row) {
    var markets = marketsOf(row.markets);
    var marketText = markets.length ? markets.join("、") : "全球";
    return marketText + "｜" + (row.category || "");
  }

  function statusMapFor(rows) {
    var status = {};
    Object.keys(STATUS_META).forEach(function (zh) {
      var meta = STATUS_META[zh];
      status[meta.key] = meta;
    });
    rows.forEach(function (row) {
      var zh = row && row.status;
      if (!zh || STATUS_META[zh] || status["other:" + zh]) return;
      status["other:" + zh] = { key: "other:" + zh, label: zh, cls: "is-warn" };
    });
    return status;
  }

  function statusFor(zh, statusMap) {
    if (STATUS_META[zh]) return STATUS_META[zh];
    var key = "other:" + (zh || "待確認");
    if (statusMap && statusMap[key]) return statusMap[key];
    return { key: key, label: zh || "待確認", cls: "is-warn" };
  }

  function toEvent(row, statusMap) {
    var meta = statusFor(row.status, statusMap);
    var event = {
      id: String(row.id),
      title: row.name || "",
      chip: chipFor(row.name || ""),
      status: meta.key,
      statusLabel: meta.label,
      statusCls: meta.cls,
      scope: scopeFor(row),
      rawNote: row.note == null ? "" : String(row.note),
      source: row.source || "",
      kind: kindFor(row.category, row.name),
      category: row.category || "",
      markets: marketsOf(row.markets)
    };
    var start = parseInstant(row.date_start);
    if (!start) {
      event.dates = [];
      event.undated = true;
      return event;
    }
    if (isDatetime(row.is_datetime)) {
      var hkt = hktFromInstant(start);
      event.dates = [hkt.ymd];
      event.timeLabel = hkt.timeLabel;
      event.undated = false;
      return event;
    }
    var end = parseInstant(row.date_end);
    var dates = expandDateOnlyRange(start, end);
    event.dates = dates;
    event.undated = dates.length === 0;
    if (end) {
      var startYmd = utcYmd(start);
      var endYmd = utcYmd(end);
      if (endYmd !== startYmd) event.rangeLabel = startYmd + " 至 " + endYmd.slice(5);
    }
    return event;
  }

  return function (items, now) {
    var rows = (Array.isArray(items) ? items : []).filter(function (row) {
      return row && row.id != null && String(row.id) !== "";
    }).slice().sort(function (a, b) {
      var order = (Number(a.source_order) || 0) - (Number(b.source_order) || 0);
      if (order) return order;
      return String(a.id).localeCompare(String(b.id));
    });
    var status = statusMapFor(rows);
    var events = rows.map(function (row) { return toEvent(row, status); });
    var dated = events.filter(function (event) { return !event.undated; });
    var pending = events.filter(function (event) { return event.undated; });
    var monthSet = [];
    dated.forEach(function (event) {
      (event.dates || []).forEach(function (day) {
        var ym = day.slice(0, 7);
        if (monthSet.indexOf(ym) === -1) monthSet.push(ym);
      });
    });
    monthSet.sort();
    var today = hktToday(now);
    var todayYm = today.slice(0, 7);
    var defaultMonth = monthSet.indexOf(todayYm) !== -1
      ? todayYm
      : (monthSet.indexOf("2026-12") !== -1
        ? "2026-12"
        : (monthSet[monthSet.length - 1] || todayYm || "2026-12"));
    return {
      STATUS: status,
      statusesZh: STATUSES.slice(),
      dated: dated,
      followup: [],
      pending: pending,
      nextWork: [],
      monthsWithEvents: monthSet,
      defaultMonth: defaultMonth,
      today: today,
      purpose: "只記有來源的日期；不確定者標明待確認。",
      purposeNote: "每週一 08:58 香港時間的週更新，已換算為香港時間。",
      footer: "共 " + rows.length + " 項（有日期 " + dated.length + " · 待確認 " + pending.length + "）",
      count: rows.length,
      datedCount: dated.length,
      pendingCount: pending.length
    };
  };
})();

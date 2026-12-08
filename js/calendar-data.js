/* Action calendar status map and RPC → ACC payload.
   Live rows come from workspace_get_calendar_items. Dated rows stay as
   written. Open-ended series live in the recurrences array and are
   expanded here through the end of the month 18 months ahead
   (Asia/Hong_Kong). A stored row with the same series and date wins,
   so status and note edits stay on that row. */
window.AccCalendarFromItems = (function () {
  "use strict";

  var HORIZON_MONTHS = 18;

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

  function ymdParts(ymd) {
    var p = String(ymd || "").split("-");
    return { y: +p[0], m: +p[1] - 1, d: +p[2] };
  }

  function addDaysYmd(ymd, days) {
    var p = ymdParts(ymd);
    return utcYmd(new Date(Date.UTC(p.y, p.m, p.d + days)));
  }

  function isoDow(ymd) {
    var p = ymdParts(ymd);
    var js = new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay();
    return js === 0 ? 7 : js;
  }

  function horizonEndYmd(now) {
    var today = hktToday(now);
    var p = ymdParts(today);
    var index = p.m + HORIZON_MONTHS;
    var y = p.y + Math.floor(index / 12);
    var m = ((index % 12) + 12) % 12;
    var dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return y + "-" + pad2(m + 1) + "-" + pad2(dim);
  }

  function nthWeekdayYmd(year, monthIndex, byday, bysetpos) {
    var jsDow = byday % 7;
    var dim = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    var day;
    if (bysetpos > 0) {
      var firstDow = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
      day = 1 + ((jsDow - firstDow + 7) % 7) + (bysetpos - 1) * 7;
    } else if (bysetpos < 0) {
      var lastDow = new Date(Date.UTC(year, monthIndex, dim)).getUTCDay();
      day = dim - ((lastDow - jsDow + 7) % 7) + (bysetpos + 1) * 7;
    } else {
      return null;
    }
    if (day < 1 || day > dim) return null;
    return year + "-" + pad2(monthIndex + 1) + "-" + pad2(day);
  }

  function anchorYmd(rule) {
    var start = parseInstant(rule && rule.date_start);
    if (!start) return "";
    if (isDatetime(rule.is_datetime)) return hktFromInstant(start).ymd;
    return utcYmd(start);
  }

  function occurrenceDates(rule, now) {
    var anchor = anchorYmd(rule);
    if (!anchor) return [];
    var freq = String(rule.freq || "").toLowerCase();
    var interval = Number(rule.interval_n);
    if (!interval || interval < 1) interval = 1;
    var byday = Number(rule.byday);
    if (!(byday >= 1 && byday <= 7)) return [];
    var until = rule.until_on ? String(rule.until_on).slice(0, 10) : "";
    if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) until = "";
    var end = horizonEndYmd(now);
    if (until && until < end) end = until;
    if (end < anchor) return [];
    var out = [];
    var guard;
    if (freq === "weekly") {
      var cur = anchor;
      var shift = (byday - isoDow(cur) + 7) % 7;
      if (shift) cur = addDaysYmd(cur, shift);
      guard = 0;
      while (cur <= end && guard < 500) {
        if (cur >= anchor) out.push(cur);
        cur = addDaysYmd(cur, 7 * interval);
        guard++;
      }
      return out;
    }
    if (freq === "monthly") {
      var pos = Number(rule.bysetpos);
      if (!pos) return [];
      var ap = ymdParts(anchor);
      guard = 0;
      while (guard < 300) {
        var monthIndex = ap.m + guard * interval;
        var y = ap.y + Math.floor(monthIndex / 12);
        var m = ((monthIndex % 12) + 12) % 12;
        var monthStart = y + "-" + pad2(m + 1) + "-01";
        if (monthStart > end) break;
        var ymd = nthWeekdayYmd(y, m, byday, pos);
        if (ymd && ymd >= anchor && ymd <= end) out.push(ymd);
        guard++;
      }
    }
    return out;
  }

  function occurrenceInstantIso(rule, ymd) {
    if (!isDatetime(rule.is_datetime)) return ymd + "T00:00:00Z";
    var start = parseInstant(rule.date_start);
    if (!start) return ymd + "T00:00:00Z";
    var hkt = new Date(start.getTime() + 8 * 3600 * 1000);
    var p = ymdParts(ymd);
    var utc = Date.UTC(p.y, p.m, p.d, hkt.getUTCHours() - 8, hkt.getUTCMinutes(), hkt.getUTCSeconds());
    return new Date(utc).toISOString();
  }

  function occurrenceRow(rule, ymd, overrides) {
    var row = {
      id: "recur:" + rule.id + ":" + ymd,
      name: rule.name || "",
      status: rule.status || "待確認",
      category: rule.category || "",
      markets: Array.isArray(rule.markets) ? rule.markets.slice() : rule.markets,
      note: rule.note == null ? "" : rule.note,
      source: rule.source || "",
      notion_url: null,
      date_start: occurrenceInstantIso(rule, ymd),
      date_end: null,
      is_datetime: rule.is_datetime,
      source_order: rule.source_order || 0,
      series_id: rule.id,
      occurrence_on: ymd
    };
    var extra = overrides || {};
    Object.keys(extra).forEach(function (key) {
      if (extra[key] !== undefined) row[key] = extra[key];
    });
    if (!row.series_id) row.series_id = rule.id;
    if (!row.occurrence_on) row.occurrence_on = ymd;
    return row;
  }

  function coverKey(seriesId, ymd) {
    return String(seriesId).toLowerCase() + "|" + String(ymd).slice(0, 10);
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

  window.AccCalendarOccurrenceRow = occurrenceRow;

  return function (items, now, recurrences) {
    var rows = (Array.isArray(items) ? items : []).filter(function (row) {
      return row && row.id != null && String(row.id) !== "";
    }).slice().sort(function (a, b) {
      var order = (Number(a.source_order) || 0) - (Number(b.source_order) || 0);
      if (order) return order;
      return String(a.id).localeCompare(String(b.id));
    });
    var rules = (Array.isArray(recurrences) ? recurrences : []).filter(function (rule) {
      return rule && rule.id != null && String(rule.id) !== "";
    }).slice().sort(function (a, b) {
      var order = (Number(a.source_order) || 0) - (Number(b.source_order) || 0);
      if (order) return order;
      return String(a.id).localeCompare(String(b.id));
    });
    var covered = {};
    rows.forEach(function (row) {
      if (row.series_id == null || row.series_id === "" || row.occurrence_on == null || row.occurrence_on === "") return;
      covered[coverKey(row.series_id, row.occurrence_on)] = true;
    });
    var statusRows = rows.slice();
    rules.forEach(function (rule) { statusRows.push({ status: rule.status }); });
    var status = statusMapFor(statusRows);
    var events = rows.map(function (row) { return toEvent(row, status); });
    rules.forEach(function (rule) {
      occurrenceDates(rule, now).forEach(function (ymd) {
        if (covered[coverKey(rule.id, ymd)]) return;
        events.push(toEvent(occurrenceRow(rule, ymd), status));
      });
    });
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
    var visible = dated.length + pending.length;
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
      footer: "共 " + visible + " 項（有日期 " + dated.length + " · 待確認 " + pending.length + "）",
      count: visible,
      datedCount: dated.length,
      pendingCount: pending.length
    };
  };
})();

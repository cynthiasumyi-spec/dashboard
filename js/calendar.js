/* Action calendar mount — ACC month grid, status select, and note save. */
(function () {
  "use strict";

  var WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];
  var mountEl = null;
  var currentYm = null;
  var openDetailId = null;
  var sourceItems = [];
  var sourceRecurrences = [];
  var persistApi = null;
  var toastTimer = null;

  function data() {
    return window.AccCalendarData || null;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function parseYm(ym) {
    var p = String(ym || "").split("-");
    return { y: +p[0], m0: +p[1] - 1 };
  }

  function daysInMonth(y, m0) {
    return new Date(y, m0 + 1, 0).getDate();
  }

  function mondayFirstDow(y, m0, day) {
    var js = new Date(y, m0, day).getDay();
    return (js + 6) % 7;
  }

  function statusMeta(key) {
    var d = data();
    var map = d && d.STATUS;
    if (map && map[key]) return map[key];
    return { key: key, label: key, cls: "is-warn" };
  }

  function eventsOnDate(iso) {
    var d = data();
    if (!d || !d.dated) return [];
    return d.dated.filter(function (ev) {
      return ev.dates && ev.dates.indexOf(iso) !== -1;
    });
  }

  function monthIndex(ym) {
    var d = data();
    if (!d || !d.monthsWithEvents) return -1;
    return d.monthsWithEvents.indexOf(ym);
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stSpan(key) {
    var m = statusMeta(key);
    return '<span class="acc-st ' + m.cls + '">' + escapeHtml(m.label) + "</span>";
  }

  function chipClass(ev) {
    var m = statusMeta(ev.status);
    return "acc-chip " + m.cls + " acc-kind-" + (ev.kind || "other");
  }

  function statusSelectHtml(ev) {
    var d = data();
    var statuses = ((d && d.statusesZh) || []).slice();
    var current = statusMeta(ev.status).label;
    if (statuses.indexOf(current) === -1) statuses.unshift(current);
    var options = statuses.map(function (zh) {
      var meta = null;
      var STATUS = (d && d.STATUS) || {};
      Object.keys(STATUS).forEach(function (k) {
        if (STATUS[k].label === zh) meta = STATUS[k];
      });
      var selected = (meta && meta.key === ev.status) || (!meta && zh === current) ? " selected" : "";
      return '<option value="' + escapeHtml(zh) + '"' + selected + ">" + escapeHtml(zh) + "</option>";
    }).join("");
    return (
      '<label class="ace-status-label">狀態' +
      '<select class="ace-status-select" data-status-id="' + escapeHtml(ev.id) + '" aria-label="更改狀態">' +
      options +
      "</select></label>"
    );
  }

  function detailHtml(ev) {
    var dateLine = ev.rangeLabel ? ev.rangeLabel : (ev.dates || []).join("、");
    if (!dateLine) dateLine = "日期未填";
    if (ev.timeLabel) dateLine += " · " + ev.timeLabel;
    var noteVal = ev.rawNote != null ? ev.rawNote : "";
    return (
      '<div class="acc-detail" data-id="' + escapeHtml(ev.id) + '">' +
      '<div class="acc-detail-title">' + escapeHtml(ev.title) + "</div>" +
      '<div class="acc-detail-meta">' + stSpan(ev.status) +
      '<span class="acc-detail-date">' + escapeHtml(dateLine) + "</span></div>" +
      '<div class="acc-detail-scope">' + escapeHtml(ev.scope || "") + "</div>" +
      '<div class="ace-edit-row">' + statusSelectHtml(ev) + "</div>" +
      '<div class="ace-note-block">' +
      '<label class="ace-note-label">備註' +
      '<textarea class="ace-note-input" data-note-id="' + escapeHtml(ev.id) + '" rows="3" maxlength="500">' +
      escapeHtml(noteVal) +
      "</textarea></label>" +
      '<button type="button" class="ace-note-save" data-note-save="' + escapeHtml(ev.id) + '">儲存備註</button>' +
      "</div>" +
      (ev.source ? '<p class="acc-detail-note ace-source">來源：' + escapeHtml(ev.source) + "</p>" : "") +
      "</div>"
    );
  }

  function listSection(title, items, accentCls) {
    if (!items || !items.length) return "";
    var rows = items.map(function (it) {
      return (
        '<button type="button" class="acc-side-item" data-id="' + escapeHtml(it.id) + '">' +
        '<span class="acc-side-head">' + stSpan(it.status) +
        '<span class="acc-side-title">' + escapeHtml(it.title) + "</span></span>" +
        '<span class="acc-side-scope">' + escapeHtml(it.scope || "") + "</span>" +
        "</button>"
      );
    }).join("");
    return (
      '<section class="acc-side-sec ' + (accentCls || "") + '">' +
      '<h3 class="acc-side-h">' + escapeHtml(title) + "</h3>" +
      '<div class="acc-side-list">' + rows + "</div></section>"
    );
  }

  function findById(id) {
    var d = data();
    if (!d) return null;
    var all = (d.dated || []).concat(d.followup || []).concat(d.pending || []).concat(d.nextWork || []);
    for (var i = 0; i < all.length; i++) if (String(all[i].id) === String(id)) return all[i];
    return null;
  }

  function ensureToast() {
    var el = document.getElementById("ace-toast");
    if (el) return el;
    el = document.createElement("div");
    el.id = "ace-toast";
    el.className = "ace-toast";
    el.setAttribute("role", "status");
    el.hidden = true;
    document.body.appendChild(el);
    return el;
  }

  function toast(msg) {
    var el = ensureToast();
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 1600);
  }

  function copyItem(row) {
    var copy = {};
    if (!row) return copy;
    Object.keys(row).forEach(function (key) { copy[key] = row[key]; });
    if (Array.isArray(row.markets)) copy.markets = row.markets.slice();
    return copy;
  }

  function parseRecurId(id) {
    var match = /^recur:([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}):(\d{4}-\d{2}-\d{2})$/.exec(String(id || ""));
    if (!match) return null;
    return { seriesId: match[1], ymd: match[2] };
  }

  function rebuildFromSource() {
    if (typeof window.AccCalendarFromItems === "function") {
      window.AccCalendarData = window.AccCalendarFromItems(sourceItems, undefined, sourceRecurrences);
    }
  }

  function applyLocal(id, field, value) {
    for (var i = 0; i < sourceItems.length; i++) {
      if (String(sourceItems[i].id) === String(id)) {
        if (field === "status") sourceItems[i].status = value;
        else sourceItems[i].note = value;
      }
    }
    rebuildFromSource();
  }

  function upsertSource(row) {
    var copy = copyItem(row);
    var id = String(copy.id);
    var found = false;
    for (var i = 0; i < sourceItems.length; i++) {
      if (String(sourceItems[i].id) === id) {
        sourceItems[i] = copy;
        found = true;
      }
    }
    if (!found) sourceItems.push(copy);
    rebuildFromSource();
  }

  function reloadKeepView() {
    if (!mountEl || !mountEl.isConnected) return;
    var d = data();
    var ym = currentYm || (d && d.defaultMonth) || "2026-12";
    var keepId = openDetailId;
    renderMonth(mountEl, ym);
    if (keepId) {
      var ev = findById(keepId);
      if (ev) showDetail(mountEl, ev);
    }
  }

  async function saveField(id, field, value) {
    if (!persistApi) throw new Error("save_failed");
    var recur = parseRecurId(id);
    if (recur) {
      if (typeof persistApi.saveOccurrence !== "function") throw new Error("save_failed");
      var created = await persistApi.saveOccurrence(recur.seriesId, recur.ymd, field, value);
      var row = created && created.item;
      if (!row || row.id == null) throw new Error("save_failed");
      upsertSource(row);
      openDetailId = String(row.id);
      reloadKeepView();
      return;
    }
    var fn = field === "status" ? persistApi.setStatus : persistApi.setNote;
    if (typeof fn !== "function") throw new Error("save_failed");
    var saved = await fn(id, value);
    var next = saved && saved[field] != null ? saved[field] : value;
    applyLocal(id, field, next);
    reloadKeepView();
  }

  function renderMonth(root, ym) {
    var d = data();
    if (!root || !d) return;
    var parsed = parseYm(ym);
    var y = parsed.y;
    var m0 = parsed.m0;
    if (!y || m0 < 0) return;
    var dim = daysInMonth(y, m0);
    var start = mondayFirstDow(y, m0, 1);
    var idx = monthIndex(ym);
    var months = d.monthsWithEvents || [];
    var prevYm = idx > 0 ? months[idx - 1] : null;
    var nextYm = idx >= 0 && idx < months.length - 1 ? months[idx + 1] : null;
    var monthTitle = y + "年" + (m0 + 1) + "月";
    var today = d.today || "";

    var cells = "";
    var totalCells = Math.ceil((start + dim) / 7) * 7;
    for (var i = 0; i < totalCells; i++) {
      var dayNum = i - start + 1;
      if (dayNum < 1 || dayNum > dim) {
        cells += '<div class="acc-cell is-empty" aria-hidden="true"></div>';
        continue;
      }
      var iso = y + "-" + pad2(m0 + 1) + "-" + pad2(dayNum);
      var evs = eventsOnDate(iso);
      var isToday = iso === today;
      var chips = evs.map(function (ev) {
        return (
          '<button type="button" class="' + chipClass(ev) + '" data-id="' + escapeHtml(ev.id) +
          '" title="' + escapeHtml(ev.title) + '">' + escapeHtml(ev.chip) + "</button>"
        );
      }).join("");
      cells +=
        '<div class="acc-cell' + (evs.length ? " has-events" : "") + (isToday ? " is-today" : "") +
        '" data-date="' + iso + '" tabindex="' + (evs.length ? "0" : "-1") +
        '" role="gridcell" aria-label="' + iso + (evs.length ? "，" + evs.length + " 項" : "") + '">' +
        '<div class="acc-daynum">' + dayNum + "</div>" +
        '<div class="acc-chips">' + chips + "</div></div>";
    }

    var wd = WEEKDAYS.map(function (w) {
      return '<div class="acc-wd">' + w + "</div>";
    }).join("");

    var shell =
      '<div class="acc" data-month="' + escapeHtml(ym) + '">' +
      '<div class="acc-layout">' +
      '<div class="acc-main">' +
      '<div class="acc-toolbar">' +
      '<button type="button" class="acc-nav-btn" data-nav="prev"' + (prevYm ? "" : " disabled") + ' aria-label="上一月">‹</button>' +
      '<h2 class="acc-month-title">' + escapeHtml(monthTitle) + ' <span class="acc-tz">香港時間</span></h2>' +
      '<button type="button" class="acc-nav-btn" data-nav="next"' + (nextYm ? "" : " disabled") + ' aria-label="下一月">›</button>' +
      '<div class="acc-month-switch" role="group" aria-label="有事項的月份">' +
      months.map(function (m) {
        var pp = parseYm(m);
        var lab = pp.y + "/" + (pp.m0 + 1);
        return '<button type="button" class="acc-month-pill' + (m === ym ? " is-current" : "") +
          '" data-month="' + m + '">' + lab + "</button>";
      }).join("") +
      "</div></div>" +
      '<div class="acc-grid-wrap">' +
      '<div class="acc-weekdays" aria-hidden="true">' + wd + "</div>" +
      '<div class="acc-grid" role="grid" aria-label="' + escapeHtml(monthTitle) + '">' + cells + "</div></div>" +
      '<div class="acc-detail-panel" hidden></div>' +
      '<p class="acc-legend">' +
      '<span class="acc-st is-done">已完成／已確認</span>' +
      '<span class="acc-st is-todo">計劃中／進行中／未開始／待後續</span>' +
      '<span class="acc-st is-warn">待確認</span>' +
      "</p></div>" +
      '<aside class="acc-side" aria-label="未入曆項目">' +
      listSection("待後續", d.followup, "is-c2") +
      listSection("待確認", d.pending, "is-c1") +
      listSection("其後工作", d.nextWork, "is-c3") +
      "</aside></div>" +
      '<footer class="acc-foot"><span>' + escapeHtml(d.footer) + "</span></footer></div>";

    root.innerHTML = shell;
    root._accYm = ym;
    root._accPrev = prevYm;
    root._accNext = nextYm;
    currentYm = ym;
    bind(root);
  }

  function showDetail(root, ev) {
    var panel = root.querySelector(".acc-detail-panel");
    if (!panel || !ev) return;
    openDetailId = ev.id;
    panel.innerHTML = detailHtml(ev) + '<button type="button" class="acc-detail-close">關閉</button>';
    panel.hidden = false;
    var close = panel.querySelector(".acc-detail-close");
    if (close) {
      close.addEventListener("click", function () {
        panel.hidden = true;
        panel.innerHTML = "";
        openDetailId = null;
      });
    }
    var sel = panel.querySelector(".ace-status-select");
    if (sel) {
      sel.addEventListener("change", async function () {
        var id = sel.getAttribute("data-status-id");
        var zh = sel.value;
        sel.disabled = true;
        try {
          await saveField(id, "status", zh);
          toast("狀態已改為「" + zh + "」");
        } catch (e) {
          toast("狀態儲存失敗");
          if (sel.isConnected) {
            sel.disabled = false;
            sel.value = statusMeta(ev.status).label;
          }
        }
      });
    }
    var saveBtn = panel.querySelector("[data-note-save]");
    if (saveBtn) {
      saveBtn.addEventListener("click", async function () {
        var id = saveBtn.getAttribute("data-note-save");
        var ta = panel.querySelector('.ace-note-input[data-note-id="' + id + '"]');
        if (!ta) return;
        saveBtn.disabled = true;
        try {
          await saveField(id, "note", ta.value);
          toast("備註已儲存");
        } catch (e) {
          toast("備註儲存失敗");
          if (saveBtn.isConnected) saveBtn.disabled = false;
        }
      });
    }
  }

  function bind(root) {
    var acc = root.querySelector(".acc");
    if (!acc) return;

    acc.querySelectorAll("[data-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dir = btn.getAttribute("data-nav");
        var target = dir === "prev" ? root._accPrev : root._accNext;
        if (target) {
          openDetailId = null;
          renderMonth(root, target);
        }
      });
    });

    acc.querySelectorAll(".acc-month-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var m = btn.getAttribute("data-month");
        if (m) {
          openDetailId = null;
          renderMonth(root, m);
        }
      });
    });

    acc.querySelectorAll(".acc-chip").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        showDetail(root, findById(btn.getAttribute("data-id")));
      });
    });

    acc.querySelectorAll(".acc-cell.has-events").forEach(function (cell) {
      cell.addEventListener("click", function () {
        var iso = cell.getAttribute("data-date");
        var evs = eventsOnDate(iso);
        if (!evs.length) return;
        if (evs.length === 1) {
          showDetail(root, evs[0]);
          return;
        }
        var panel = root.querySelector(".acc-detail-panel");
        if (!panel) return;
        openDetailId = null;
        panel.innerHTML =
          '<div class="acc-detail is-multi"><div class="acc-detail-title">' + escapeHtml(iso) +
          " · " + evs.length + " 項</div>" +
          evs.map(function (ev) {
            return '<button type="button" class="acc-multi-pick" data-id="' + escapeHtml(ev.id) + '">' +
              stSpan(ev.status) + "<span>" + escapeHtml(ev.title) + "</span></button>";
          }).join("") +
          '<button type="button" class="acc-detail-close">關閉</button></div>';
        panel.hidden = false;
        panel.querySelectorAll(".acc-multi-pick").forEach(function (b) {
          b.addEventListener("click", function () {
            showDetail(root, findById(b.getAttribute("data-id")));
          });
        });
        var close = panel.querySelector(".acc-detail-close");
        if (close) {
          close.addEventListener("click", function () {
            panel.hidden = true;
            panel.innerHTML = "";
            openDetailId = null;
          });
        }
      });
    });

    acc.querySelectorAll(".acc-side-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        showDetail(root, findById(btn.getAttribute("data-id")));
      });
    });
  }

  window.AccCalendarLoad = function (items, persist, recurrences) {
    sourceItems = Array.isArray(items) ? items.map(copyItem).filter(function (row) {
      return row && row.id != null;
    }) : [];
    sourceRecurrences = Array.isArray(recurrences) ? recurrences.map(copyItem) : [];
    persistApi = persist || null;
    currentYm = null;
    openDetailId = null;
    rebuildFromSource();
  };

  window.AccCalendarMount = function (bodyEl) {
    if (!bodyEl) return;
    mountEl = bodyEl.querySelector("[data-acc-mount]") || bodyEl;
    var d = data();
    if (!d) return;
    renderMonth(mountEl, currentYm || d.defaultMonth || "2026-12");
  };
})();

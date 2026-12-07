/* Action calendar page mount — prefix .acc. Local preview only. */
(function () {
  "use strict";

  var data = window.AccCalendarData;
  if (!data) return;

  var WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function ymKey(y, m0) {
    return y + "-" + pad2(m0 + 1);
  }

  function parseYm(ym) {
    var p = ym.split("-");
    return { y: +p[0], m0: +p[1] - 1 };
  }

  function daysInMonth(y, m0) {
    return new Date(y, m0 + 1, 0).getDate();
  }

  /** Monday-first index: Mon=0 … Sun=6 */
  function mondayFirstDow(y, m0, day) {
    var js = new Date(y, m0, day).getDay(); // Sun=0
    return (js + 6) % 7;
  }

  function statusMeta(key) {
    return data.STATUS[key] || data.STATUS.pending;
  }

  function eventsOnDate(iso) {
    return data.dated.filter(function (ev) {
      return ev.dates.indexOf(iso) !== -1;
    });
  }

  function monthIndex(ym) {
    return data.monthsWithEvents.indexOf(ym);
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

  function detailHtml(ev) {
    var dateLine = ev.rangeLabel
      ? ev.rangeLabel
      : (ev.dates || []).join("、");
    if (ev.timeLabel) dateLine += " · " + ev.timeLabel;
    return (
      '<div class="acc-detail" data-id="' + escapeHtml(ev.id) + '">' +
        '<div class="acc-detail-title">' + escapeHtml(ev.title) + "</div>" +
        '<div class="acc-detail-meta">' + stSpan(ev.status) +
          '<span class="acc-detail-date">' + escapeHtml(dateLine || "日期未填") + "</span>" +
        "</div>" +
        '<div class="acc-detail-scope">' + escapeHtml(ev.scope || "") + "</div>" +
        (ev.note && ev.note !== "—"
          ? '<p class="acc-detail-note">' + escapeHtml(ev.note) + "</p>"
          : "") +
      "</div>"
    );
  }

  function listSection(title, items, accentCls) {
    if (!items || !items.length) return "";
    var rows = items
      .map(function (it) {
        return (
          '<button type="button" class="acc-side-item" data-id="' +
          escapeHtml(it.id) +
          '">' +
          '<span class="acc-side-head">' +
          stSpan(it.status) +
          '<span class="acc-side-title">' +
          escapeHtml(it.title) +
          "</span></span>" +
          '<span class="acc-side-scope">' +
          escapeHtml(it.scope || "") +
          "</span>" +
          "</button>"
        );
      })
      .join("");
    return (
      '<section class="acc-side-sec ' +
      (accentCls || "") +
      '">' +
      '<h3 class="acc-side-h">' +
      escapeHtml(title) +
      "</h3>" +
      '<div class="acc-side-list">' +
      rows +
      "</div></section>"
    );
  }

  function findById(id) {
    var all = data.dated
      .concat(data.followup)
      .concat(data.pending)
      .concat(data.nextWork);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function renderMonth(root, ym) {
    var parsed = parseYm(ym);
    var y = parsed.y;
    var m0 = parsed.m0;
    var dim = daysInMonth(y, m0);
    var start = mondayFirstDow(y, m0, 1);
    var idx = monthIndex(ym);
    var prevYm = idx > 0 ? data.monthsWithEvents[idx - 1] : null;
    var nextYm = idx >= 0 && idx < data.monthsWithEvents.length - 1
      ? data.monthsWithEvents[idx + 1]
      : null;

    var monthTitle = y + "年" + (m0 + 1) + "月";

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
      var isToday = iso === "2026-12-07";
      var chips = evs
        .map(function (ev) {
          return (
            '<button type="button" class="' +
            chipClass(ev) +
            '" data-id="' +
            escapeHtml(ev.id) +
            '" title="' +
            escapeHtml(ev.title) +
            '">' +
            escapeHtml(ev.chip) +
            "</button>"
          );
        })
        .join("");
      cells +=
        '<div class="acc-cell' +
        (evs.length ? " has-events" : "") +
        (isToday ? " is-today" : "") +
        '" data-date="' +
        iso +
        '" tabindex="' +
        (evs.length ? "0" : "-1") +
        '" role="gridcell" aria-label="' +
        iso +
        (evs.length ? "，" + evs.length + " 項" : "") +
        '">' +
        '<div class="acc-daynum">' +
        dayNum +
        "</div>" +
        '<div class="acc-chips">' +
        chips +
        "</div>" +
        "</div>";
    }

    var wd = WEEKDAYS.map(function (w) {
      return '<div class="acc-wd">' + w + "</div>";
    }).join("");

    var shell =
      '<div class="acc" data-month="' +
      escapeHtml(ym) +
      '">' +
      '<div class="acc-purpose" aria-label="目的">' +
      '<span class="acc-purpose-label">目的</span>' +
      '<span class="acc-purpose-text">' +
      escapeHtml(data.purpose) +
      "</span>" +
      '<p class="acc-purpose-note">' +
      escapeHtml(data.purposeNote) +
      "</p>" +
      "</div>" +
      '<div class="acc-layout">' +
      '<div class="acc-main">' +
      '<div class="acc-toolbar">' +
      '<button type="button" class="acc-nav-btn" data-nav="prev"' +
      (prevYm ? "" : " disabled") +
      ' aria-label="上一月">' +
      "‹</button>" +
      '<h2 class="acc-month-title">' +
      escapeHtml(monthTitle) +
      ' <span class="acc-tz">香港時間</span></h2>' +
      '<button type="button" class="acc-nav-btn" data-nav="next"' +
      (nextYm ? "" : " disabled") +
      ' aria-label="下一月">' +
      "›</button>" +
      '<div class="acc-month-switch" role="group" aria-label="有事項的月份">' +
      data.monthsWithEvents
        .map(function (m) {
          var pp = parseYm(m);
          var lab = pp.y + "/" + (pp.m0 + 1);
          return (
            '<button type="button" class="acc-month-pill' +
            (m === ym ? " is-current" : "") +
            '" data-month="' +
            m +
            '">' +
            lab +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      '<div class="acc-grid-wrap">' +
      '<div class="acc-weekdays" aria-hidden="true">' +
      wd +
      "</div>" +
      '<div class="acc-grid" role="grid" aria-label="' +
      escapeHtml(monthTitle) +
      '">' +
      cells +
      "</div>" +
      "</div>" +
      '<div class="acc-detail-panel" hidden></div>' +
      '<p class="acc-legend">' +
      '<span class="acc-st is-done">已完成／已確認</span>' +
      '<span class="acc-st is-todo">計劃中／待後續</span>' +
      '<span class="acc-st is-warn">待確認</span>' +
      "</p>" +
      "</div>" +
      '<aside class="acc-side" aria-label="未入曆項目">' +
      listSection("待後續", data.followup, "is-c2") +
      listSection("待確認", data.pending, "is-c1") +
      listSection("其後工作", data.nextWork, "is-c3") +
      "</aside>" +
      "</div>" +
      '<footer class="acc-foot"><span>' +
      escapeHtml(data.footer) +
      "</span></footer>" +
      "</div>";

    root.innerHTML = shell;
    root._accYm = ym;
    root._accPrev = prevYm;
    root._accNext = nextYm;
    bind(root);
  }

  function showDetail(root, ev) {
    var panel = root.querySelector(".acc-detail-panel");
    if (!panel || !ev) return;
    panel.innerHTML =
      detailHtml(ev) +
      '<button type="button" class="acc-detail-close">關閉</button>';
    panel.hidden = false;
    var close = panel.querySelector(".acc-detail-close");
    if (close) {
      close.addEventListener("click", function () {
        panel.hidden = true;
        panel.innerHTML = "";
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
        if (target) renderMonth(root, target);
      });
    });

    acc.querySelectorAll(".acc-month-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var m = btn.getAttribute("data-month");
        if (m) renderMonth(root, m);
      });
    });

    acc.querySelectorAll(".acc-chip").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var ev = findById(btn.getAttribute("data-id"));
        showDetail(root, ev);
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
        panel.innerHTML =
          '<div class="acc-detail is-multi"><div class="acc-detail-title">' +
          escapeHtml(iso) +
          " · " +
          evs.length +
          " 項</div>" +
          evs
            .map(function (ev) {
              return (
                '<button type="button" class="acc-multi-pick" data-id="' +
                escapeHtml(ev.id) +
                '">' +
                stSpan(ev.status) +
                "<span>" +
                escapeHtml(ev.title) +
                "</span></button>"
              );
            })
            .join("") +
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

  window.AccCalendarMount = function (bodyEl) {
    if (!bodyEl) return;
    var mount = bodyEl.querySelector("[data-acc-mount]") || bodyEl;
    renderMonth(mount, data.defaultMonth || "2026-12");
  };
})();

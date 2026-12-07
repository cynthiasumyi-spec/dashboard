/* Locked source from rev2 slides 01–06. Do not invent dates. */
window.AccCalendarData = (function () {
  "use strict";

  var STATUS = {
    done: { key: "done", label: "已完成", cls: "is-done" },
    confirmed: { key: "confirmed", label: "已確認", cls: "is-done" },
    planned: { key: "planned", label: "計劃中", cls: "is-todo" },
    followup: { key: "followup", label: "待後續", cls: "is-todo" },
    pending: { key: "pending", label: "待確認", cls: "is-warn" }
  };

  /** @type {Array<{id:string,title:string,chip:string,status:string,scope:string,note:string,dates:string[],kind:string}>} */
  var dated = [
    {
      id: "v100",
      title: "1.0.0（build 8）上架",
      chip: "1.0.0",
      status: "done",
      scope: "全球｜App 版本",
      note: "來源：Marcus（Issue 90）＋ASC API（10/3 讀取）",
      dates: ["2026-08-25"],
      kind: "app"
    },
    {
      id: "v101",
      title: "1.0.1（build 11）上架",
      chip: "1.0.1",
      status: "done",
      scope: "全球｜App 版本",
      note: "—",
      dates: ["2026-09-07"],
      kind: "app"
    },
    {
      id: "v102",
      title: "1.0.2（build 13）上架",
      chip: "1.0.2",
      status: "done",
      scope: "全球｜App 版本",
      note: "日期範圍：2026-09-09 至 09-14（不取中點）",
      dates: ["2026-09-09", "2026-09-10", "2026-09-11", "2026-09-12", "2026-09-13", "2026-09-14"],
      kind: "app",
      rangeLabel: "2026-09-09 至 09-14"
    },
    {
      id: "v103",
      title: "1.0.3（build 14）上架（現行版本）",
      chip: "1.0.3",
      status: "done",
      scope: "全球｜App 版本",
      note: "此列標題仍寫現行版本；時間表已寫 1.0.4 於 2026-10-30 上架。",
      dates: ["2026-09-20"],
      kind: "app"
    },
    {
      id: "social-first",
      title: "首批社交貼文發布",
      chip: "首批社交",
      status: "done",
      scope: "JP、US/EU｜營運",
      note: "來源：03 Outcomes｜日期範圍：2026-09-29 至 09-30",
      dates: ["2026-09-29", "2026-09-30"],
      kind: "ops",
      rangeLabel: "2026-09-29 至 09-30"
    },
    {
      id: "social-pause",
      title: "社交媒體暫停（X EU／X JP／Reddit）",
      chip: "社交暫停",
      status: "confirmed",
      scope: "JP、US/EU｜營運",
      note: "10/3 起全部暫停；恢復日未定｜來源：04 App Store Brief；08 搜尋詞成效分析",
      dates: ["2026-10-03"],
      kind: "ops"
    },
    {
      id: "brief-oct",
      title: "App Store Brief 2026-10 第 1 期",
      chip: "Brief 第1期",
      status: "done",
      scope: "全球｜App Store",
      note: "—",
      dates: ["2026-10-03"],
      kind: "brief"
    },
    {
      id: "brief-nov",
      title: "App Store Brief（月刊）",
      chip: "Brief",
      status: "planned",
      scope: "全球｜App Store",
      note: "每月第一個週一，05 更新後撰寫",
      dates: ["2026-11-02"],
      kind: "brief"
    },
    {
      id: "brief-dec",
      title: "App Store Brief（月刊）",
      chip: "Brief",
      status: "planned",
      scope: "全球｜App Store",
      note: "每月第一個週一，05 更新後撰寫",
      dates: ["2026-12-07"],
      kind: "brief"
    },
    {
      id: "brief-jan",
      title: "App Store Brief（月刊）",
      chip: "Brief",
      status: "planned",
      scope: "全球｜App Store",
      note: "—",
      dates: ["2027-01-04"],
      kind: "brief"
    }
  ];

  /* Analytics Mondays only as listed in source — do not invent other Mondays. */
  var analyticsDates = [
    "2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26",
    "2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30",
    "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28",
    "2027-01-04"
  ];
  analyticsDates.forEach(function (d, i) {
    dated.push({
      id: "analytics-" + d,
      title: "Bricks Analytics 週更新",
      chip: "週更新",
      status: "confirmed",
      scope: "全球｜數據檢視",
      note: "每週一 08:58 香港時間自動更新｜來源寫作「Bricks Social Reports 索引（05）」｜已見日期僅列來源所列各週一，不另推算",
      dates: [d],
      kind: "analytics",
      timeLabel: "08:58 香港時間"
    });
  });

  var followup = [
    {
      id: "gap-104",
      title: "1.0.4 上架缺口",
      status: "followup",
      scope: "全球｜App 版本",
      note: "未見獨立「1.0.4 上架」列。時間表寫 1.0.4 已於 2026-10-30 上架，日曆未同步。不在格上補成已入曆的日期列。"
    }
  ];

  var pending = [
    {
      id: "p01",
      title: "加入 Small Business Program",
      status: "pending",
      scope: "全球｜營運",
      note: "Account Holder 申請；批准當月財務月結束後 15 日生效；未排期｜來源：10 App Pricing Strategy（推行步驟 1）"
    },
    {
      id: "p02",
      title: "日本年費首年優惠測試",
      status: "pending",
      scope: "JP｜App Store",
      note: "改價後 4 週；改價日未定"
    },
    {
      id: "p03",
      title: "名稱／副標題／keywords 更新（隨下一版）",
      status: "pending",
      scope: "JP、KR、TW、US/EU｜App Store",
      note: "已批准（10/3）；五語商店文案已寫好，貼上日期未記錄；德國名稱待德語母語審稿"
    },
    {
      id: "p04",
      title: "每月 In-App Event",
      status: "pending",
      scope: "JP、KR、TW｜App Store",
      note: "建議 11 月起，未排期"
    },
    {
      id: "p05",
      title: "訂閱續期（Apple Developer、網域、Supabase）",
      status: "pending",
      scope: "全球｜營運",
      note: "未找到續期郵件；Google 網域註冊已於 8/17 取消｜來源：Gmail 唯讀搜尋（10/3）"
    },
    {
      id: "p06",
      title: "日韓台下調價格",
      status: "pending",
      scope: "JP、KR、TW｜App Store",
      note: "報告 v0.3 待批准；「本週」為建議，未排期"
    },
    {
      id: "p07",
      title: "定價 8 週檢討",
      status: "pending",
      scope: "JP、KR、TW｜App Store",
      note: "改價後 8 週；改價日未定"
    },
    {
      id: "p08",
      title: "日本截圖重拍（隨下一版）",
      status: "pending",
      scope: "JP、KR｜App Store",
      note: "待 Cynthia 批准 07；日本 → 韓國"
    },
    {
      id: "p09",
      title: "App Store 年末審核安排",
      status: "pending",
      scope: "全球｜Apple 時間點",
      note: "往年 12 月下旬；今年日期未公布"
    },
    {
      id: "p10",
      title: "下一版送審（未定）",
      status: "pending",
      scope: "全球｜App 版本",
      note: "版本號、送審日及內容均未定；待 Marcus／Wu 確認，不填日期"
    },
    {
      id: "p11",
      title: "Apple WWDC 2027",
      status: "pending",
      scope: "全球｜Apple 時間點",
      note: "往年 6 月上旬；待 Apple 公布（往年約 3 月）"
    }
  ];

  var nextWork = [
    {
      id: "n01",
      title: "同步 1.0.4 上架列",
      status: "followup",
      scope: "全球｜App 版本",
      note: "時間表寫 1.0.4 已於 2026-10-30 上架；行動日曆未見獨立列。待後續補入有來源的日期列。"
    },
    {
      id: "n02",
      title: "待確認項不補假日期",
      status: "followup",
      scope: "任務與行事",
      note: "十一項維持「日期未填／待確認」。有來源、有確定日期後再移入有日期格。"
    }
  ];

  /* Months that have at least one dated item (inclusive). */
  var monthsWithEvents = [
    "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01"
  ];

  return {
    STATUS: STATUS,
    dated: dated,
    followup: followup,
    pending: pending,
    nextWork: nextWork,
    monthsWithEvents: monthsWithEvents,
    defaultMonth: "2026-12",
    purpose: "只記有來源的日期；不確定者標明待確認。",
    purposeNote: "每週一 08:58 香港時間的週更新，已換算為香港時間。",
    footer: "沒有待勾選項"
  };
})();

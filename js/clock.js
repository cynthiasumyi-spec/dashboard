(function (global) {
  const tz = "Asia/Hong_Kong";

  function parts(now) {
    const dow = new Intl.DateTimeFormat("zh-HK", { timeZone: tz, weekday: "long" }).format(now);
    const dateLine = new Intl.DateTimeFormat("zh-HK", { timeZone: tz, month: "long", day: "numeric" }).format(now);
    const time = new Intl.DateTimeFormat("zh-HK", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).format(now);
    return { dow, dateLine, time };
  }

  function write(root, now) {
    const p = parts(now || new Date());
    root.querySelectorAll("[data-clock='dow']").forEach((el) => { el.textContent = p.dow; });
    root.querySelectorAll("[data-clock='date']").forEach((el) => { el.textContent = p.dateLine; });
    root.querySelectorAll("[data-clock='time']").forEach((el) => { el.textContent = p.time; });
  }

  function start(root) {
    write(root, new Date());
    if (root.__clockTimer) clearInterval(root.__clockTimer);
    root.__clockTimer = setInterval(() => write(root, new Date()), 1000);
  }

  global.WorkspaceClock = { parts, write, start };
})(window);

"use strict";

const DAY = 86400000;
const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
const $ = (id) => document.getElementById(id);

function toUTC(value) {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return Date.UTC(y, m - 1, d);
}

function todayUTC() {
  const n = new Date();
  return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
}

function toInput(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function fmtLong(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日（星期${WEEK[d.getUTCDay()]}）`;
}

function num(n) {
  return n.toLocaleString("en-US");
}

function addMonths(ms, n) {
  const d = new Date(ms);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d.getTime();
}

function renderDiff() {
  const start = toUTC($("diff-start").value);
  const end = toUTC($("diff-end").value);
  const big = $("diff-days");
  const detail = $("diff-detail");
  if (start === null || end === null) {
    big.textContent = "—";
    detail.textContent = "請選擇兩個日期。";
    return;
  }
  let days = Math.round((end - start) / DAY);
  if ($("diff-inclusive").checked) days += 1;
  big.textContent = num(days);
  const abs = Math.abs(days);
  const weeks = Math.floor(abs / 7);
  const rest = abs % 7;
  let text = `相當於 ${num(weeks)} 週又 ${num(rest)} 天`;
  if ($("diff-inclusive").checked) text += "（已含結束日）";
  if (days < 0) text += "；結束日期早於起始日期，結果為負值";
  detail.textContent = text;
}

function renderAdd() {
  const base = toUTC($("add-base").value);
  const result = $("add-result");
  const detail = $("add-detail");
  if (base === null) {
    result.textContent = "請選擇起始日期";
    detail.textContent = "";
    return;
  }
  const dir = Number($("add-dir").value);
  const years = Math.max(0, Number($("add-years").value) || 0);
  const months = Math.max(0, Number($("add-months").value) || 0);
  const days = Math.max(0, Number($("add-days").value) || 0);
  let ms = addMonths(base, dir * (years * 12 + months));
  ms += dir * days * DAY;
  result.textContent = fmtLong(ms);
  const gap = Math.round((ms - base) / DAY);
  detail.textContent = `與起始日期相差 ${num(Math.abs(gap))} 天`;
}

function renderAge() {
  const birth = toUTC($("age-birth").value);
  const result = $("age-result");
  const detail = $("age-detail");
  if (birth === null) {
    result.textContent = "請選擇出生日期";
    detail.textContent = "";
    return;
  }
  const today = todayUTC();
  if (birth > today) {
    result.textContent = "出生日期在未來";
    detail.textContent = "請選擇今天以前的日期。";
    return;
  }
  const b = new Date(birth);
  const t = new Date(today);
  let y = t.getUTCFullYear() - b.getUTCFullYear();
  let m = t.getUTCMonth() - b.getUTCMonth();
  let d = t.getUTCDate() - b.getUTCDate();
  if (d < 0) {
    m -= 1;
    d += new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 0)).getUTCDate();
  }
  if (m < 0) {
    m += 12;
    y -= 1;
  }
  result.textContent = `${y} 歲 ${m} 個月 ${d} 天`;
  const totalDays = Math.round((today - birth) / DAY);
  let nb = Date.UTC(t.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  if (nb < today) nb = Date.UTC(t.getUTCFullYear() + 1, b.getUTCMonth(), b.getUTCDate());
  const toNb = Math.round((nb - today) / DAY);
  const nbText = toNb === 0
    ? "今天就是生日，生日快樂！"
    : `下次生日是 ${fmtLong(nb)}，還有 ${num(toNb)} 天`;
  detail.textContent = `實歲（週歲）・已經活了 ${num(totalDays)} 天・${nbText}`;
}

function renderWorkdays() {
  const start = toUTC($("wd-start").value);
  const end = toUTC($("wd-end").value);
  const big = $("wd-days");
  const detail = $("wd-detail");
  if (start === null || end === null) {
    big.textContent = "—";
    detail.textContent = "請選擇兩個日期。";
    return;
  }
  if (end < start) {
    big.textContent = "—";
    detail.textContent = "結束日期需不早於起始日期。";
    return;
  }
  const total = Math.round((end - start) / DAY);
  let work = 0;
  for (let ms = start; ms < end; ms += DAY) {
    const dow = new Date(ms).getUTCDay();
    if (dow !== 0 && dow !== 6) work += 1;
  }
  big.textContent = num(work);
  detail.textContent = `區間共 ${num(total)} 天：平日 ${num(work)} 天、週末 ${num(total - work)} 天（含起始日、不含結束日，未扣除國定假日）`;
}

function renderCountdown() {
  const target = toUTC($("cd-target").value);
  const big = $("cd-days");
  const unit = $("cd-unit");
  const detail = $("cd-detail");
  if (target === null) {
    big.textContent = "—";
    unit.textContent = "天";
    detail.textContent = "請選擇目標日期。";
    return;
  }
  const days = Math.round((target - todayUTC()) / DAY);
  if (days > 0) {
    big.textContent = num(days);
    unit.textContent = "天";
    detail.textContent = `距離 ${fmtLong(target)} 還有 ${num(days)} 天`;
  } else if (days === 0) {
    big.textContent = "就是今天";
    unit.textContent = "";
    detail.textContent = `${fmtLong(target)} 就是今天！`;
  } else {
    big.textContent = num(-days);
    unit.textContent = "天前";
    detail.textContent = `${fmtLong(target)} 已經過了 ${num(-days)} 天`;
  }
}

function nextOccurrence(md) {
  const today = todayUTC();
  const [m, d] = md.split("-").map(Number);
  const y = new Date(today).getUTCFullYear();
  let ms = Date.UTC(y, m - 1, d);
  if (ms < today) ms = Date.UTC(y + 1, m - 1, d);
  return ms;
}

function init() {
  const today = todayUTC();
  $("diff-start").value = toInput(today);
  $("diff-end").value = toInput(today + 30 * DAY);
  $("add-base").value = toInput(today);
  $("wd-start").value = toInput(today);
  $("wd-end").value = toInput(today + 30 * DAY);
  $("cd-target").value = toInput(nextOccurrence("01-01"));

  const bindings = [
    ["diff-start", renderDiff], ["diff-end", renderDiff], ["diff-inclusive", renderDiff],
    ["add-base", renderAdd], ["add-dir", renderAdd], ["add-years", renderAdd],
    ["add-months", renderAdd], ["add-days", renderAdd],
    ["age-birth", renderAge],
    ["wd-start", renderWorkdays], ["wd-end", renderWorkdays],
    ["cd-target", renderCountdown],
  ];
  for (const [id, fn] of bindings) $(id).addEventListener("input", fn);

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $("cd-target").value = toInput(nextOccurrence(chip.dataset.md));
      renderCountdown();
    });
  });

  renderDiff();
  renderAdd();
  renderAge();
  renderWorkdays();
  renderCountdown();
}

init();